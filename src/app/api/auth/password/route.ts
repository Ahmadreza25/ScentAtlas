import type { NextRequest } from "next/server";
import { requireUser } from "@backend/http/guards";
import { clientKey, checkRateLimit } from "@backend/http/rate-limit";
import { apiError, forbidden, ok } from "@backend/http/responses";
import { getSessionToken } from "@backend/http/session";
import { isSameOrigin, readJson } from "@backend/http/validation";
import { deleteOtherUserSessions } from "@backend/repositories/sessions";
import { AuthError, changeUserPassword } from "@backend/services/auth";
import { passwordChangeSchema } from "@/modules/auth/lib/schema";

/** تغییر رمز عبور با بررسی رمز فعلی؛ بقیه نشست‌ها بسته می‌شوند */
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return forbidden("درخواست معتبر نیست");

  const limit = checkRateLimit(`password:${clientKey(request)}`, { limit: 5 });
  if (!limit.allowed) {
    return apiError(429, "تعداد تلاش‌ها زیاد است؛ چند دقیقه بعد دوباره امتحان کنید");
  }

  const guard = await requireUser();
  if (!guard.ok) return guard.response;

  const parsed = await readJson(request, passwordChangeSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await changeUserPassword({
      userId: guard.user.id,
      currentPassword: parsed.data.currentPassword,
      newPassword: parsed.data.newPassword,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      const message = error.message;
      const field =
        error.code === "INVALID_PASSWORD"
          ? "currentPassword"
          : error.code === "PASSWORD_UNCHANGED"
            ? "newPassword"
            : "form";
      return apiError(422, message, { [field]: message });
    }
    console.error("POST /api/auth/password failed", error);
    return apiError(500, "تغییر رمز عبور انجام نشد؛ دوباره تلاش کنید");
  }

  const token = await getSessionToken();
  const revoked = token ? deleteOtherUserSessions(guard.user.id, token) : 0;

  return ok({ message: "رمز عبور تغییر کرد و نشست‌های دیگر بسته شدند", revoked });
}
