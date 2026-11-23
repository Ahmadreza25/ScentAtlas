import { getDb } from "@/lib/db";
import type { FragranceFamilyId } from "@/modules/notes/types";
import type { Concentration, PerfumeGender, Season } from "@/types/common";
import type { Perfume } from "../types";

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
    p.featured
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
    };
  });
}

export function getAllPerfumes(): Perfume[] {
  const rows = getDb()
    .prepare(`${perfumeSelect} ORDER BY p.sort_order, p.id`)
    .all() as unknown as PerfumeRow[];
  return toPerfumes(rows);
}

export function getPerfumeBySlug(slug: string): Perfume | undefined {
  const row = getDb().prepare(`${perfumeSelect} WHERE p.slug = ?`).get(slug) as unknown as
    PerfumeRow | undefined;
  return row ? toPerfumes([row])[0] : undefined;
}

export function getFeaturedPerfumes(limit = 6): Perfume[] {
  const rows = getDb()
    .prepare(`${perfumeSelect} WHERE p.featured = 1 ORDER BY p.sort_order, p.id LIMIT ?`)
    .all(limit) as unknown as PerfumeRow[];
  return toPerfumes(rows);
}

/** عطرهایی که یک نت (یا بخشی از نام آن) در هر یک از لایه‌های هرم دارند */
export function getPerfumesByNote(noteName: string): Perfume[] {
  const rows = getDb()
    .prepare(
      `${perfumeSelect}
       WHERE EXISTS (
         SELECT 1
         FROM perfume_notes pn
         JOIN notes n ON n.id = pn.note_id
         WHERE pn.perfume_id = p.id AND n.name LIKE '%' || ? || '%'
       )
       ORDER BY p.sort_order, p.id`,
    )
    .all(noteName) as unknown as PerfumeRow[];
  return toPerfumes(rows);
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
    .prepare(`${perfumeSelect} WHERE p.slug IN (${placeholders})`)
    .all(...POPULAR_SLUGS) as unknown as PerfumeRow[];
  const bySlug = new Map(toPerfumes(rows).map((perfume) => [perfume.slug, perfume]));
  return POPULAR_SLUGS.map((slug) => bySlug.get(slug)).filter((perfume): perfume is Perfume =>
    Boolean(perfume),
  );
}

export function getAllPerfumeSlugs(): string[] {
  const rows = getDb().prepare("SELECT slug FROM perfumes ORDER BY id").all() as unknown as {
    slug: string;
  }[];
  return rows.map((row) => row.slug);
}

export function getPerfumesByFamily(familyId: FragranceFamilyId): Perfume[] {
  const rows = getDb()
    .prepare(`${perfumeSelect} WHERE p.family_id = ? ORDER BY p.sort_order, p.id`)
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
       WHERE p.slug != ?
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
    (db.prepare("SELECT COUNT(*) AS count FROM perfumes").get() as { count: number }).count,
  );
  const families = Number(
    (db.prepare("SELECT COUNT(*) AS count FROM families").get() as { count: number }).count,
  );
  const notes = Number(
    (
      db.prepare("SELECT COUNT(DISTINCT note_id) AS count FROM perfume_notes").get() as {
        count: number;
      }
    ).count,
  );
  return { perfumes, families, notes };
}
