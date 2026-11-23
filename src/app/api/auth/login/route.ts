import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { apiError, unauthorized } from "@backend/http/responses";
import { applySessionCookie } from "@backend/http/session";
import { clientKey, checkRateLimit } from "@backend/http/rate-limit";
import { readJson } from "@backend/http/validation";
import { AuthError, loginUser } from "@backend/services/auth";
import { loginSchema } from "@/modules/auth/lib/schema";

/** ورود با ایمیل و رمز عبور؛ نشست در کوکی httpOnly قرار می‌گیرد */
export async function POST(request: NextRequest) {
  const limit = checkRateLimit(`login:${clientKey(request)}`, { limit: 10 });
  if (!limit.allowed) {
    return apiError(429, "تلاش‌های ناموفق زیاد بوده است؛ چند دقیقه بعد دوباره امتحان کنید");
  }

  const parsed = await readJson(request, loginSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const { user, token } = await loginUser(parsed.data);
    return applySessionCookie(NextResponse.json({ user }), token, request);
  } catch (error) {
    if (error instanceof AuthError && error.code === "INVALID_CREDENTIALS") {
      return unauthorized(error.message);
    }
    console.error("POST /api/auth/login failed", error);
    return apiError(500, "ورود انجام نشد؛ دوباره تلاش کنید");
  }
}
