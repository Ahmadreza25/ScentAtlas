import { requireUser } from "@backend/http/guards";
import { forbidden, ok, unauthorized } from "@backend/http/responses";
import { getSessionToken } from "@backend/http/session";
import { isSameOrigin } from "@backend/http/validation";
import { countUserSessions, deleteOtherUserSessions } from "@backend/repositories/sessions";

/** بستن همه نشست‌های کاربر به‌جز نشست جاری */
export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) return forbidden("درخواست معتبر نیست");

  const guard = await requireUser();
  if (!guard.ok) return guard.response;

  const token = await getSessionToken();
  if (!token) return unauthorized();

  const revoked = deleteOtherUserSessions(guard.user.id, token);

  return ok({
    message: revoked > 0 ? "نشست‌های دیگر بسته شدند" : "نشست دیگری برای بستن وجود نداشت",
    revoked,
    activeSessions: countUserSessions(guard.user.id),
  });
}
