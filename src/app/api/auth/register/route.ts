import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { apiError, conflict } from "@backend/http/responses";
import { applySessionCookie } from "@backend/http/session";
import { clientKey, checkRateLimit } from "@backend/http/rate-limit";
import { readJson } from "@backend/http/validation";
import { AuthError, registerUser } from "@backend/services/auth";
import { registerSchema } from "@/modules/auth/lib/schema";

/** ثبت‌نام کاربر جدید و ورود خودکار */
export async function POST(request: NextRequest) {
  const limit = checkRateLimit(`register:${clientKey(request)}`, { limit: 10 });
  if (!limit.allowed) {
    return apiError(429, "تعداد تلاش‌ها زیاد است؛ چند دقیقه بعد دوباره امتحان کنید");
  }

  const parsed = await readJson(request, registerSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const { user, token } = await registerUser({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
    });
    return applySessionCookie(NextResponse.json({ user }, { status: 201 }), token, request);
  } catch (error) {
    if (error instanceof AuthError && error.code === "EMAIL_TAKEN") {
      return conflict(error.message);
    }
    console.error("POST /api/auth/register failed", error);
    return apiError(500, "ثبت‌نام انجام نشد؛ دوباره تلاش کنید");
  }
}
