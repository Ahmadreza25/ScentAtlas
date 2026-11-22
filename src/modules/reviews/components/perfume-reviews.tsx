import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { PerfumeReviewForm } from "./perfume-review-form";

/** بخش نظرات صفحه جزئیات عطر — فرم + خلاصه امتیاز (تا اتصال بک‌اند) */
export function PerfumeReviews({ perfumeName }: { perfumeName: string }) {
  return (
    <section className="mt-12" aria-labelledby="perfume-reviews-title">
      <div className="mb-6">
        <h2 id="perfume-reviews-title" className="text-xl font-black">
          نظر شما درباره این عطر
        </h2>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
          تجربه‌تان از {perfumeName} را با بقیه به اشتراک بگذارید؛ اولین نظر می‌تواند مال شما باشد.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <Card>
          <CardContent>
            <PerfumeReviewForm perfumeName={perfumeName} />
          </CardContent>
        </Card>

        <Card className="lg:sticky lg:top-24">
          <CardContent className="space-y-3 p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium">امتیاز کلی</p>
              <Badge variant="outline">به‌زودی</Badge>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black">—</span>
              <span className="text-muted-foreground text-sm">از ۵</span>
            </div>
            <div className="flex gap-0.5" aria-hidden>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="text-muted-foreground/30 size-4" />
              ))}
            </div>
            <p className="text-muted-foreground text-xs leading-5">
              هنوز امتیازی برای این عطر ثبت نشده است. پس از فعال‌شدن ثبت نظرات، میانگین امتیاز و نظرها همین‌جا
              نمایش داده می‌شوند.
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
