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
    (
      db.prepare("SELECT COUNT(*) AS c FROM perfume_likes WHERE perfume_slug = ?").get(perfumeSlug) as {
        c: number;
      }
    ).c,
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
    (
      db.prepare("SELECT COUNT(*) AS c FROM perfume_saves WHERE perfume_slug = ?").get(perfumeSlug) as {
        c: number;
      }
    ).c,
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
    (
      db.prepare("SELECT COUNT(*) AS c FROM perfume_likes WHERE perfume_slug = ?").get(perfumeSlug) as {
        c: number;
      }
    ).c,
  );
}

/** شمارش ذخیره‌ها برای عطر */
export function getSaveCount(perfumeSlug: string): number {
  const db = getDb();
  return Number(
    (
      db.prepare("SELECT COUNT(*) AS c FROM perfume_saves WHERE perfume_slug = ?").get(perfumeSlug) as {
        c: number;
      }
    ).c,
  );
}

export interface PerfumeActionState {
  liked: boolean;
  saved: boolean;
  likeCount: number;
  saveCount: number;
}

/**
 * وضعیت لایک/ذخیره و شمارنده‌ها را برای چند عطر در یک پاسخ برمی‌گرداند.
 * برای کارت‌های لیست استفاده می‌شود تا به‌جای ۲ درخواست به‌ازای هر کارت، یک درخواست دسته‌ای بزنیم.
 */
export function getPerfumeActionStates(
  slugs: string[],
  userId: number | null,
): Record<string, PerfumeActionState> {
  const result: Record<string, PerfumeActionState> = {};
  for (const slug of slugs) {
    result[slug] = { liked: false, saved: false, likeCount: 0, saveCount: 0 };
  }
  if (slugs.length === 0) return result;

  const db = getDb();
  const placeholders = slugs.map(() => "?").join(", ");

  const likeCounts = db
    .prepare(
      `SELECT perfume_slug AS slug, COUNT(*) AS c FROM perfume_likes WHERE perfume_slug IN (${placeholders}) GROUP BY perfume_slug`,
    )
    .all(...slugs) as unknown as { slug: string; c: number }[];
  for (const row of likeCounts) {
    if (result[row.slug]) result[row.slug].likeCount = Number(row.c);
  }

  const saveCounts = db
    .prepare(
      `SELECT perfume_slug AS slug, COUNT(*) AS c FROM perfume_saves WHERE perfume_slug IN (${placeholders}) GROUP BY perfume_slug`,
    )
    .all(...slugs) as unknown as { slug: string; c: number }[];
  for (const row of saveCounts) {
    if (result[row.slug]) result[row.slug].saveCount = Number(row.c);
  }

  if (userId !== null) {
    const likedRows = db
      .prepare(
        `SELECT perfume_slug AS slug FROM perfume_likes WHERE user_id = ? AND perfume_slug IN (${placeholders})`,
      )
      .all(userId, ...slugs) as unknown as { slug: string }[];
    for (const row of likedRows) {
      if (result[row.slug]) result[row.slug].liked = true;
    }

    const savedRows = db
      .prepare(
        `SELECT perfume_slug AS slug FROM perfume_saves WHERE user_id = ? AND perfume_slug IN (${placeholders})`,
      )
      .all(userId, ...slugs) as unknown as { slug: string }[];
    for (const row of savedRows) {
      if (result[row.slug]) result[row.slug].saved = true;
    }
  }

  return result;
}

/** لیست عطرهای منتشرشدهٔ لایک‌شده کاربر — با صفحه‌بندی */
export function listUserLikedPerfumes(userId: number, limit = 10, offset = 0): string[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT l.perfume_slug
       FROM perfume_likes l
       JOIN perfumes p ON p.slug = l.perfume_slug
       WHERE l.user_id = ? AND p.status = 'published'
       ORDER BY l.created_at DESC, l.perfume_slug ASC
       LIMIT ? OFFSET ?`,
    )
    .all(userId, limit, offset) as unknown as { perfume_slug: string }[];
  return rows.map((r) => r.perfume_slug);
}

/** تعداد کل لایک‌های کاربر روی عطرهای منتشرشده */
export function countUserLikedPerfumes(userId: number): number {
  const db = getDb();
  return Number(
    (
      db
        .prepare(
          `SELECT COUNT(*) AS c
           FROM perfume_likes l
           JOIN perfumes p ON p.slug = l.perfume_slug
           WHERE l.user_id = ? AND p.status = 'published'`,
        )
        .get(userId) as { c: number }
    ).c,
  );
}

/** لیست عطرهای منتشرشدهٔ ذخیره‌شده کاربر — با صفحه‌بندی */
export function listUserSavedPerfumes(userId: number, limit = 10, offset = 0): string[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT s.perfume_slug
       FROM perfume_saves s
       JOIN perfumes p ON p.slug = s.perfume_slug
       WHERE s.user_id = ? AND p.status = 'published'
       ORDER BY s.created_at DESC, s.perfume_slug ASC
       LIMIT ? OFFSET ?`,
    )
    .all(userId, limit, offset) as unknown as { perfume_slug: string }[];
  return rows.map((r) => r.perfume_slug);
}

/** تعداد کل ذخیره‌های کاربر روی عطرهای منتشرشده */
export function countUserSavedPerfumes(userId: number): number {
  const db = getDb();
  return Number(
    (
      db
        .prepare(
          `SELECT COUNT(*) AS c
           FROM perfume_saves s
           JOIN perfumes p ON p.slug = s.perfume_slug
           WHERE s.user_id = ? AND p.status = 'published'`,
        )
        .get(userId) as { c: number }
    ).c,
  );
}
