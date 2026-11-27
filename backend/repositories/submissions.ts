import { getDb } from "../db";
import type { Concentration, PerfumeGender } from "@/types/common";

export type SubmissionStatus = "pending" | "approved" | "rejected";

export interface Submission {
  id: number;
  name: string;
  brand: string;
  familyId: string;
  gender: PerfumeGender;
  concentration: Concentration;
  releaseYear: number | null;
  description: string;
  experience: string;
  authorName: string | null;
  photoUrl: string | null;
  status: SubmissionStatus;
  createdAt: string;
}

interface SubmissionRow {
  id: number;
  name: string;
  brand: string;
  family_id: string;
  gender: PerfumeGender;
  concentration: Concentration;
  release_year: number | null;
  description: string;
  experience: string;
  author_name: string | null;
  photo_url: string | null;
  status: SubmissionStatus;
  created_at: string;
}

export interface SubmissionInput {
  name: string;
  brand: string;
  familyId: string;
  gender: PerfumeGender;
  concentration: Concentration;
  releaseYear: number | null;
  description: string;
  experience: string;
  authorName: string | null;
  photoUrl: string | null;
}

function toSubmission(row: SubmissionRow): Submission {
  return {
    id: Number(row.id),
    name: row.name,
    brand: row.brand,
    familyId: row.family_id,
    gender: row.gender,
    concentration: row.concentration,
    releaseYear: row.release_year === null ? null : Number(row.release_year),
    description: row.description,
    experience: row.experience,
    authorName: row.author_name,
    photoUrl: row.photo_url,
    status: row.status,
    createdAt: row.created_at,
  };
}

const submissionSelect = `
  SELECT id, name, brand, family_id, gender, concentration, release_year,
         description, experience, author_name, photo_url, status, created_at
  FROM perfume_submissions
`;

export function createSubmission(input: SubmissionInput): Submission {
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO perfume_submissions
        (name, brand, family_id, gender, concentration, release_year, description, experience, author_name, photo_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.name.trim(),
      input.brand.trim(),
      input.familyId,
      input.gender,
      input.concentration,
      input.releaseYear,
      input.description.trim(),
      input.experience.trim(),
      input.authorName?.trim() || null,
      input.photoUrl,
    );

  const row = db
    .prepare(`${submissionSelect} WHERE id = ?`)
    .get(Number(result.lastInsertRowid)) as unknown as SubmissionRow;
  return toSubmission(row);
}

export function listRecentSubmissions(limit = 20): Submission[] {
  const rows = getDb()
    .prepare(`${submissionSelect} ORDER BY created_at DESC, id DESC LIMIT ?`)
    .all(limit) as unknown as SubmissionRow[];
  return rows.map(toSubmission);
}

export function updateSubmissionStatus(id: number, status: SubmissionStatus): Submission | undefined {
  const db = getDb();
  db.prepare("UPDATE perfume_submissions SET status = ? WHERE id = ?").run(status, id);
  const row = db.prepare(`${submissionSelect} WHERE id = ?`).get(id) as unknown as SubmissionRow | undefined;
  return row ? toSubmission(row) : undefined;
}

export function countSubmissions(status?: SubmissionStatus): number {
  const db = getDb();
  const row = status
    ? (db.prepare("SELECT COUNT(*) AS c FROM perfume_submissions WHERE status = ?").get(status) as {
        c: number;
      })
    : (db.prepare("SELECT COUNT(*) AS c FROM perfume_submissions").get() as { c: number });
  return Number(row.c);
}

/** معرفی‌های ثبت‌شده توسط یک کاربر (برای صفحه حساب کاربری) */
export function listSubmissionsByAuthor(authorName: string, limit = 50): Submission[] {
  const rows = getDb()
    .prepare(
      `SELECT id, name, brand, family_id, gender, concentration, release_year, description, experience, author_name, photo_url, status, created_at
       FROM perfume_submissions WHERE author_name = ? ORDER BY created_at DESC LIMIT ?`,
    )
    .all(authorName, limit) as unknown as SubmissionRow[];
  return rows.map(toSubmission);
}
