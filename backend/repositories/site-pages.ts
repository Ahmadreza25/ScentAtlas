import { getDb } from "../db";
import { parseAboutContent, type AboutContent } from "@/modules/about/lib/content";

const ABOUT_KEY = "about";

interface SitePageRow {
  content: string;
  updated_at: string;
}

/** محتوای صفحه درباره ما؛ در نبود رکورد یا داده خراب، پیش‌فرض کد برگردانده می‌شود */
export function getAboutContent(): AboutContent {
  const row = getDb().prepare("SELECT content, updated_at FROM site_pages WHERE key = ?").get(ABOUT_KEY) as
    SitePageRow | undefined;
  return parseAboutContent(row?.content);
}

export function getAboutUpdatedAt(): string | null {
  const row = getDb().prepare("SELECT updated_at FROM site_pages WHERE key = ?").get(ABOUT_KEY) as
    { updated_at: string } | undefined;
  return row?.updated_at ?? null;
}

/** ذخیره محتوای صفحه درباره ما؛ نسخه‌های بعدی فقط رکورد موجود را به‌روز می‌کنند */
export function saveAboutContent(content: AboutContent): void {
  getDb()
    .prepare(
      `INSERT INTO site_pages (key, content, updated_at) VALUES (?, ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET content = excluded.content, updated_at = datetime('now')`,
    )
    .run(ABOUT_KEY, JSON.stringify(content));
}
