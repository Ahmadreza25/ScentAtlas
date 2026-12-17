import { getDb } from "../db";

/** لایک کردن/لغو لایک یک عطر توسط کاربر */
export function toggleLike(userId: number, perfumeSlug: string): { liked: boolean; likeCount: number } {
  const db = getDb();
  const existing = db
    .prepare("SELECT 1 FROM perfume_likes WHERE user_id = ? AND perfume_slug = ?")
    .get(userId, perfumeSlug);

  if (existing) {
    db.prepare("DELETE FROM perfume_likes WHERE user_id = ? AND perfume_slug = ?").run(userId, perfumeSlug);
  } else {
    db.prepare("INSERT INTO perfume_likes (user_id, perfume_slug) VALUES (?, ?)").run(userId, perfumeSlug);
  }

  const count = Number(
    (db.prepare("SELECT COUNT(*) AS c FROM perfume_likes WHERE perfume_slug = ?").get(perfumeSlug) as { c: number }).c,
  );

  return { liked: !existing, likeCount: count };
}

/** ذخیره/لغو ذخیره یک عطر توسط کاربر */
export function toggleSave(userId: number, perfumeSlug: string): { saved: boolean; saveCount: number } {
  const db = getDb();
  const existing = db
    .prepare("SELECT 1 FROM perfume_saves WHERE user_id = ? AND perfume_slug = ?")
    .get(userId, perfumeSlug);

  if (existing) {
    db.prepare("DELETE FROM perfume_saves WHERE user_id = ? AND perfume_slug = ?").run(userId, perfumeSlug);
  } else {
    db.prepare("INSERT INTO perfume_saves (user_id, perfume_slug) VALUES (?, ?)").run(userId, perfumeSlug);
  }

  const count = Number(
    (db.prepare("SELECT COUNT(*) AS c FROM perfume_saves WHERE perfume_slug = ?").get(perfumeSlug) as { c: number }).c,
  );

  return { saved: !existing, saveCount: count };
}

/** بررسی اینکه آیا کاربر عطر را لایک کرده */
export function hasUserLiked(userId: number, perfumeSlug: string): boolean {
  const db = getDb();
  const row = db
    .prepare("SELECT 1 FROM perfume_likes WHERE user_id = ? AND perfume_slug = ?")
    .get(userId, perfumeSlug);
  return Boolean(row);
}

/** بررسی اینکه آیا کاربر عطر را ذخیره کرده */
export function hasUserSaved(userId: number, perfumeSlug: string): boolean {
  const db = getDb();
  const row = db
    .prepare("SELECT 1 FROM perfume_saves WHERE user_id = ? AND perfume_slug = ?")
    .get(userId, perfumeSlug);
  return Boolean(row);
}

/** شمارش لایک‌ها برای عطر */
export function getLikeCount(perfumeSlug: string): number {
  const db = getDb();
  return Number(
    (db.prepare("SELECT COUNT(*) AS c FROM perfume_likes WHERE perfume_slug = ?").get(perfumeSlug) as { c: number }).c,
  );
}

/** شمارش ذخیره‌ها برای عطر */
export function getSaveCount(perfumeSlug: string): number {
  const db = getDb();
  return Number(
    (db.prepare("SELECT COUNT(*) AS c FROM perfume_saves WHERE perfume_slug = ?").get(perfumeSlug) as { c: number }).c,
  );
}

/** لیست عطرهای لایک‌شده کاربر */
export function listUserLikedPerfumes(userId: number): string[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT perfume_slug FROM perfume_likes WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId) as unknown as { perfume_slug: string }[];
  return rows.map((r) => r.perfume_slug);
}

/** لیست عطرهای ذخیره‌شده کاربر */
export function listUserSavedPerfumes(userId: number): string[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT perfume_slug FROM perfume_saves WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId) as unknown as { perfume_slug: string }[];
  return rows.map((r) => r.perfume_slug);
}