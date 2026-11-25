import { getDb } from "../db";
import type { Concentration, PerfumeGender, Season } from "@/types/common";

export type ContentStatus = "draft" | "published";

export interface PerfumeFormValues {
  slug: string;
  name: string;
  englishName: string;
  brand: string;
  englishBrand: string;
  familyId: string;
  gender: PerfumeGender;
  concentration: Concentration;
  year: number;
  description: string;
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  seasons: Season[];
  longevity: number;
  sillage: number;
  perfumer?: string | null;
  image?: string | null;
  volumes: string[];
  occasions: string[];
  tags: string[];
  seoTitle?: string | null;
  seoDescription?: string | null;
  status: ContentStatus;
  featured?: boolean;
}

export interface AdminPerfumeListItem {
  slug: string;
  name: string;
  englishName: string;
  brand: string;
  status: ContentStatus;
  featured: boolean;
  hasImage: boolean;
  hasSeo: boolean;
  year: number;
  updatedAt: string;
}

function parseList(value: unknown): string[] {
  if (typeof value !== "string" || value.length === 0) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function uniqueList(list: string[]): string[] {
  return [...new Set(list.map((item) => item.trim()).filter(Boolean))];
}

/** اسلاگ لاتین برای برند/عطر؛ در نبود حروف لاتین از زمان استفاده می‌شود */
export function toSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function resolveSlug(input: PerfumeFormValues): string {
  const explicit = toSlug(input.slug);
  if (explicit) return explicit;
  const generated = toSlug(`${input.englishBrand} ${input.englishName}`) || toSlug(`${input.brand} ${input.name}`);
  return generated || `perfume-${Date.now()}`;
}

interface PerfumeAdminRow {
  id: number;
  slug: string;
  name: string;
  english_name: string;
  brand: string;
  english_brand: string;
  brand_id: number;
  family_id: string;
  gender: PerfumeGender;
  concentration: Concentration;
  release_year: number;
  description: string;
  longevity: number;
  sillage: number;
  perfumer_name: string | null;
  image_url: string | null;
  featured: number;
  status: ContentStatus;
  seo_title: string | null;
  seo_description: string | null;
  volumes: string;
  occasions: string;
  tags: string;
  updated_at: string;
}

const adminSelect = `
  SELECT
    p.id, p.slug, p.name, p.english_name,
    b.name AS brand, b.english_name AS english_brand, p.brand_id,
    p.family_id, p.gender, p.concentration, p.release_year, p.description,
    p.longevity, p.sillage, p.perfumer_name, p.image_url, p.featured,
    p.status, p.seo_title, p.seo_description, p.volumes, p.occasions, p.tags, p.updated_at
  FROM perfumes p
  JOIN brands b ON b.id = p.brand_id
`;

/** فهرست عطرها برای جدول مدیریت؛ شامل پیش‌نویس‌ها */
export function listAdminPerfumes(): AdminPerfumeListItem[] {
  const rows = getDb()
    .prepare(`${adminSelect} ORDER BY p.sort_order, p.id`)
    .all() as unknown as PerfumeAdminRow[];

  return rows.map((row) => ({
    slug: row.slug,
    name: row.name,
    englishName: row.english_name,
    brand: row.brand,
    status: row.status,
    featured: row.featured === 1,
    hasImage: Boolean(row.image_url),
    hasSeo: Boolean(row.seo_title && row.seo_description),
    year: row.release_year,
    updatedAt: row.updated_at,
  }));
}

/** یک عطر کامل برای فرم ویرایش پنل */
export function getAdminPerfume(slug: string): PerfumeFormValues | undefined {
  const db = getDb();
  const row = db.prepare(`${adminSelect} WHERE p.slug = ?`).get(slug) as unknown as
    | PerfumeAdminRow
    | undefined;
  if (!row) return undefined;

  const notes = db
    .prepare(
      `SELECT n.name, pn.position
       FROM perfume_notes pn
       JOIN notes n ON n.id = pn.note_id
       WHERE pn.perfume_id = ?
       ORDER BY pn.position, pn.sort_order`,
    )
    .all(row.id) as unknown as { name: string; position: string }[];

  const seasons = db
    .prepare("SELECT season FROM perfume_seasons WHERE perfume_id = ? ORDER BY sort_order")
    .all(row.id) as unknown as { season: Season }[];

  return {
    slug: row.slug,
    name: row.name,
    englishName: row.english_name,
    brand: row.brand,
    englishBrand: row.english_brand,
    familyId: row.family_id,
    gender: row.gender,
    concentration: row.concentration,
    year: Number(row.release_year),
    description: row.description,
    topNotes: notes.filter((note) => note.position === "top").map((note) => note.name),
    heartNotes: notes.filter((note) => note.position === "heart").map((note) => note.name),
    baseNotes: notes.filter((note) => note.position === "base").map((note) => note.name),
    seasons: seasons.map((item) => item.season),
    longevity: Number(row.longevity),
    sillage: Number(row.sillage),
    perfumer: row.perfumer_name,
    image: row.image_url,
    volumes: parseList(row.volumes),
    occasions: parseList(row.occasions),
    tags: parseList(row.tags),
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    status: row.status,
    featured: row.featured === 1,
  };
}

function ensureBrand(brand: string, englishBrand: string): number {
  const db = getDb();
  const slug = toSlug(englishBrand) || toSlug(brand) || `brand-${Date.now()}`;
  const existing = db.prepare("SELECT id FROM brands WHERE slug = ?").get(slug) as
    | { id: number }
    | undefined;

  if (existing) {
    db.prepare("UPDATE brands SET name = ?, english_name = ? WHERE id = ?").run(brand, englishBrand, existing.id);
    return Number(existing.id);
  }

  const result = db
    .prepare("INSERT INTO brands (slug, name, english_name) VALUES (?, ?, ?)")
    .run(slug, brand, englishBrand);
  return Number(result.lastInsertRowid);
}

function ensureNote(name: string): number {
  const db = getDb();
  const existing = db.prepare("SELECT id FROM notes WHERE name = ?").get(name) as { id: number } | undefined;
  if (existing) return Number(existing.id);
  const result = db.prepare("INSERT INTO notes (name) VALUES (?)").run(name);
  return Number(result.lastInsertRowid);
}

/** هرم نت و فصل‌ها را از نو می‌نویسد تا با فرم همگام بمانند */
function syncRelations(perfumeId: number, input: PerfumeFormValues) {
  const db = getDb();

  db.prepare("DELETE FROM perfume_notes WHERE perfume_id = ?").run(perfumeId);
  const insertNote = db.prepare(
    "INSERT OR IGNORE INTO perfume_notes (perfume_id, note_id, position, sort_order) VALUES (?, ?, ?, ?)",
  );
  const layers = [
    { position: "top", names: uniqueList(input.topNotes) },
    { position: "heart", names: uniqueList(input.heartNotes) },
    { position: "base", names: uniqueList(input.baseNotes) },
  ] as const;

  for (const layer of layers) {
    layer.names.forEach((name, order) => {
      insertNote.run(perfumeId, ensureNote(name), layer.position, order);
    });
  }

  db.prepare("DELETE FROM perfume_seasons WHERE perfume_id = ?").run(perfumeId);
  const insertSeason = db.prepare(
    "INSERT OR IGNORE INTO perfume_seasons (perfume_id, season, sort_order) VALUES (?, ?, ?)",
  );
  [...new Set(input.seasons)].forEach((season, order) => insertSeason.run(perfumeId, season, order));
}

function runInTransaction<T>(work: () => T): T {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

/** ساخت عطر جدید از پنل مدیریت (پیش‌نویس یا منتشرشده) */
export function createPerfume(input: PerfumeFormValues): PerfumeFormValues {
  const db = getDb();
  const slug = resolveSlug(input);

  if (db.prepare("SELECT 1 FROM perfumes WHERE slug = ?").get(slug)) {
    throw new Error("SLUG_TAKEN");
  }

  runInTransaction(() => {
    const brandId = ensureBrand(input.brand, input.englishBrand);
    const sortRow = db.prepare("SELECT COALESCE(MAX(sort_order), 0) + 1 AS next FROM perfumes").get() as {
      next: number;
    };

    const result = db
      .prepare(
        `INSERT INTO perfumes (
          slug, name, english_name, brand_id, family_id, gender, concentration, release_year,
          description, longevity, sillage, perfumer_name, image_url, featured, sort_order,
          status, seo_title, seo_description, volumes, occasions, tags, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
      )
      .run(
        slug,
        input.name,
        input.englishName,
        brandId,
        input.familyId,
        input.gender,
        input.concentration,
        input.year,
        input.description,
        input.longevity,
        input.sillage,
        input.perfumer?.trim() || null,
        input.image?.trim() || null,
        input.featured ? 1 : 0,
        Number(sortRow.next),
        input.status,
        input.seoTitle?.trim() || null,
        input.seoDescription?.trim() || null,
        JSON.stringify(uniqueList(input.volumes)),
        JSON.stringify(uniqueList(input.occasions)),
        JSON.stringify(uniqueList(input.tags)),
      );

    syncRelations(Number(result.lastInsertRowid), input);
  });

  const created = getAdminPerfume(slug);
  if (!created) throw new Error("PERFUME_NOT_FOUND");
  return created;
}

/** ویرایش کامل یک عطر؛ اسلاگ شناسه است و تغییر نمی‌کند */
export function updatePerfume(slug: string, input: PerfumeFormValues): PerfumeFormValues | undefined {
  const db = getDb();
  const existing = db.prepare("SELECT id FROM perfumes WHERE slug = ?").get(slug) as
    | { id: number }
    | undefined;
  if (!existing) return undefined;

  runInTransaction(() => {
    const brandId = ensureBrand(input.brand, input.englishBrand);
    db.prepare(
      `UPDATE perfumes SET
        name = ?, english_name = ?, brand_id = ?, family_id = ?, gender = ?, concentration = ?,
        release_year = ?, description = ?, longevity = ?, sillage = ?, perfumer_name = ?,
        image_url = ?, featured = ?, status = ?, seo_title = ?, seo_description = ?,
        volumes = ?, occasions = ?, tags = ?, updated_at = datetime('now')
       WHERE slug = ?`,
    ).run(
      input.name,
      input.englishName,
      brandId,
      input.familyId,
      input.gender,
      input.concentration,
      input.year,
      input.description,
      input.longevity,
      input.sillage,
      input.perfumer?.trim() || null,
      input.image?.trim() || null,
      input.featured ? 1 : 0,
      input.status,
      input.seoTitle?.trim() || null,
      input.seoDescription?.trim() || null,
      JSON.stringify(uniqueList(input.volumes)),
      JSON.stringify(uniqueList(input.occasions)),
      JSON.stringify(uniqueList(input.tags)),
      slug,
    );

    syncRelations(existing.id, input);
  });

  return getAdminPerfume(slug);
}

/** پیش‌نویس یا انتشار — مرحله پایانی چرخه محتوا */
export function setPerfumeStatus(slug: string, status: ContentStatus): boolean {
  const result = getDb()
    .prepare("UPDATE perfumes SET status = ?, updated_at = datetime('now') WHERE slug = ?")
    .run(status, slug);
  return Number(result.changes) > 0;
}

export function deletePerfume(slug: string): boolean {
  const result = getDb().prepare("DELETE FROM perfumes WHERE slug = ?").run(slug);
  return Number(result.changes) > 0;
}

/** شمارش عطرها بر اساس وضعیت برای کارت‌های داشبورد */
export function countPerfumesByStatus(): { published: number; draft: number } {
  const rows = getDb()
    .prepare("SELECT status, COUNT(*) AS c FROM perfumes GROUP BY status")
    .all() as unknown as { status: ContentStatus; c: number }[];

  const published = rows.find((row) => row.status === "published")?.c ?? 0;
  const draft = rows.find((row) => row.status === "draft")?.c ?? 0;
  return { published: Number(published), draft: Number(draft) };
}
