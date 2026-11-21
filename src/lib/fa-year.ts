"use cache";

/**
 * سال جاری شمسی — در زمان بیلد محاسبه و کش می‌شود
 * (Cache Components در Next.js 16 مقدار `new Date()` را در رندر سرور مجاز نمی‌داند)
 */
export async function getFaYear(): Promise<string> {
  return new Intl.DateTimeFormat("fa-IR", { year: "numeric" }).format(new Date());
}
