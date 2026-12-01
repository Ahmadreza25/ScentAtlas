import { getDb } from "../db";
import type { FragranceFamilyId } from "@/modules/notes/types";
import type { Concentration, PerfumeGender, Season } from "@/types/common";
import type { Perfume } from "@/modules/perfumes/types";

interface PerfumeRow {
  id: number;
  slug: string;
  name: string;
  english_name: string;
  brand: string;
  english_brand: string;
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
  seo_title: string | null;
  seo_description: string | null;
  volumes: string;
  occasions: string;
  tags: string;
}

function parseJsonList(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

interface NoteRow {
  perfume_id: number;
  name: string;
  position: "top" | "heart" | "base";
}

interface SeasonRow {
  perfume_id: number;
  season: Season;
}

/** ستون‌های مشترک عطر + نام برند؛ همه کوئری‌ها از همین پایه استفاده می‌کنند */
const perfumeSelect = `
  SELECT
    p.id,
    p.slug,
    p.name,
    p.english_name,
    b.name AS brand,
    b.english_name AS english_brand,
    p.family_id,
    p.gender,
    p.concentration,
    p.release_year,
    p.description,
    p.longevity,
    p.sillage,
    p.perfumer_name,
    p.image_url,
    p.featured,
    p.seo_title,
    p.seo_description,
    p.volumes,
    p.occasions,
    p.tags
  FROM perfumes p
  JOIN brands b ON b.id = p.brand_id
`;

/** تبدیل ردیف‌های دیتابیس به مدل دامنه، همراه با نت‌های هر لایه و فصل‌ها */
function toPerfumes(rows: PerfumeRow[]): Perfume[] {
  if (rows.length === 0) return [];

  const db = getDb();
  const ids = rows.map((row) => row.id);
  const placeholders = ids.map(() => "?").join(", ");

  const noteRows = db
    .prepare(
      `SELECT pn.perfume_id, n.name, pn.position
       FROM perfume_notes pn
       JOIN notes n ON n.id = pn.note_id
       WHERE pn.perfume_id IN (${placeholders})
       ORDER BY pn.perfume_id, pn.position, pn.sort_order`,
    )
    .all(...ids) as unknown as NoteRow[];

  const seasonRows = db
    .prepare(
      `SELECT perfume_id, season
       FROM perfume_seasons
       WHERE perfume_id IN (${placeholders})
       ORDER BY perfume_id, sort_order`,
    )
    .all(...ids) as unknown as SeasonRow[];

  const notesByPerfume = new Map<number, { top: string[]; heart: string[]; base: string[] }>();
  for (const note of noteRows) {
    const bucket = notesByPerfume.get(note.perfume_id) ?? { top: [], heart: [], base: [] };
    bucket[note.position].push(note.name);
    notesByPerfume.set(note.perfume_id, bucket);
  }

  const seasonsByPerfume = new Map<number, Season[]>();
  for (const season of seasonRows) {
    const list = seasonsByPerfume.get(season.perfume_id) ?? [];
    list.push(season.season);
    seasonsByPerfume.set(season.perfume_id, list);
  }

  return rows.map((row) => {
    const notes = notesByPerfume.get(row.id) ?? { top: [], heart: [], base: [] };
    return {
      slug: row.slug,
      name: row.name,
      englishName: row.english_name,
      brand: row.brand,
      englishBrand: row.english_brand,
      familyId: row.family_id as FragranceFamilyId,
      gender: row.gender,
      concentration: row.concentration,
      year: row.release_year,
      description: row.description,
      topNotes: notes.top,
      heartNotes: notes.heart,
      baseNotes: notes.base,
      seasons: seasonsByPerfume.get(row.id) ?? [],
      longevity: row.longevity,
      sillage: row.sillage,
      ...(row.perfumer_name ? { perfumer: row.perfumer_name } : {}),
      ...(row.image_url ? { image: row.image_url } : {}),
      featured: row.featured === 1,
      ...(row.seo_title ? { seoTitle: row.seo_title } : {}),
      ...(row.seo_description ? { seoDescription: row.seo_description } : {}),
      volumes: parseJsonList(row.volumes),
      occasions: parseJsonList(row.occasions),
      tags: parseJsonList(row.tags),
    };
  });
}

export function getAllPerfumes(): Perfume[] {
  const rows = getDb()
    .prepare(`${perfumeSelect} WHERE p.status = 'published' ORDER BY p.sort_order, p.id`)
    .all() as unknown as PerfumeRow[];
  return toPerfumes(rows);
}

/** یک عطر؛ پیش‌نویس‌ها فقط با includeDrafts (پیش‌نمایش پنل) دیده می‌شوند */
export function getPerfumeBySlug(slug: string, options: { includeDrafts?: boolean } = {}): Perfume | undefined {
  const statusFilter = options.includeDrafts ? "" : " AND p.status = 'published'";
  const row = getDb().prepare(`${perfumeSelect} WHERE p.slug = ?${statusFilter}`).get(slug) as unknown as
    PerfumeRow | undefined;
  return row ? toPerfumes([row])[0] : undefined;
}

export function getFeaturedPerfumes(limit = 6): Perfume[] {
  const rows = getDb()
    .prepare(`${perfumeSelect} WHERE p.featured = 1 AND p.status = 'published' ORDER BY p.sort_order, p.id LIMIT ?`)
    .all(limit) as unknown as PerfumeRow[];
  return toPerfumes(rows);
}

/**
 * نرمال‌سازی نام نت برای تطبیق مستقل از املاء: حذف نیم‌فاصله و فاصله،
 * یکسان‌سازی حروف عربی (ي/ی، ك/ک، أإآ/ا) و حروف کوچک لاتین.
 */
export function normalizeNoteName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[\u200c\u200f\u200e]/g, "")
    .replace(/\s+/g, "")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[أإآ]/g, "ا");
}

