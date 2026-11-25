import { getDb } from "../db";

export interface BrandRow {
  id: number;
  slug: string;
  name: string;
  englishName: string;
  perfumes: number;
}

export function listBrandsWithCounts(): BrandRow[] {
  const rows = getDb()
    .prepare(
      `SELECT b.id, b.slug, b.name, b.english_name, COUNT(p.id) AS perfumes
       FROM brands b
       LEFT JOIN perfumes p ON p.brand_id = b.id
       GROUP BY b.id
       ORDER BY perfumes DESC, b.name`,
    )
    .all() as unknown as { id: number; slug: string; name: string; english_name: string; perfumes: number }[];

  return rows.map((row) => ({
    id: Number(row.id),
    slug: row.slug,
    name: row.name,
    englishName: row.english_name,
    perfumes: Number(row.perfumes),
  }));
}

/** برندهای دارای عطر منتشرشده — برای صفحه عمومی /brands و سایت‌مپ */
export function listPublicBrands(): BrandRow[] {
  const rows = getDb()
    .prepare(
      `SELECT b.id, b.slug, b.name, b.english_name, COUNT(p.id) AS perfumes
       FROM brands b
       JOIN perfumes p ON p.brand_id = b.id AND p.status = 'published'
       GROUP BY b.id
       ORDER BY perfumes DESC, b.name`,
    )
    .all() as unknown as { id: number; slug: string; name: string; english_name: string; perfumes: number }[];

  return rows.map((row) => ({
    id: Number(row.id),
    slug: row.slug,
    name: row.name,
    englishName: row.english_name,
    perfumes: Number(row.perfumes),
  }));
}

export function getBrandBySlug(slug: string): BrandRow | undefined {
  const row = getDb()
    .prepare(
      `SELECT b.id, b.slug, b.name, b.english_name, COUNT(p.id) AS perfumes
       FROM brands b
       LEFT JOIN perfumes p ON p.brand_id = b.id AND p.status = 'published'
       WHERE b.slug = ?
       GROUP BY b.id`,
    )
    .get(slug) as unknown as
    | { id: number; slug: string; name: string; english_name: string; perfumes: number }
    | undefined;

  if (!row) return undefined;
  return {
    id: Number(row.id),
    slug: row.slug,
    name: row.name,
    englishName: row.english_name,
    perfumes: Number(row.perfumes),
  };
}

/** ساخت برند جدید از پنل مدیریت؛ اسلاگ یکتا است و در نشانی صفحه برند می‌آید */
export function createBrand(input: { slug: string; name: string; englishName: string }): BrandRow | "taken" {
  const db = getDb();
  const taken = db.prepare("SELECT id FROM brands WHERE slug = ?").get(input.slug.trim());
  if (taken) return "taken";

  const result = db
    .prepare("INSERT INTO brands (slug, name, english_name) VALUES (?, ?, ?)")
    .run(input.slug.trim(), input.name.trim(), input.englishName.trim());

  return {
    id: Number(result.lastInsertRowid),
    slug: input.slug.trim(),
    name: input.name.trim(),
    englishName: input.englishName.trim(),
    perfumes: 0,
  };
}

export function renameBrand(id: number, name: string, englishName: string): boolean {
  const result = getDb()
    .prepare("UPDATE brands SET name = ?, english_name = ? WHERE id = ?")
    .run(name.trim(), englishName.trim(), id);
  return Number(result.changes) > 0;
}

/** برند بدون عطر قابل حذف است؛ برند دارای عطر باید اول خالی شود */
export function deleteBrand(id: number): "deleted" | "in-use" | "missing" {
  const db = getDb();
  const branded = db.prepare("SELECT COUNT(*) AS c FROM perfumes WHERE brand_id = ?").get(id) as {
    c: number;
  };
  if (Number(branded.c) > 0) return "in-use";
  const result = db.prepare("DELETE FROM brands WHERE id = ?").run(id);
  return Number(result.changes) > 0 ? "deleted" : "missing";
}

export interface TagCount {
  tag: string;
  perfumes: number;
}

/** تگ‌ها داخل ستون JSON عطرها ذخیره می‌شوند؛ اینجا تجمیع می‌شوند */
export function listTags(): TagCount[] {
  const rows = getDb().prepare("SELECT tags FROM perfumes").all() as unknown as { tags: string }[];
  const counts = new Map<string, number>();

  for (const row of rows) {
    let tags: unknown;
    try {
      tags = JSON.parse(row.tags);
    } catch {
      continue;
    }
    if (!Array.isArray(tags)) continue;
    for (const tag of tags) {
      if (typeof tag !== "string" || !tag.trim()) continue;
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([tag, perfumes]) => ({ tag, perfumes }))
    .sort((a, b) => b.perfumes - a.perfumes || a.tag.localeCompare(b.tag, "fa"));
}

export function countBrands(): number {
  return Number((getDb().prepare("SELECT COUNT(*) AS c FROM brands").get() as { c: number }).c);
}
