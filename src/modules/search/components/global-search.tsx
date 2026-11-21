"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { House, Search, Shapes, SprayCan, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CommandDialog, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { getSearchGroups, type SearchGroup } from "../lib/search-index";

const groupIcons: Record<SearchGroup, LucideIcon> = {
  perfumes: SprayCan,
  families: Shapes,
  pages: House,
};

/** جست‌وجوی سراسری هدر — با کلیک یا Ctrl+K / ⌘K باز می‌شود */
export function GlobalSearch() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setIsOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const groups = useMemo(() => getSearchGroups(query), [query]);

  const goTo = (href: string) => {
    setIsOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <>
      <Button
        variant="outline"
        aria-label="جست‌وجو در اطلس رایحه"
        onClick={() => setIsOpen(true)}
        className="text-muted-foreground bg-muted/50 hover:bg-muted h-9 w-9 justify-center rounded-full px-0 md:w-full md:max-w-md md:justify-start md:gap-2 md:px-3"
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="hidden md:inline">جست‌وجو در اطلس رایحه…</span>
        <kbd className="bg-background text-muted-foreground ms-auto hidden rounded border px-1.5 font-mono text-[10px] md:inline-block">
          Ctrl K
        </kbd>
      </Button>

      <CommandDialog open={isOpen} onOpenChange={setIsOpen}>
        <CommandInput value={query} onValueChange={setQuery} placeholder="مثلاً: ساواج، وانیل یا گورماند…" />
        <CommandList>
          {groups.length === 0 ? (
            <div className="text-muted-foreground py-6 text-center text-sm">
              نتیجه‌ای برای «{query}» پیدا نشد.
            </div>
          ) : (
            groups.map((group) => {
              const Icon = groupIcons[group.id];
              return (
                <CommandGroup key={group.id} heading={group.label}>
                  {group.items.map((item) => (
                    <CommandItem
                      key={item.href}
                      value={`${item.title} ${item.subtitle ?? ""} ${item.keywords}`.toLowerCase()}
                      onSelect={() => goTo(item.href)}
                    >
                      <Icon className="text-muted-foreground size-4 shrink-0" aria-hidden />
                      <div className="flex flex-col">
                        <span>{item.title}</span>
                        {item.subtitle ? (
                          <span dir="auto" className="text-muted-foreground text-xs">
                            {item.subtitle}
                          </span>
                        ) : null}
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              );
            })
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}
