import { getDb } from "../db";
import type { SessionUser, UserRole } from "@/types/auth";

interface UserRow {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  created_at: string;
}

interface UserWithPasswordRow extends UserRow {
  password_hash: string;
}

export interface UserWithPassword extends SessionUser {
  passwordHash: string;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function toUser(row: UserRow): SessionUser {
  return {
    id: Number(row.id),
    email: row.email,
    name: row.name,
    role: row.role,
    createdAt: row.created_at,
  };
}

const publicColumns = "id, email, name, role, created_at";

function toUserWithPassword(row: UserWithPasswordRow | undefined): UserWithPassword | undefined {
  if (!row) return undefined;
  return { ...toUser(row), passwordHash: row.password_hash };
}

export function findUserByEmail(email: string): UserWithPassword | undefined {
  const row = getDb()
    .prepare(`SELECT ${publicColumns}, password_hash FROM users WHERE email = ?`)
    .get(normalizeEmail(email)) as unknown as UserWithPasswordRow | undefined;
  return toUserWithPassword(row);
}

export function findUserWithPasswordById(id: number): UserWithPassword | undefined {
  const row = getDb()
    .prepare(`SELECT ${publicColumns}, password_hash FROM users WHERE id = ?`)
    .get(id) as unknown as UserWithPasswordRow | undefined;
  return toUserWithPassword(row);
}

export function findUserById(id: number): SessionUser | undefined {
  const row = getDb().prepare(`SELECT ${publicColumns} FROM users WHERE id = ?`).get(id) as unknown as
    UserRow | undefined;
  return row ? toUser(row) : undefined;
}

export function createUser(input: {
  email: string;
  name: string;
  passwordHash: string;
  role?: UserRole;
}): SessionUser {
  const db = getDb();
  const result = db
    .prepare("INSERT INTO users (email, name, password_hash, role) VALUES (?, ?, ?, ?)")
    .run(normalizeEmail(input.email), input.name, input.passwordHash, input.role ?? "user");

  const user = findUserById(Number(result.lastInsertRowid));
  if (!user) throw new Error("کاربر پس از درج در دیتابیس پیدا نشد");
  return user;
}

export function updateUserName(id: number, name: string): void {
  getDb().prepare("UPDATE users SET name = ? WHERE id = ?").run(name.trim(), id);
}

export function updateUserPasswordHash(id: number, passwordHash: string): void {
  getDb().prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(passwordHash, id);
}

export function updateUserRole(id: number, role: UserRole): void {
  getDb().prepare("UPDATE users SET role = ? WHERE id = ?").run(role, id);
}

export function listUsers(limit = 50): SessionUser[] {
  const rows = getDb()
    .prepare(`SELECT ${publicColumns} FROM users ORDER BY id DESC LIMIT ?`)
    .all(limit) as unknown as UserRow[];
  return rows.map(toUser);
}

export function countUsers(): number {
  return Number((getDb().prepare("SELECT COUNT(*) AS c FROM users").get() as { c: number }).c);
}
