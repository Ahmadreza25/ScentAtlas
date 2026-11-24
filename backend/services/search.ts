import { siteConfig } from "@/lib/site-config";
import { getFamilies } from "@backend/repositories/families";
import { getNotes } from "@backend/repositories/notes";
import { getAllPerfumes } from "@backend/repositories/perfumes";
import type { SearchItem } from "@/modules/search/lib/search";

/**
 * ساخت ایندکس جست‌وجوی سراسری از دیتابیس.
 * فقط در سرور اجرا می‌شود و نتیجه به‌صورت prop به جست‌وجوی کلاینت می‌رسد.
 */
export function getSearchItems(): SearchItem[] {
  return [
    ...getAllPerfumes().map((perfume) => ({
      title: `${perfume.name} — ${perfume.brand}`,
      subtitle: `${perfume.englishName} · ${perfume.englishBrand}`,
      href: `/perfumes/${perfume.slug}`,
      group: "perfumes" as const,
      keywords: [...perfume.topNotes, ...perfume.heartNotes, ...perfume.baseNotes].join(" "),
    })),
    ...getNotes().map((note) => ({
      title: note.name,
      subtitle: note.englishName,
      href: `/notes/${note.slug}`,
      group: "notes" as const,
      keywords: note.families.join(" "),
    })),
    ...getFamilies().map((family) => ({
      title: family.name,
      subtitle: family.englishName,
      href: `/notes#family-${family.id}`,
      group: "families" as const,
      keywords: family.commonNotes.join(" "),
    })),
    ...siteConfig.nav.map((item) => ({
      title: item.title,
      href: item.href,
      group: "pages" as const,
      keywords: "",
    })),
  ];
}
