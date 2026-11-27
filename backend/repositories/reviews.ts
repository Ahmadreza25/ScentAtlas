import { getDb } from "../db";

export interface Review {
  id: number;
  perfumeSlug: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ReviewRow {
  id: number;
  perfume_slug: string;
  author_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

function toReview(row: ReviewRow): Review {
  return {
    id: Number(row.id),
    perfumeSlug: row.perfume_slug,
    authorName: row.author_name,
    rating: Number(row.rating),
    comment: row.comment,
    createdAt: row.created_at,
  };
}

export function createReview(input: {
  perfumeSlug: string;
  authorName: string;
  rating: number;
  comment: string;
}): Review {
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO reviews (perfume_slug, author_name, rating, comment)
       VALUES (?, ?, ?, ?)`,
    )
    .run(input.perfumeSlug, input.authorName.trim(), input.rating, input.comment.trim());

  const row = db
    .prepare(
      `SELECT id, perfume_slug, author_name, rating, comment, created_at
       FROM reviews WHERE id = ?`,
    )
    .get(Number(result.lastInsertRowid)) as unknown as ReviewRow;

  return toReview(row);
}

export function listReviewsByPerfume(perfumeSlug: string, limit = 20): Review[] {
  const rows = getDb()
    .prepare(
      `SELECT id, perfume_slug, author_name, rating, comment, created_at
       FROM reviews
       WHERE perfume_slug = ?
       ORDER BY created_at DESC, id DESC
       LIMIT ?`,
    )
    .all(perfumeSlug, limit) as unknown as ReviewRow[];
  return rows.map(toReview);
}

export function getReviewSummary(perfumeSlug: string): { count: number; average: number | null } {
  const row = getDb()
    .prepare(
      `SELECT COUNT(*) AS count, AVG(rating) AS average
       FROM reviews WHERE perfume_slug = ?`,
    )
    .get(perfumeSlug) as unknown as { count: number; average: number | null };

  return {
    count: Number(row.count),
    average: row.average === null ? null : Number(row.average),
  };
}

export function listRecentReviews(limit = 10): (Review & { perfumeName: string })[] {
  const rows = getDb()
    .prepare(
      `SELECT r.id, r.perfume_slug, r.author_name, r.rating, r.comment, r.created_at,
              p.name AS perfume_name
       FROM reviews r
       LEFT JOIN perfumes p ON p.slug = r.perfume_slug
       ORDER BY r.created_at DESC, r.id DESC
       LIMIT ?`,
    )
    .all(limit) as unknown as (ReviewRow & { perfume_name: string | null })[];

  return rows.map((row) => ({ ...toReview(row), perfumeName: row.perfume_name ?? row.perfume_slug }));
}

export function countReviews(): number {
  return Number((getDb().prepare("SELECT COUNT(*) AS c FROM reviews").get() as { c: number }).c);
}

/** نظرهای ثبت‌شده توسط یک نویسنده (برای صفحه حساب کاربری) */
export function listReviewsByAuthor(authorName: string, limit = 50): Review[] {
  const rows = getDb()
    .prepare(
      `SELECT id, perfume_slug, author_name, rating, comment, created_at
       FROM reviews WHERE author_name = ? ORDER BY created_at DESC LIMIT ?`,
    )
    .all(authorName, limit) as unknown as ReviewRow[];
  return rows.map(toReview);
}
