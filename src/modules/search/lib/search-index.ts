import { siteConfig } from "@/lib/site-config";
import { fragranceFamilies } from "@/modules/notes/data/families";
import { getAllPerfumes } from "@/modules/perfumes/lib/queries";

export type SearchGroup = "perfumes" | "families" | "pages";

export interface SearchItem {
  title: string;
  subtitle?: string;
  href: string;
  group: SearchGroup;
  /** کلیدواژه‌های اضافه برای جست‌وجو (نت‌ها و ...) */
  keywords: string;
}

export const groupLabels: Record<SearchGroup, string> = {
  perfumes: "عطرها",
  families: "خانواده‌های رایحه",
  pages: "صفحات",
};

/** ایندکس جست‌وجوی سراسری — از داده‌های استاتیک فاز ۱ ساخته می‌شود.
 *  در فاز فروشگاه به PostgreSQL Full-Text Search / Meilisearch متصل می‌شود. */
const allSearchItems: SearchItem[] = [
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

const MAX_RESULTS = 24;

/** جست‌وجوی متنی ساده روی عنوان، زیرعنوان و کلیدواژه‌ها؛ با کوئری خالی همه آیتم‌ها پیشنهاد می‌شوند */
export function searchSite(query: string): SearchItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return allSearchItems;
  return allSearchItems
    .filter((item) => `${item.title} ${item.subtitle ?? ""} ${item.keywords}`.toLowerCase().includes(q))
    .slice(0, MAX_RESULTS);
}

export interface SearchResultGroup {
  id: SearchGroup;
  label: string;
  items: SearchItem[];
}

/** گروه‌بندی نتایج بر اساس نوع (فقط گروه‌های دارای نتیجه) */
export function getSearchGroups(query: string): SearchResultGroup[] {
  const items = searchSite(query);
  return (Object.keys(groupLabels) as SearchGroup[])
    .map((id) => ({
      id,
      label: groupLabels[id],
      items: items.filter((item) => item.group === id),
    }))
    .filter((group) => group.items.length > 0);
}
