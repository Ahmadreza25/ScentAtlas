import { NextResponse } from "next/server";
import { clearSessionCookie, getSessionToken } from "@backend/http/session";
import { deleteSession } from "@backend/repositories/sessions";

/** خروج از حساب: نشست در دیتابیس باطل و کوکی پاک می‌شود */
export async function POST() {
  const token = await getSessionToken();
  if (token) deleteSession(token);
  return clearSessionCookie(NextResponse.json({ ok: true }));
}
