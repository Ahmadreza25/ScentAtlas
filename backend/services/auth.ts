import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import type { SessionUser, UserRole } from "@/types/auth";
import {
  createUser,
  findUserByEmail,
  findUserById,
  findUserWithPasswordById,
  normalizeEmail,
  updateUserName,
  updateUserPasswordHash,
  updateUserRole,
} from "../repositories/users";
import { createSession, findUserBySessionToken } from "../repositories/sessions";

/** نسخه Promise شده scrypt با پشتیبانی از گزینه‌های N/r/p */
function scryptAsync(
  password: string,
  salt: Buffer,
  keyLength: number,
  options: { N: number; r: number; p: number },
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyLength, options, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey);
    });
  });
}

/** پارامترهای scrypt — N=2^14 تعادل خوبی بین امنیت و زمان پاسخ روی سرور است */
const SCRYPT_N = 16_384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LENGTH = 64;

export class AuthError extends Error {
  constructor(
    readonly code:
      "EMAIL_TAKEN" | "INVALID_CREDENTIALS" | "INVALID_PASSWORD" | "PASSWORD_UNCHANGED" | "USER_NOT_FOUND",
    message: string,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

/** ایمیل‌های مجاز ادمین از متغیر محیطی ADMIN_EMAILS (با کاما جدا می‌شوند) */
export function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => normalizeEmail(email))
    .filter(Boolean);
}

export function roleForEmail(email: string): UserRole {
  return getAdminEmails().includes(normalizeEmail(email)) ? "admin" : "user";
}

/** هش رمز با scrypt؛ قالب: scrypt$N$r$p$salt$hash (همه base64url) */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = (await scryptAsync(password, salt, KEY_LENGTH, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
  })) as Buffer;

  return [
    "scrypt",
    SCRYPT_N,
    SCRYPT_R,
    SCRYPT_P,
    salt.toString("base64url"),
    hash.toString("base64url"),
  ].join("$");
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;

  const [, n, r, p, saltPart, hashPart] = parts;
  const salt = Buffer.from(saltPart, "base64url");
  const expected = Buffer.from(hashPart, "base64url");

  const actual = (await scryptAsync(password, salt, expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
  })) as Buffer;

  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/** هش ساختگی برای جلوگیری از افشای وجود ایمیل از طریق زمان پاسخ */
const DUMMY_HASH = "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA$" + "f".repeat(86);

export interface AuthResult {
  user: SessionUser;
  token: string;
  expiresAt: number;
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResult> {
  const email = normalizeEmail(input.email);
  if (findUserByEmail(email)) {
    throw new AuthError("EMAIL_TAKEN", "این ایمیل قبلاً ثبت شده است");
  }

  const user = createUser({
    email,
    name: input.name.trim(),
    passwordHash: await hashPassword(input.password),
    role: roleForEmail(email),
  });

  return { user, ...createSession(user.id) };
}

export async function loginUser(input: { email: string; password: string }): Promise<AuthResult> {
  const email = normalizeEmail(input.email);
  const existing = findUserByEmail(email);

  // چه کاربر وجود داشته باشد چه نه، یک بررسی scrypt انجام می‌شود
  const valid = await verifyPassword(input.password, existing?.passwordHash ?? DUMMY_HASH);
  if (!existing || !valid) {
    throw new AuthError("INVALID_CREDENTIALS", "ایمیل یا رمز عبور نادرست است");
  }

  // اگر ایمیل بعداً به ADMIN_EMAILS اضافه شده باشد، نقش ارتقا پیدا می‌کند
  const role = roleForEmail(email);
  if (role === "admin" && existing.role !== "admin") {
    updateUserRole(existing.id, "admin");
  }

  const user = findUserById(existing.id);
  if (!user) throw new AuthError("INVALID_CREDENTIALS", "ایمیل یا رمز عبور نادرست است");

  return { user, ...createSession(user.id) };
}

export function getUserBySessionToken(token: string): SessionUser | undefined {
  return findUserBySessionToken(token);
}

/** ویرایش نام نمایشی و برگرداندن شکل به‌روزشده کاربر */
export function updateProfileName(userId: number, name: string): SessionUser {
  updateUserName(userId, name);
  const user = findUserById(userId);
  if (!user) throw new AuthError("USER_NOT_FOUND", "حساب کاربری پیدا نشد");
  return user;
}

/** تغییر رمز پس از بررسی رمز فعلی؛ رمز جدید باید متفاوت باشد */
export async function changeUserPassword(input: {
  userId: number;
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  const existing = findUserWithPasswordById(input.userId);
  if (!existing) throw new AuthError("USER_NOT_FOUND", "حساب کاربری پیدا نشد");

  const valid = await verifyPassword(input.currentPassword, existing.passwordHash);
  if (!valid) throw new AuthError("INVALID_PASSWORD", "رمز عبور فعلی نادرست است");

  if (await verifyPassword(input.newPassword, existing.passwordHash)) {
    throw new AuthError("PASSWORD_UNCHANGED", "رمز جدید باید با رمز فعلی متفاوت باشد");
  }

  updateUserPasswordHash(input.userId, await hashPassword(input.newPassword));
}
