export type SearchGroup = "perfumes" | "families" | "notes" | "pages";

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
  notes: "نت‌ها",
  pages: "صفحات",
};

const MAX_RESULTS = 24;

/** جست‌وجوی متنی ساده روی عنوان، زیرعنوان و کلیدواژه‌ها؛ با کوئری خالی چند پیشنهاد اول نمایش داده می‌شود */
export function searchSite(items: SearchItem[], query: string): SearchItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items.slice(0, MAX_RESULTS);
  return items
    .filter((item) => `${item.title} ${item.subtitle ?? ""} ${item.keywords}`.toLowerCase().includes(q))
    .slice(0, MAX_RESULTS);
}

export interface SearchResultGroup {
  id: SearchGroup;
  label: string;
  items: SearchItem[];
}

/** گروه‌بندی نتایج بر اساس نوع (فقط گروه‌های دارای نتیجه) */
export function getSearchGroups(items: SearchItem[], query: string): SearchResultGroup[] {
  const matched = searchSite(items, query);
  return (Object.keys(groupLabels) as SearchGroup[])
    .map((id) => ({
      id,
      label: groupLabels[id],
      items: matched.filter((item) => item.group === id),
    }))
    .filter((group) => group.items.length > 0);
}
