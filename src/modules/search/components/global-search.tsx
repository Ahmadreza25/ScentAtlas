"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog as DialogPrimitive } from "radix-ui";
import { History, Flower2, House, Mic, Search, Shapes, SprayCan, X, type LucideIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { getSearchGroups, type SearchItem } from "../lib/search";
import { getSpeechRecognition, type SpeechRecognitionLike } from "../lib/speech";

const groupIcons: Record<string, LucideIcon> = {
  perfumes: SprayCan,
  families: Shapes,
  notes: Flower2,
  pages: House,
};

const RECENT_KEY = "scent-atlas:recent-searches";
const MAX_RECENT = 5;

/** مدت سکوت مجاز پیش از قطع شنیدن (میلی‌ثانیه) */
const VOICE_SILENCE_MS = 3000;

type RowEntry = { kind: "recent"; value: string } | { kind: "item"; item: SearchItem };
type VoiceStatus = "listening" | "done" | "cancelled" | "failed";

/**
 * جست‌وجوی سراسری هدر: تایپ داخل خود فیلد انجام می‌شود و پنل نتایج
 * دقیقاً هم‌عرض فیلد زیر آن باز می‌شود. دکمه میکروفون یک مودال جست‌وجوی
 * صوتی با مهلت ۳ ثانیه‌ای سکوت باز می‌کند.
 */
export function GlobalSearch({ items }: { items: SearchItem[] }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [recent, setRecent] = useState<string[]>([]);

  // وضعیت جست‌وجوی صوتی
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>("listening");
  const [voiceMessage, setVoiceMessage] = useState("");
  const [voiceRetryable, setVoiceRetryable] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const transcriptRef = useRef("");
  const statusRef = useRef<VoiceStatus>("listening");
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // بازیابی سابقه جست‌وجو — هنگام باز شدن جست‌وجو خوانده می‌شود (نه در effect)
  const openSearch = () => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
      if (Array.isArray(stored)) {
        setRecent(stored.filter((row): row is string => typeof row === "string").slice(0, MAX_RECENT));
      }
    } catch {
      /* localStorage در دسترس نیست */
    }
    setIsOpen(true);
  };

  // باز کردن با Ctrl+K یا ⌘K
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        inputRef.current?.focus();
        openSearch();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const showResults = query.trim().length > 0;
  const groups = useMemo(() => getSearchGroups(items, query), [items, query]);

  const flatRows = useMemo<RowEntry[]>(() => {
    const rows: RowEntry[] = [];
    if (!showResults) {
      for (const value of recent) rows.push({ kind: "recent", value });
    }
    for (const group of groups) {
      for (const item of group.items) rows.push({ kind: "item", item });
    }
    return rows;
  }, [groups, recent, showResults]);

  const saveRecent = (value: string) => {
    setRecent((prev) => {
      const next = [value, ...prev.filter((row) => row !== value)].slice(0, MAX_RECENT);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        /* localStorage در دسترس نیست */
      }
      return next;
    });
  };

  const removeRecent = (value: string) => {
    setRecent((prev) => {
      const next = prev.filter((row) => row !== value);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        /* localStorage در دسترس نیست */
      }
      return next;
    });
    setActiveIndex(-1);
  };

  const close = () => {
    setIsOpen(false);
    setActiveIndex(-1);
  };

  // ---------- جست‌وجوی صوتی ----------

  const clearSilenceTimer = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  };

  const applyStatus = (status: VoiceStatus) => {
    statusRef.current = status;
    setVoiceStatus(status);
    setIsListening(status === "listening");
  };

  /** ثبت متن شنیده‌شده در فیلد جست‌وجو و بستن مودال — دقیقاً یک بار */
  const commitVoice = () => {
    clearSilenceTimer();
    // وضعیت پایانی قبل از abort تا onend دوباره وارد جلسه تمام‌شده نشود
    applyStatus("done");
    recognitionRef.current?.abort();
    const text = transcriptRef.current.trim();
    transcriptRef.current = "";
    setVoiceOpen(false);
    if (text) {
      setQuery(text);
      setActiveIndex(-1);
      setIsOpen(true);
      inputRef.current?.focus();
    }
  };

  /** پایان ناموفق جلسه با پیام مناسب */
  const failVoice = (message: string, retryable: boolean) => {
    clearSilenceTimer();
    applyStatus("failed");
    recognitionRef.current?.abort();
    transcriptRef.current = "";
    setVoiceMessage(message);
    setVoiceRetryable(retryable);
  };

  /** بعد از ۳ ثانیه: اگر چیزی گفته شده ثبت شود، وگرنه جلسه ناتمام اعلام شود */
  const startSilenceTimer = () => {
    clearSilenceTimer();
    silenceTimerRef.current = setTimeout(() => {
      if (transcriptRef.current.trim()) {
        commitVoice();
      } else {
        failVoice("چیزی شنیده نشد؛ لطفاً دوباره تلاش کنید.", true);
      }
    }, VOICE_SILENCE_MS);
  };

  /** شروع یک جلسه شنیدن تازه */
  const startVoiceSession = () => {
    clearSilenceTimer();
    const recognition = getSpeechRecognition();
    transcriptRef.current = "";

    if (!recognition) {
      applyStatus("failed");
      setVoiceMessage("مرورگر شما از جست‌وجوی صوتی پشتیبانی نمی‌کند؛ از Chrome یا Edge استفاده کنید.");
      setVoiceRetryable(false);
      setVoiceOpen(true);
      return;
    }

    recognition.lang = "fa-IR";
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.onresult = (event) => {
      const transcript = Array.from(
        { length: event.results.length },
        (_, index) => event.results[index]?.[0]?.transcript ?? "",
      ).join(" ");
      if (!transcript.trim()) return;
      transcriptRef.current = transcript;
      // با هر گفتار جدید، مهلت ۳ ثانیه‌ای تازه شروع می‌شود
      startSilenceTimer();
    };
    recognition.onerror = (event) => {
      const errorName = (event as Event & { error?: string }).error;
      if (transcriptRef.current.trim()) {
        commitVoice();
        return;
      }
      if (errorName === "not-allowed" || errorName === "service-not-allowed") {
        failVoice("اجازه دسترسی به میکروفون داده نشد.", false);
      } else {
        failVoice("چیزی شنیده نشد؛ لطفاً دوباره تلاش کنید.", true);
      }
    };
    recognition.onend = () => {
      // فقط جلسهٔ واقعاً فعال اجازهٔ ورود دارد؛ جلسه‌های done/cancelled/failed دوباره وارد نمی‌شوند
      if (statusRef.current !== "listening") return;
      if (transcriptRef.current.trim()) {
        commitVoice();
      } else {
        failVoice("چیزی شنیده نشد؛ لطفاً دوباره تلاش کنید.", true);
      }
    };

    // دابل‌کلیک روی میکروفون نباید InvalidStateError بدهد
    try {
      recognition.start();
    } catch {
      return;
    }
    recognitionRef.current = recognition;
    applyStatus("listening");
    setVoiceRetryable(true);
    setVoiceOpen(true);
    startSilenceTimer();
  };

  /** بستن مودال بدون ثبت متن — وضعیت لغو قبل از abort تا onend چیزی ثبت نکند */
  const closeVoice = () => {
    clearSilenceTimer();
    applyStatus("cancelled");
    recognitionRef.current?.abort();
    transcriptRef.current = "";
    setVoiceOpen(false);
  };

  const handleMicClick = () => {
    close();
    startVoiceSession();
  };

  // پاک‌سازی هنگام حذف کامپوننت
  useEffect(() => {
    return () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      // بدون setState (حذف کامپوننت در جریان است)؛ onend نباید چیزی ثبت کند
      statusRef.current = "cancelled";
      recognitionRef.current?.abort();
    };
  }, []);

  // بستن با کلیک بیرون از فیلد و پنل — مدیریت دستی (مستقل از dismissal لایه Radix)
  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (panelRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      close();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  const activate = (row: RowEntry) => {
    if (row.kind === "recent") {
      setQuery(row.value);
      setActiveIndex(-1);
      inputRef.current?.focus();
      return;
    }
    if (showResults) saveRecent(query.trim());
    close();
    router.push(row.item.href);
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => Math.min(index + 1, flatRows.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, -1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const row = flatRows[Math.max(activeIndex, 0)];
      if (row) activate(row);
    } else if (event.key === "Escape") {
      close();
    }
  };

  let cursor = -1;
  const nextRowIndex = () => ++cursor;

  const renderRow = (row: RowEntry, index: number) => {
    const isActive = index === activeIndex;
    const rowRef = (el: HTMLElement | null) => {
      if (isActive && el) el.scrollIntoView({ block: "nearest" });
    };

    if (row.kind === "recent") {
      return (
        <div
          key={`recent-${row.value}`}
          id={`global-search-option-${index}`}
          role="option"
          aria-selected={isActive}
          ref={rowRef}
          onMouseEnter={() => setActiveIndex(index)}
          className={cn(
            "group/row flex w-full items-center gap-1 rounded-lg py-1.5 ps-2 pe-1 text-start text-sm",
            isActive ? "bg-accent text-accent-foreground" : "hover:bg-muted",
          )}
        >
          <button
            type="button"
            onClick={() => activate(row)}
            className="flex min-w-0 flex-1 items-center gap-2"
          >
            <History className="text-muted-foreground size-4 shrink-0" aria-hidden />
            <span className="truncate">{row.value}</span>
          </button>
          <button
            type="button"
            onClick={() => removeRecent(row.value)}
            aria-label={`حذف «${row.value}» از سابقه جست‌وجو`}
            className="text-muted-foreground hover:text-foreground hover:bg-background/40 flex size-6 shrink-0 items-center justify-center rounded-md opacity-0 transition-opacity group-hover/row:opacity-100 focus-visible:opacity-100"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      );
    }

    const { item } = row;
    const Icon = groupIcons[item.group];
    return (
      <button
        key={item.href}
        id={`global-search-option-${index}`}
        role="option"
        aria-selected={isActive}
        type="button"
        ref={rowRef}
        onClick={() => activate(row)}
        onMouseEnter={() => setActiveIndex(index)}
        className={cn(
          "flex w-full items-center gap-2 rounded-lg px-2 py-2 text-start text-sm",
          isActive ? "bg-accent text-accent-foreground" : "hover:bg-muted",
        )}
      >
        <Icon className="text-muted-foreground size-4 shrink-0" aria-hidden />
        <div className="flex min-w-0 flex-col">
          <span className="truncate">{item.title}</span>
          {item.subtitle ? (
            <span dir="auto" className="text-muted-foreground truncate text-xs">
              {item.subtitle}
            </span>
          ) : null}
        </div>
      </button>
    );
  };

  return (
    <div className="flex items-center gap-2">
      <Popover open={isOpen}>
        <PopoverAnchor asChild>
          <div ref={anchorRef} className="relative">
            <Search
              className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2"
              aria-hidden
            />
            <Input
              ref={inputRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(-1);
                setIsOpen(true);
              }}
              onFocus={() => openSearch()}
              onKeyDown={handleInputKeyDown}
              placeholder="جست‌وجو در اطلس رایحه…"
              aria-label="جست‌وجو در اطلس رایحه"
              role="combobox"
              aria-expanded={isOpen}
              aria-controls="global-search-panel"
              aria-autocomplete="list"
              aria-activedescendant={activeIndex >= 0 ? `global-search-option-${activeIndex}` : undefined}
              className={cn(
                "bg-muted/50 h-10 rounded-[8px] ps-9 text-sm transition-[width] duration-300",
                "focus-visible:border-input focus-visible:ring-0",
                isOpen ? "w-52 md:w-full lg:w-[600px]" : "w-9 md:w-full lg:w-[600px]",
              )}
            />
          </div>
        </PopoverAnchor>
        <PopoverContent
          ref={panelRef}
          id="global-search-panel"
          align="center"
          sideOffset={8}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onEscapeKeyDown={() => close()}
          className="bg-popover w-[max(var(--radix-popover-trigger-width),240px)] rounded-xl border p-2"
        >
          {/* وضعیت تعداد نتیجه برای فناوری‌های یاری‌رس */}
          <p aria-live="polite" className="sr-only">
            {showResults ? `${flatRows.length} نتیجه` : "جست‌وجوهای اخیر"}
          </p>
          <div
            role="listbox"
            aria-label={showResults ? "نتیجه‌های جست‌وجو" : "جست‌وجوهای اخیر"}
            className="scrollbar-subtle max-h-[min(360px,var(--radix-popover-content-available-height))] overflow-y-auto"
          >
            {!showResults && recent.length > 0 ? (
              <div role="group" aria-label="جست‌وجوهای اخیر">
                <div className="text-muted-foreground px-2 py-1.5 text-xs font-medium">جست‌وجوهای اخیر</div>
                {recent.map((value) => renderRow({ kind: "recent", value }, nextRowIndex()))}
              </div>
            ) : null}

            {showResults && groups.length === 0 ? (
              <div className="text-muted-foreground py-6 text-center text-sm">
                نتیجه‌ای برای «{query}» پیدا نشد.
              </div>
            ) : (
              groups.map((group) => (
                <div key={group.id} role="group" aria-label={group.label}>
                  <div className="text-muted-foreground px-2 py-1.5 text-xs font-medium">{group.label}</div>
                  {group.items.map((item) => renderRow({ kind: "item", item }, nextRowIndex()))}
                </div>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>
      <Button
        type="button"
        variant="outline"
        aria-label="جست‌وجوی صوتی"
        title="جست‌وجوی صوتی"
        onClick={handleMicClick}
        className="bg-muted/50 h-10 w-10 shrink-0 rounded-[8px] px-0"
      >
        <Mic className="size-4" aria-hidden />
      </Button>

      {/* ---------- مودال جست‌وجوی صوتی ---------- */}
      <DialogPrimitive.Root
        open={voiceOpen}
        onOpenChange={(open) => {
          if (!open) closeVoice();
        }}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
          <DialogPrimitive.Content className="data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 bg-popover text-popover-foreground fixed top-[50%] left-[50%] z-50 w-full max-w-md translate-x-[-50%] translate-y-[-50%] rounded-2xl border p-6 shadow-xl">
            <div className="flex items-center justify-between">
              {/* عنوان بدون کنترل تعاملی تا نام دسترس‌پذیری مودال تمیز بماند */}
              <DialogPrimitive.Title className="text-base font-bold">جست‌وجوی صوتی</DialogPrimitive.Title>
              <button
                type="button"
                onClick={closeVoice}
                aria-label="بستن جست‌وجوی صوتی"
                className="text-muted-foreground hover:bg-muted hover:text-foreground flex size-8 items-center justify-center rounded-lg"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <DialogPrimitive.Description className="sr-only">
              کلمه مورد نظر خود را بگویید تا در فیلد جست‌وجو ثبت شود
            </DialogPrimitive.Description>

            <div className="mt-6 flex flex-col items-center gap-5 pb-2 text-center">
              <span className="from-brand-from to-brand-to relative flex size-20 items-center justify-center rounded-full bg-linear-to-br text-white">
                {isListening ? (
                  <span
                    className="from-brand-from/40 absolute inset-0 animate-ping rounded-full bg-linear-to-br"
                    aria-hidden
                  />
                ) : null}
                <Mic className="relative size-8" aria-hidden />
              </span>

              {voiceStatus === "failed" ? (
                <>
                  <p className="font-bold">{voiceMessage}</p>
                  {voiceRetryable ? (
                    <Button type="button" onClick={startVoiceSession}>
                      تلاش دوباره
                    </Button>
                  ) : null}
                </>
              ) : (
                <>
                  <p className="font-medium">در حال گوش دادن...</p>
                  <p className="text-muted-foreground text-sm leading-6">
                    لطفاً با صدای واضح و بالا کلمه مورد نظرتان را بگویید.
                  </p>
                </>
              )}
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  );
}
