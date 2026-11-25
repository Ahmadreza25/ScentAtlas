import { getDb } from "../db";
import type { ContentStatus } from "./admin-perfumes";

export interface Article {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  coverImage: string | null;
  status: ContentStatus;
  publishedAt: string | null;
  updatedAt: string;
}

export interface ArticleInput {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  coverImage?: string | null;
  status: ContentStatus;
}

interface ArticleRow {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_image: string | null;
  status: ContentStatus;
  published_at: string | null;
  updated_at: string;
}

const articleSelect = `
  SELECT id, slug, title, excerpt, body, cover_image, status, published_at, updated_at
  FROM articles
`;

function toArticle(row: ArticleRow): Article {
  return {
    id: Number(row.id),
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    body: row.body,
    coverImage: row.cover_image,
    status: row.status,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
  };
}

export function listArticles(): Article[] {
  const rows = getDb()
    .prepare(`${articleSelect} ORDER BY COALESCE(published_at, updated_at) DESC, id DESC`)
    .all() as unknown as ArticleRow[];
  return rows.map(toArticle);
}

export function getArticleBySlug(slug: string): Article | undefined {
  const row = getDb().prepare(`${articleSelect} WHERE slug = ?`).get(slug) as unknown as
    | ArticleRow
    | undefined;
  return row ? toArticle(row) : undefined;
}

export function listPublishedArticles(limit = 10): Article[] {
  const rows = getDb()
    .prepare(`${articleSelect} WHERE status = 'published' ORDER BY published_at DESC, id DESC LIMIT ?`)
    .all(limit) as unknown as ArticleRow[];
  return rows.map(toArticle);
}

export function getPublishedArticle(slug: string): Article | undefined {
  const row = getDb()
    .prepare(`${articleSelect} WHERE slug = ? AND status = 'published'`)
    .get(slug) as unknown as ArticleRow | undefined;
  return row ? toArticle(row) : undefined;
}

export function createArticle(input: ArticleInput): Article {
  const result = getDb()
    .prepare(
      `INSERT INTO articles (slug, title, excerpt, body, cover_image, status, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.slug,
      input.title.trim(),
      input.excerpt.trim(),
      input.body.trim(),
      input.coverImage?.trim() || null,
      input.status,
      input.status === "published" ? new Date().toISOString() : null,
    );

  const row = getDb()
    .prepare(`${articleSelect} WHERE id = ?`)
    .get(Number(result.lastInsertRowid)) as unknown as ArticleRow;
  return toArticle(row);
}

export function updateArticle(id: number, input: ArticleInput): Article | undefined {
  const db = getDb();
  const current = db.prepare(`${articleSelect} WHERE id = ?`).get(id) as unknown as
    | ArticleRow
    | undefined;
  if (!current) return undefined;

  if (current.slug !== input.slug && db.prepare("SELECT 1 FROM articles WHERE slug = ?").get(input.slug)) {
    throw new Error("SLUG_TAKEN");
  }

  const publishedAt =
    input.status === "published" ? (current.published_at ?? new Date().toISOString()) : null;

  db.prepare(
    `UPDATE articles SET slug = ?, title = ?, excerpt = ?, body = ?, cover_image = ?,
       status = ?, published_at = ?, updated_at = datetime('now') WHERE id = ?`,
  ).run(
    input.slug,
    input.title.trim(),
    input.excerpt.trim(),
    input.body.trim(),
    input.coverImage?.trim() || null,
    input.status,
    publishedAt,
    id,
  );

  const row = db.prepare(`${articleSelect} WHERE id = ?`).get(id) as unknown as ArticleRow;
  return toArticle(row);
}

export function setArticleStatus(id: number, status: ContentStatus): boolean {
  const db = getDb();
  const current = db.prepare("SELECT published_at FROM articles WHERE id = ?").get(id) as
    | { published_at: string | null }
    | undefined;
  if (!current) return false;

  const publishedAt = status === "published" ? (current.published_at ?? new Date().toISOString()) : null;
  const result = db
    .prepare("UPDATE articles SET status = ?, published_at = ?, updated_at = datetime('now') WHERE id = ?")
    .run(status, publishedAt, id);
  return Number(result.changes) > 0;
}

export function deleteArticle(id: number): boolean {
  const result = getDb().prepare("DELETE FROM articles WHERE id = ?").run(id);
  return Number(result.changes) > 0;
}

export function countArticles(): { total: number; published: number; draft: number } {
  const rows = getDb()
    .prepare("SELECT status, COUNT(*) AS c FROM articles GROUP BY status")
    .all() as unknown as { status: ContentStatus; c: number }[];
  const published = Number(rows.find((row) => row.status === "published")?.c ?? 0);
  const draft = Number(rows.find((row) => row.status === "draft")?.c ?? 0);
  return { total: published + draft, published, draft };
}
