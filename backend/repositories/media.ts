import { getDb } from "../db";

export interface MediaAsset {
  id: number;
  name: string;
  url: string;
  mimeType: string;
  size: number;
  createdAt: string;
}

interface MediaRow {
  id: number;
  name: string;
  url: string;
  mime_type: string;
  size: number;
  created_at: string;
}

function toAsset(row: MediaRow): MediaAsset {
  return {
    id: Number(row.id),
    name: row.name,
    url: row.url,
    mimeType: row.mime_type,
    size: Number(row.size),
    createdAt: row.created_at,
  };
}

export function listMedia(limit = 60): MediaAsset[] {
  const rows = getDb()
    .prepare(
      "SELECT id, name, url, mime_type, size, created_at FROM media_assets ORDER BY id DESC LIMIT ?",
    )
    .all(limit) as unknown as MediaRow[];
  return rows.map(toAsset);
}

export function createMediaAsset(input: {
  name: string;
  url: string;
  mimeType: string;
  size: number;
}): MediaAsset {
  const db = getDb();
  const result = db
    .prepare("INSERT INTO media_assets (name, url, mime_type, size) VALUES (?, ?, ?, ?)")
    .run(input.name, input.url, input.mimeType, input.size);

  const row = db
    .prepare("SELECT id, name, url, mime_type, size, created_at FROM media_assets WHERE id = ?")
    .get(Number(result.lastInsertRowid)) as unknown as MediaRow;
  return toAsset(row);
}

export function deleteMediaAsset(id: number): MediaAsset | undefined {
  const db = getDb();
  const row = db
    .prepare("SELECT id, name, url, mime_type, size, created_at FROM media_assets WHERE id = ?")
    .get(id) as unknown as MediaRow | undefined;
  if (!row) return undefined;
  db.prepare("DELETE FROM media_assets WHERE id = ?").run(id);
  return toAsset(row);
}

export function countMedia(): number {
  return Number((getDb().prepare("SELECT COUNT(*) AS c FROM media_assets").get() as { c: number }).c);
}
