import { createHash, randomBytes } from "node:crypto";
import { getDb } from "../db";
import { findUserById } from "./users";
import type { SessionUser } from "@/types/auth";

/** عمر نشست ورود: هفت روز */
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/** فقط هش توکن در دیتابیس ذخیره می‌شود؛ حتی با دسترسی به فایل دیتابیس، کوکی قابل جعل نیست */
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function createSession(userId: number): { token: string; expiresAt: number } {
  const db = getDb();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = Date.now() + SESSION_TTL_MS;

  db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(Date.now());
  db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(
    hashToken(token),
    userId,
    expiresAt,
  );

  return { token, expiresAt };
}

export function findUserBySessionToken(token: string): SessionUser | undefined {
  const db = getDb();
  const row = db
    .prepare("SELECT user_id, expires_at FROM sessions WHERE token_hash = ?")
    .get(hashToken(token)) as unknown as { user_id: number; expires_at: number } | undefined;

  if (!row) return undefined;

  if (Number(row.expires_at) <= Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
    return undefined;
  }

  return findUserById(Number(row.user_id));
}

export function deleteSession(token: string): void {
  getDb().prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
}

export function deleteUserSessions(userId: number): void {
  getDb().prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
}

/** بستن همه نشست‌های کاربر به‌جز نشست جاری (توکن خام کوکی) */
export function deleteOtherUserSessions(userId: number, currentToken: string): number {
  const result = getDb()
    .prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?")
    .run(userId, hashToken(currentToken));
  return Number(result.changes);
}

export function countUserSessions(userId: number): number {
  return Number(
    (
      getDb()
        .prepare("SELECT COUNT(*) AS c FROM sessions WHERE user_id = ? AND expires_at > ?")
        .get(userId, Date.now()) as { c: number }
    ).c,
  );
}

export function countSessions(): number {
  return Number(
    (
      getDb().prepare("SELECT COUNT(*) AS c FROM sessions WHERE expires_at > ?").get(Date.now()) as {
        c: number;
      }
    ).c,
  );
}