/** املاهای متفاوتِ رایج نت‌ها که نرمال‌سازی ساده آن‌ها را یکی نمی‌کند — کلید: نام نرمال‌شدهٔ نت کاتالوگ */
const NOTE_SPELLING_ALIASES: Record<string, string[]> = {
  "وتایور": ["وتیور"],
};

/** همهٔ املاهای قابل‌قبول برای یک نام نت (خودِ نام + نام‌های مستعار، همه نرمال‌شده) */
function noteNameVariants(noteName: string): Set<string> {
  const normalized = normalizeNoteName(noteName);
  const aliases = NOTE_SPELLING_ALIASES[normalized] ?? [];
  return new Set([normalized, ...aliases.map(normalizeNoteName)]);
}

/** عطرهایی که این نت در هر یک از لایه‌های هرم دارند — تطبیق مستقل از املاء (نیم‌فاصله، فاصله و املاهای رایج) */
export function getPerfumesByNote(noteName: string): Perfume[] {
  const variants = noteNameVariants(noteName);
  const rows = getDb()
    .prepare(
      `${perfumeSelect}
       WHERE p.status = 'published'
         AND EXISTS (
           SELECT 1 FROM perfume_notes pn WHERE pn.perfume_id = p.id
         )
       ORDER BY p.sort_order, p.id`,
    )
    .all() as unknown as PerfumeRow[];

  return toPerfumes(rows).filter((perfume) =>
    [...perfume.topNotes, ...perfume.heartNotes, ...perfume.baseNotes].some((name) =>
      variants.has(normalizeNoteName(name)),
    ),
  );
}

/** اسلاگ‌های عطرهای محبوب کاتالوگ — برای اسلایدر «محبوب‌ترین‌ها» */
const POPULAR_SLUGS = [
  "dior-sauvage",
  "tom-ford-oud-wood",
  "ysl-black-opium",
  "versace-eros",
  "lancome-la-vie-est-belle",
  "rabanne-one-million",
  "ysl-la-nuit-de-lhomme",
  "creed-aventus-10th-anniversary",
  "versace-crystal-noir",
  "giorgio-armani-acqua-di-gio",
];

export function getPopularPerfumes(): Perfume[] {
  const placeholders = POPULAR_SLUGS.map(() => "?").join(", ");
  const rows = getDb()
    .prepare(`${perfumeSelect} WHERE p.status = 'published' AND p.slug IN (${placeholders})`)
    .all(...POPULAR_SLUGS) as unknown as PerfumeRow[];
  const bySlug = new Map(toPerfumes(rows).map((perfume) => [perfume.slug, perfume]));
  return POPULAR_SLUGS.map((slug) => bySlug.get(slug)).filter((perfume): perfume is Perfume =>
    Boolean(perfume),
  );
}

/** جدیدترین عطرهای کاتالوگ بر اساس سال عرضه — برای اسلایدر «جدیدترین‌ها» */
export function getNewestPerfumes(limit = 10): Perfume[] {
  const rows = getDb()
    .prepare(
      `${perfumeSelect} WHERE p.status = 'published' ORDER BY p.release_year DESC, p.sort_order, p.id LIMIT ?`,
    )
    .all(limit) as unknown as PerfumeRow[];
  return toPerfumes(rows);
}

export function getAllPerfumeSlugs(): string[] {
  const rows = getDb()
    .prepare("SELECT slug FROM perfumes WHERE status = 'published' ORDER BY id")
    .all() as unknown as {
    slug: string;
  }[];
  return rows.map((row) => row.slug);
}

/** عطرهای منتشرشده یک برند — برای صفحه /brands/[slug] */
export function getPerfumesByBrandSlug(slug: string): Perfume[] {
  const rows = getDb()
    .prepare(`${perfumeSelect} WHERE b.slug = ? AND p.status = 'published' ORDER BY p.sort_order, p.id`)
    .all(slug) as unknown as PerfumeRow[];
  return toPerfumes(rows);
}

