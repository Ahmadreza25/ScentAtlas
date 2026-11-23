import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { SessionUser } from "@/types/auth";
import { findUserBySessionToken, SESSION_TTL_MS } from "../repositories/sessions";

export const SESSION_COOKIE = "sa_session";

/** خواندن کاربر جاری در Server Component یا Route Handler */
export async function getSessionUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return findUserBySessionToken(token) ?? null;
}

/** خواندن توکن خام نشست (فقط برای خروج از حساب) */
export async function getSessionToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

/** کوکی فقط روی HTTPS با پرچم Secure ارسال می‌شود؛ پشت پروکسی با x-forwarded-proto تشخیص داده می‌شود */
function isHttps(request: Request): boolean {
  const forwarded = request.headers.get("x-forwarded-proto");
  if (forwarded) return forwarded.split(",")[0]?.trim() === "https";
  return new URL(request.url).protocol === "https:";
}

/** نشست را روی پاسخ موفق قرار می‌دهد */
export function applySessionCookie(response: NextResponse, token: string, request: Request): NextResponse {
  response.cookies.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps(request),
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
  return response;
}

/** حذف کوکی نشست (خروج از حساب) */
export function clearSessionCookie(response: NextResponse): NextResponse {
  response.cookies.set({
    name: SESSION_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
