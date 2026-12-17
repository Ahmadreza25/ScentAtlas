"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { genderLabels, toFaDigits } from "@/lib/format";
import type { FragranceFamilyId } from "@/modules/notes/types";
import type { PerfumeGender } from "@/types/common";
import { PerfumeCardActions } from "./perfume-card-actions";
import type { Perfume } from "../types";

type SortKey = "newest" | "oldest" | "name";
type FamilyFilter = FragranceFamilyId | "all";
type GenderFilter = PerfumeGender | "all";

interface PerfumeExplorerProps {
  perfumes: Perfume[];
  families: Array<{ id: FragranceFamilyId; name: string }>;
}

/**
 * مرورگر عطرها: جست‌وجو، فیلتر خانواده و جنسیت و مرتب‌سازی.
 * در فاز بعدی فیلترها به جست‌وجوی سرور (PostgreSQL FTS + Meilisearch) متصل می‌شود.
 */
export function PerfumeExplorer({ perfumes, families }: PerfumeExplorerProps) {
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState<FamilyFilter>("all");
  const [gender, setGender] = useState<GenderFilter>("all");
  const [sort, setSort] = useState<SortKey>("newest");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = perfumes.filter((perfume) => {
      if (family !== "all" && perfume.familyId !== family) return false;
      if (gender !== "all" && perfume.gender !== gender) return false;
      if (!q) return true;
      const haystack = [
        perfume.name,
        perfume.englishName,
        perfume.brand,
        perfume.englishBrand,
        ...perfume.topNotes,
        ...perfume.heartNotes,
        ...perfume.baseNotes,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    return [...list].sort((a, b) => {
      if (sort === "newest") return b.year - a.year;
      if (sort === "oldest") return a.year - b.year;
      return a.name.localeCompare(b.name, "fa");
    });
  }, [perfumes, query, family, gender, sort]);

  const genderOptions: Array<{ value: GenderFilter; label: string }> = [
    { value: "all", label: "همه" },
    { value: "men", label: genderLabels.men },
    { value: "women", label: genderLabels.women },
    { value: "unisex", label: genderLabels.unisex },
  ];

  const resetFilters = () => {
    setQuery("");
    setFamily("all");
    setGender("all");
  };

  return (
    <div className="space-y-8">
      <div className="bg-card space-y-4 rounded-2xl border p-4 sm:p-6">
        <div className="relative">
          <Search
            className="text-muted-foreground absolute start-3 top-1/2 size-4 -translate-y-1/2"
            aria-hidden
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جست‌وجوی عطر، برند یا نت…"
            className="ps-9"
            aria-label="جست‌وجوی عطر"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="فیلتر خانواده رایحه">
          <Button
            variant={family === "all" ? "default" : "outline"}
            size="sm"
            className="rounded-full"
            aria-pressed={family === "all"}
            onClick={() => setFamily("all")}
          >
            همه خانواده‌ها
          </Button>
          {families.map((item) => (
            <Button
              key={item.id}
              variant={family === item.id ? "default" : "outline"}
              size="sm"
              className="rounded-full"
              aria-pressed={family === item.id}
              onClick={() => setFamily(item.id)}
            >
              {item.name}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="فیلتر جنسیت">
            {genderOptions.map((option) => (
              <Button
                key={option.value}
                variant={gender === option.value ? "secondary" : "ghost"}
                size="sm"
                className="rounded-full"
                aria-pressed={gender === option.value}
                onClick={() => setGender(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
          <Select value={sort} onValueChange={(value) => setSort(value as SortKey)}>
            <SelectTrigger aria-label="مرتب‌سازی" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">جدیدترین</SelectItem>
              <SelectItem value="oldest">قدیمی‌ترین</SelectItem>
              <SelectItem value="name">الفبایی</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <p className="text-muted-foreground text-sm" aria-live="polite">
        {toFaDigits(filtered.length)} عطر یافت شد
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-12 text-center">
          <p className="font-medium">عطری مطابق فیلترها پیدا نشد</p>
          <p className="text-muted-foreground mt-1 text-sm">عبارت جست‌وجو یا فیلترها را تغییر دهید.</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={resetFilters}>
            پاک‌سازی فیلترها
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((perfume) => (
            <PerfumeCardActions key={perfume.slug} perfume={perfume} />
          ))}
        </div>
      )}
    </div>
  );
}
