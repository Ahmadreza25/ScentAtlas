import type { NextRequest } from "next/server";
import { apiError, created } from "@backend/http/responses";
import { requireUser } from "@backend/http/guards";
import { clientKey, checkRateLimit } from "@backend/http/rate-limit";
import { readJson } from "@backend/http/validation";
import { createFeedback } from "@backend/repositories/feedback";
import { feedbackSchema } from "@/modules/feedback/lib/schema";

/** ثبت بازخورد کاربران درباره سایت — فقط کاربران واردشده */
export async function POST(request: NextRequest) {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;

  const limit = checkRateLimit(`feedback:${clientKey(request)}`, {
    limit: 5,
    windowMs: 30 * 60 * 1000,
  });
  if (!limit.allowed) return apiError(429, "تعداد پیام‌های ارسالی زیاد است؛ کمی بعد تلاش کنید");

  const parsed = await readJson(request, feedbackSchema);
  if (!parsed.ok) return parsed.response;

  const feedback = createFeedback({
    name: parsed.data.name,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
  });

  return created({ feedback });
}