export function getPerfumesByFamily(familyId: FragranceFamilyId): Perfume[] {
  const rows = getDb()
    .prepare(`${perfumeSelect} WHERE p.family_id = ? AND p.status = 'published' ORDER BY p.sort_order, p.id`)
    .all(familyId) as unknown as PerfumeRow[];
  return toPerfumes(rows);
}

/** عطرهای مشابه: اول هم‌خانواده‌ها، سپس بقیه برای تکمیل تعداد */
export function getRelatedPerfumes(slug: string, limit = 3): Perfume[] {
  const current = getDb().prepare("SELECT family_id FROM perfumes WHERE slug = ?").get(slug) as unknown as
    { family_id: string } | undefined;
  if (!current) return [];

  const rows = getDb()
    .prepare(
      `${perfumeSelect}
       WHERE p.slug != ? AND p.status = 'published'
       ORDER BY CASE WHEN p.family_id = ? THEN 0 ELSE 1 END, p.sort_order, p.id
       LIMIT ?`,
    )
    .all(slug, current.family_id, limit) as unknown as PerfumeRow[];
  return toPerfumes(rows);
}

/** آمار کلی سایت برای صفحه اصلی */
export function getSiteStats(): { perfumes: number; families: number; notes: number } {
  const db = getDb();
  const perfumes = Number(
    (
      db.prepare("SELECT COUNT(*) AS count FROM perfumes WHERE status = 'published'").get() as {
        count: number;
      }
    ).count,
  );
  const families = Number(
    (db.prepare("SELECT COUNT(*) AS count FROM families").get() as { count: number }).count,
  );
  // فقط نت‌هایی که صفحهٔ منتشرشده دارند شمرده می‌شوند، نه هر رشتهٔ نت در کاتالوگ عطرها
  const notes = Number(
    (
      db.prepare("SELECT COUNT(*) AS count FROM notes WHERE slug IS NOT NULL AND slug != ''").get() as {
        count: number;
      }
    ).count,
  );
  return { perfumes, families, notes };
}

export interface PerfumeSearchParams {
  /** جست‌وجو در نام فارسی/انگلیسی، برند و نت‌ها */
  query?: string;
  familyId?: string;
  gender?: PerfumeGender;
  season?: Season;
  sort?: "catalog" | "newest" | "oldest" | "name";
  page?: number;
  pageSize?: number;
}

export interface PerfumeSearchResult {
  items: Perfume[];
  total: number;
  page: number;
  pageSize: number;
}

const perfumeFrom = "FROM perfumes p JOIN brands b ON b.id = p.brand_id";

/** جست‌وجوی صفحه‌بندی‌شده برای API عمومی عطرها */
export function searchPerfumes(params: PerfumeSearchParams = {}): PerfumeSearchResult {
  const db = getDb();
  const conditions: string[] = ["p.status = 'published'"];
  const values: (string | number)[] = [];

  const query = params.query?.trim();
  if (query) {
    const like = `%${query}%`;
    conditions.push(`(
      p.name LIKE ? OR p.english_name LIKE ? OR b.name LIKE ? OR b.english_name LIKE ?
      OR EXISTS (
        SELECT 1 FROM perfume_notes pn
        JOIN notes n ON n.id = pn.note_id
        WHERE pn.perfume_id = p.id AND n.name LIKE ?
      )
    )`);
    values.push(like, like, like, like, like);
  }

  if (params.familyId) {
    conditions.push("p.family_id = ?");
    values.push(params.familyId);
  }

  if (params.gender) {
    conditions.push("p.gender = ?");
    values.push(params.gender);
  }

  if (params.season) {
    conditions.push("EXISTS (SELECT 1 FROM perfume_seasons ps WHERE ps.perfume_id = p.id AND ps.season = ?)");
    values.push(params.season);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const orderBy =
    params.sort === "newest"
      ? "p.release_year DESC, p.sort_order"
      : params.sort === "oldest"
        ? "p.release_year ASC, p.sort_order"
        : params.sort === "name"
          ? "p.name COLLATE NOCASE"
          : "p.sort_order, p.id";

  const pageSize = Math.min(Math.max(params.pageSize ?? 20, 1), 100);
  const page = Math.max(params.page ?? 1, 1);
  const offset = (page - 1) * pageSize;

  const total = Number(
    (
      db.prepare(`SELECT COUNT(*) AS count ${perfumeFrom} ${where}`).get(...values) as {
        count: number;
      }
    ).count,
  );

  const rows = db
    .prepare(`${perfumeSelect} ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`)
    .all(...values, pageSize, offset) as unknown as PerfumeRow[];

  return { items: toPerfumes(rows), total, page, pageSize };
}

/** تغییر وضعیت «شاخص» از پنل مدیریت؛ false یعنی چنین عطری وجود ندارد */
export function setPerfumeFeatured(slug: string, featured: boolean): boolean {
  const result = getDb()
    .prepare("UPDATE perfumes SET featured = ?, updated_at = datetime('now') WHERE slug = ?")
    .run(featured ? 1 : 0, slug);
  return Number(result.changes) > 0;
}
