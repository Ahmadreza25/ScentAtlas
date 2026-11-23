import { getDb } from "../db";
import type { FragranceFamilyId } from "@/modules/notes/types";
import type { Note, NotePosition } from "@/modules/notes/data/notes";

interface NoteRow {
  id: number;
  name: string;
  slug: string | null;
  english_name: string | null;
  description: string | null;
  position: NotePosition | null;
  intensity: number | null;
  image_url: string | null;
}

interface NoteFamilyRow {
  note_id: number;
  family_id: string;
}

/** نت‌های دارای صفحه مستقل (نت‌های کاتالوگ بدون صفحه در این لیست نمی‌آیند) */
export function getNotes(): Note[] {
  const rows = getDb()
    .prepare(
      `SELECT id, name, slug, english_name, description, position, intensity, image_url
       FROM notes
       WHERE slug IS NOT NULL
       ORDER BY id`,
    )
    .all() as unknown as NoteRow[];
  return toNotes(rows);
}

export function getNoteBySlug(slug: string): Note | undefined {
  const row = getDb()
    .prepare(
      `SELECT id, name, slug, english_name, description, position, intensity, image_url
       FROM notes
       WHERE slug = ?`,
    )
    .get(slug) as unknown as NoteRow | undefined;
  return row ? toNotes([row])[0] : undefined;
}

function toNotes(rows: NoteRow[]): Note[] {
  if (rows.length === 0) return [];

  const ids = rows.map((row) => row.id);
  const placeholders = ids.map(() => "?").join(", ");
  const familyRows = getDb()
    .prepare(
      `SELECT note_id, family_id
       FROM note_families
       WHERE note_id IN (${placeholders})
       ORDER BY family_id`,
    )
    .all(...ids) as unknown as NoteFamilyRow[];

  const familiesByNote = new Map<number, FragranceFamilyId[]>();
  for (const row of familyRows) {
    const list = familiesByNote.get(row.note_id) ?? [];
    list.push(row.family_id as FragranceFamilyId);
    familiesByNote.set(row.note_id, list);
  }

  return rows
    .filter((row): row is NoteRow & { slug: string } => Boolean(row.slug))
    .map((row) => ({
      slug: row.slug,
      name: row.name,
      englishName: row.english_name ?? "",
      description: row.description ?? "",
      position: row.position ?? "multi",
      intensity: row.intensity ?? 0,
      families: familiesByNote.get(row.id) ?? [],
      ...(row.image_url ? { image: row.image_url } : {}),
    }));
}
