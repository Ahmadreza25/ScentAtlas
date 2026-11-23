import { getDb } from "../db";

export interface Feedback {
  id: number;
  name: string;
  rating: number | null;
  comment: string;
  createdAt: string;
}

interface FeedbackRow {
  id: number;
  name: string;
  rating: number | null;
  comment: string;
  created_at: string;
}

function toFeedback(row: FeedbackRow): Feedback {
  return {
    id: Number(row.id),
    name: row.name,
    rating: row.rating === null ? null : Number(row.rating),
    comment: row.comment,
    createdAt: row.created_at,
  };
}

export function createFeedback(input: { name: string; rating?: number; comment: string }): Feedback {
  const db = getDb();
  const result = db
    .prepare("INSERT INTO feedback_messages (name, rating, comment) VALUES (?, ?, ?)")
    .run(input.name.trim(), input.rating ?? null, input.comment.trim());

  const row = db
    .prepare("SELECT id, name, rating, comment, created_at FROM feedback_messages WHERE id = ?")
    .get(Number(result.lastInsertRowid)) as unknown as FeedbackRow;
  return toFeedback(row);
}

export function listRecentFeedback(limit = 10): Feedback[] {
  const rows = getDb()
    .prepare("SELECT id, name, rating, comment, created_at FROM feedback_messages ORDER BY id DESC LIMIT ?")
    .all(limit) as unknown as FeedbackRow[];
  return rows.map(toFeedback);
}

export function countFeedback(): number {
  return Number((getDb().prepare("SELECT COUNT(*) AS c FROM feedback_messages").get() as { c: number }).c);
}
