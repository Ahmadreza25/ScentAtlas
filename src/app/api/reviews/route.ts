import type { NextRequest } from "next/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { apiError, created, ok } from "@backend/http/responses";
import { requireUser } from "@backend/http/guards";
import { clientKey, checkRateLimit } from "@backend/http/rate-limit";
import { readJson } from "@backend/http/validation";
import { getPerfumeBySlug } from "@backend/repositories/perfumes";
import { createReview, getReviewSummary, listReviewsByPerfume } from "@backend/repositories/reviews";
import { perfumeReviewSchema } from "@/modules/reviews/lib/schema";

const reviewSchema = perfumeReviewSchema.extend({
  perfumeSlug: z.string().trim().min(1, "شناسه عطر مشخص نیست"),
});

/** نظرات یک عطر به‌همراه میانگین امتیاز */
export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug");
  if (!slug) return apiError(400, "پارامتر slug لازم است");

  return ok({
    reviews: listReviewsByPerfume(slug),
    summary: getReviewSummary(slug),
  });
}

/** ثبت نظر جدید — فقط برای کاربران واردشده؛ نام نویسنده از نشست گرفته می‌شود */
export async function POST(request: NextRequest) {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;

  const limit = checkRateLimit(`review:${clientKey(request)}`, { limit: 5, windowMs: 10 * 60 * 1000 });
  if (!limit.allowed) {
    return apiError(429, "تعداد نظرات ارسالی زیاد است؛ چند دقیقه بعد دوباره تلاش کنید");
  }

  const parsed = await readJson(request, reviewSchema);
  if (!parsed.ok) return parsed.response;

  if (!getPerfumeBySlug(parsed.data.perfumeSlug)) {
    return apiError(404, "عطری با این شناسه پیدا نشد");
  }

  const review = createReview({
    perfumeSlug: parsed.data.perfumeSlug,
    authorName: guard.user.name,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
  });

  revalidatePath(`/perfumes/${parsed.data.perfumeSlug}`);

  return created({ review, summary: getReviewSummary(parsed.data.perfumeSlug) });
}
