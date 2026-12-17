import type { NextRequest } from "next/server";
import { apiError, ok } from "@backend/http/responses";
import { requireUser } from "@backend/http/guards";
import { clientKey, checkRateLimit } from "@backend/http/rate-limit";
import { getPerfumeBySlug } from "@backend/repositories/perfumes";
import { toggleLike, getLikeCount, hasUserLiked } from "@backend/repositories/likes";

/** لایک/لغو لایک یک عطر — فقط کاربران واردشده */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;

  const { slug } = await params;
  const perfume = getPerfumeBySlug(slug);
  if (!perfume) return apiError(404, "عطر یافت نشد");

  const limit = checkRateLimit(`like:${clientKey(request)}:${slug}`, { limit: 30, windowMs: 60_000 });
  if (!limit.allowed) return apiError(429, "تعداد درخواست‌ها زیاد است؛ کمی بعد دوباره امتحان کنید");

  const { liked, likeCount } = toggleLike(guard.user.id, slug);

  return ok({ liked, likeCount });
}

/** دریافت وضعیت لایک و تعداد لایک‌ها */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const perfume = getPerfumeBySlug(slug);
  if (!perfume) return apiError(404, "عطر یافت نشد");

  const { getSessionUser } = await import("@backend/http/session");
  const user = await getSessionUser();
  const liked = user ? hasUserLiked(user.id, slug) : false;
  const likeCount = getLikeCount(slug);

  return ok({ liked, likeCount });
}