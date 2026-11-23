import { getDb } from "../db";
import type { FragranceFamily, FragranceFamilyId } from "@/modules/notes/types";
import type { Season } from "@/types/common";

interface FamilyRow {
  id: string;
  name: string;
  english_name: string;
  description: string;
  intensity: number;
  common_notes: string;
  best_seasons: string;
}

function toFamily(row: FamilyRow): FragranceFamily {
  return {
    id: row.id as FragranceFamilyId,
    name: row.name,
    englishName: row.english_name,
    description: row.description,
    intensity: row.intensity,
    commonNotes: JSON.parse(row.common_notes) as string[],
    bestSeasons: JSON.parse(row.best_seasons) as Season[],
  };
}

export function getFamilies(): FragranceFamily[] {
  const rows = getDb()
    .prepare(
      `SELECT id, name, english_name, description, intensity, common_notes, best_seasons
       FROM families
       ORDER BY rowid`,
    )
    .all() as unknown as FamilyRow[];
  return rows.map(toFamily);
}

export function getFamilyById(id: FragranceFamilyId): FragranceFamily | undefined {
  const row = getDb()
    .prepare(
      `SELECT id, name, english_name, description, intensity, common_notes, best_seasons
       FROM families
       WHERE id = ?`,
    )
    .get(id) as unknown as FamilyRow | undefined;
  return row ? toFamily(row) : undefined;
}
