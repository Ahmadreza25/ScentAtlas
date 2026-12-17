import type { NextRequest } from "next/server";
import { apiError, created, ok } from "@backend/http/responses";
import { requireUser } from "@backend/http/guards";
import { clientKey, checkRateLimit } from "@backend/http/rate-limit";
import { readJson } from "@backend/http/validation";
import { subscribeToNewsletter } from "@backend/repositories/newsletter";
import { newsletterSchema } from "@/modules/newsletter/lib/schema";

/** عضویت در خبرنامه — فقط کاربران واردشده؛ ثبت تکراری خطا نیست */
export async function POST(request: NextRequest) {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;

  const limit = checkRateLimit(`newsletter:${clientKey(request)}`, {
    limit: 10,
    windowMs: 60 * 60 * 1000,
  });
  if (!limit.allowed) return apiError(429, "تعداد تلاش‌ها زیاد است؛ کمی بعد دوباره امتحان کنید");

  const parsed = await readJson(request, newsletterSchema);
  if (!parsed.ok) return parsed.response;

  const { created: isNew } = subscribeToNewsletter(parsed.data.email);
  const payload = { subscribed: true, alreadySubscribed: !isNew };
  return isNew ? created(payload) : ok(payload);
}
