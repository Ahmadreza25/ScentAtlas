"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { History, House, Mic, Search, Shapes, SprayCan, X, type LucideIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { getSearchGroups, type SearchItem } from "../lib/search-index";
import { getSpeechRecognition, type SpeechRecognitionLike } from "../lib/speech";

const groupIcons: Record<string, LucideIcon> = {
  perfumes: SprayCan,
  families: Shapes,
  pages: House,
};

const RECENT_KEY = "scent-atlas:recent-searches";
const MAX_RECENT = 5;

type RowEntry = { kind: "recent"; value: string } | { kind: "item"; item: SearchItem };

/**
 * جست‌وجوی سراسری هدر: تایپ داخل خود فیلد انجام می‌شود و پنل نتایج
 * دقیقاً هم‌عرض فیلد و با فاصله ۲۰px زیر آن باز می‌شود.
 * با کوئری خالی: جست‌وجوهای اخیر + پیشنهادها.
 */
export function GlobalSearch() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [recent, setRecent] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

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
  const groups = useMemo(() => getSearchGroups(query), [query]);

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

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
      return;
    }

    const recognition = getSpeechRecognition();
    if (!recognition) {
      setVoiceError("مرورگر شما از جست‌وجوی صوتی پشتیبانی نمی‌کند؛ از Chrome یا Edge استفاده کنید.");
      openSearch();
      return;
    }

    recognition.lang = "fa-IR";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const transcript = Array.from(
        { length: event.results.length },
        (_, index) => event.results[index]?.[0]?.transcript ?? "",
      ).join(" ");
      setQuery(transcript);
      setActiveIndex(-1);
      setIsOpen(true);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.start();
    recognitionRef.current = recognition;
    setVoiceError(null);
    setIsListening(true);
    openSearch();
    inputRef.current?.focus();
  };

  // توقف شنیدن هنگام حذف کامپوننت
  useEffect(() => {
    return () => recognitionRef.current?.abort();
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
              className={cn(
                "bg-muted/50 h-9 rounded-[8px] ps-9 text-sm transition-[width] duration-300",
                "focus-visible:border-input focus-visible:ring-0",
                isOpen ? "w-52 md:w-full lg:w-[600px]" : "w-9 md:w-full lg:w-[600px]",
                "md:pe-16",
              )}
            />
            <kbd className="bg-background text-muted-foreground pointer-events-none absolute end-3 top-1/2 hidden -translate-y-1/2 rounded border px-1.5 font-mono text-[10px] md:inline-block">
              Ctrl K
            </kbd>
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
          {voiceError ? (
            <div className="text-destructive bg-destructive/10 mx-1 mb-1 rounded-lg px-2 py-1.5 text-xs">
              {voiceError}
            </div>
          ) : null}
          <div className="scrollbar-subtle max-h-[min(360px,var(--radix-popover-content-available-height))] overflow-y-auto">
            {!showResults && recent.length > 0 ? (
              <div>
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
                <div key={group.id}>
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
        aria-label={isListening ? "توقف شنیدن" : "جست‌وجوی صوتی"}
        title={isListening ? "در حال شنیدن… برای توقف کلیک کنید" : "جست‌وجوی صوتی"}
        onClick={handleMicClick}
        className={cn(
          "bg-muted/50 h-9 w-9 shrink-0 rounded-[8px] px-0",
          isListening && "border-destructive/40 bg-destructive/10 text-destructive",
        )}
      >
        <Mic className={cn("size-4", isListening && "animate-pulse")} aria-hidden />
      </Button>
    </div>
  );
}
