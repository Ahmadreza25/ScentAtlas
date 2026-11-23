import { siteConfig } from "@/lib/site-config";
import { fragranceFamilies } from "@/modules/notes/data/families";
import { getAllPerfumes } from "@/modules/perfumes/lib/queries";
import type { SearchItem } from "./search";

/**
 * ساخت ایندکس جست‌وجوی سراسری از دیتابیس.
 * فقط در سرور اجرا می‌شود و نتیجه به‌صورت prop به جست‌وجوی کلاینت می‌رسد.
 */
export function getSearchItems(): SearchItem[] {
  return [
    ...siteConfig.nav.map((item) => ({
      title: item.title,
      href: item.href,
      group: "pages" as const,
      keywords: "",
    })),
    ...fragranceFamilies.map((family) => ({
      title: family.name,
      subtitle: family.englishName,
      href: `/notes#family-${family.id}`,
      group: "families" as const,
      keywords: family.commonNotes.join(" "),
    })),
    ...getAllPerfumes().map((perfume) => ({
      title: `${perfume.name} — ${perfume.brand}`,
      subtitle: `${perfume.englishName} · ${perfume.englishBrand}`,
      href: `/perfumes/${perfume.slug}`,
      group: "perfumes" as const,
      keywords: [...perfume.topNotes, ...perfume.heartNotes, ...perfume.baseNotes].join(" "),
    })),
  ];
}
