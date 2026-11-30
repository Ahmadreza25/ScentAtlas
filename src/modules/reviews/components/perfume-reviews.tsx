import { Star } from "lucide-react";
import { connection } from "next/server";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getSessionUser } from "@backend/http/session";
import { getReviewSummary, listReviewsByPerfume } from "@backend/repositories/reviews";
import { formatDateTime, toFaDigits } from "@/lib/format";
import { PerfumeReviewForm } from "./perfume-review-form";

/** بخش نظرات صفحه جزئیات عطر — فرم واقعی + میانگین و فهرست نظرهای ذخیره‌شده */
export async function PerfumeReviews({ perfumeSlug, perfumeName }: { perfumeSlug: string; perfumeName: string }) {
  // فرم به کوکی نشست وابسته است؛ باید در زمان درخواست رندر شود
  await connection();
  const reviews = listReviewsByPerfume(perfumeSlug);
  const user = await getSessionUser();
  const summary = getReviewSummary(perfumeSlug);
  const average = summary.average === null ? null : Math.round(summary.average * 10) / 10;

  return (
    <section className="mt-12" aria-labelledby="perfume-reviews-title">
      <div className="mb-6">
        <h2 id="perfume-reviews-title" className="text-xl font-black">
          نظر شما درباره این عطر
        </h2>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
          تجربه‌تان از {perfumeName} را با بقیه به اشتراک بگذارید
          {summary.count === 0 ? "؛ اولین نظر می‌تواند مال شما باشد." : "."}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <Card>
          <CardContent>
            <PerfumeReviewForm
              perfumeSlug={perfumeSlug}
              perfumeName={perfumeName}
              displayName={user?.name ?? null}
            />
          </CardContent>
        </Card>

        <div className="space-y-4 lg:sticky lg:top-24">
          <Card>
            <CardContent className="space-y-3 p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">امتیاز کلی</p>
                <Badge variant="outline">{toFaDigits(summary.count)} نظر</Badge>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black tabular-nums">
                  {average === null ? "—" : toFaDigits(average)}
                </span>
                <span className="text-muted-foreground text-sm">از ۵</span>
              </div>
              <div className="flex gap-0.5" aria-hidden>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={
                      average !== null && star <= Math.round(average)
                        ? "text-gold size-4 fill-current"
                        : "text-muted-foreground/30 size-4"
                    }
                  />
                ))}
              </div>
              <p className="text-muted-foreground text-xs leading-5">
                {summary.count === 0
                  ? "هنوز امتیازی برای این عطر ثبت نشده است."
                  : "میانگین امتیاز بر اساس نظرهای ثبت‌شده کاربران است."}
              </p>
            </CardContent>
          </Card>

          {reviews.length > 0 ? (
            <Card>
              <CardContent className="space-y-3 p-5">
                <p className="text-sm font-medium">آخرین نظرها</p>
                <ul className="divide-y">
                  {reviews.map((review) => (
                    <li key={review.id} className="space-y-1.5 py-3 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-medium">{review.authorName}</p>
                        <span
                          className="text-muted-foreground flex items-center gap-1 text-xs"
                          aria-label={`${toFaDigits(review.rating)} از ۵`}
                        >
                          <Star className="text-gold size-3 fill-current" aria-hidden />
                          {toFaDigits(review.rating)}
                        </span>
                      </div>
                      <p className="text-muted-foreground text-xs leading-5">{review.comment}</p>
                      <p className="text-muted-foreground text-[11px]">{formatDateTime(review.createdAt)}</p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </section>
  );
}
