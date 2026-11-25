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

export function findUserByEmail(email: string): UserWithPassword | undefined {
  const row = getDb()
    .prepare(`SELECT ${publicColumns}, password_hash FROM users WHERE email = ?`)
    .get(normalizeEmail(email)) as unknown as UserWithPasswordRow | undefined;
  if (!row) return undefined;
  return { ...toUser(row), passwordHash: row.password_hash };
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

export function updateUserRole(id: number, role: UserRole): void {
  getDb().prepare("UPDATE users SET role = ? WHERE id = ?").run(role, id);
}

/** تغییر نقش از پنل مدیریت؛ false یعنی چنین کاربری وجود ندارد */
export function setUserRole(id: number, role: UserRole): boolean {
  const result = getDb().prepare("UPDATE users SET role = ? WHERE id = ?").run(role, id);
  return Number(result.changes) > 0;
}

export function countAdmins(): number {
  return Number(
    (getDb().prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'admin'").get() as { c: number }).c,
  );
}

export function listUsers(limit = 50): SessionUser[] {
  const rows = getDb()
    .prepare(`SELECT ${publicColumns} FROM users ORDER BY id DESC LIMIT ?`)
    .all(limit) as unknown as UserRow[];
  return rows.map(toUser);
}

export function getUserById(id: number): SessionUser | undefined {
  return findUserById(id);
}

export function countUsers(): number {
  return Number((getDb().prepare("SELECT COUNT(*) AS c FROM users").get() as { c: number }).c);
}

/** به‌روزرسانی نام نمایشی کاربر (ویرایش پروفایل) */
export function updateUserProfile(id: number, name: string): SessionUser | undefined {
  getDb().prepare("UPDATE users SET name = ? WHERE id = ?").run(name, id);
  return findUserById(id);
}
