"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Info, Send } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StarRating } from "@/components/ui/star-rating";
import { Textarea } from "@/components/ui/textarea";
import { toFaDigits } from "@/lib/format";
import { perfumeReviewSchema, type PerfumeReviewInput } from "../lib/schema";

const MAX_COMMENT = 600;

/**
 * فرم نظر برای صفحه جزئیات عطر — فعلاً فقط رابط کاربری.
 * TODO(فاز بک‌اند): ذخیره نظر برای همین عطر و به‌روزرسانی میانگین امتیاز.
 */
export function PerfumeReviewForm({ perfumeName }: { perfumeName: string }) {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<PerfumeReviewInput>({
    resolver: zodResolver(perfumeReviewSchema),
    defaultValues: { name: "", comment: "", rating: 0 },
  });

  const rating = useWatch({ control, name: "rating" }) ?? 0;
  const commentLength = (useWatch({ control, name: "comment" }) ?? "").length;

  const onSubmit = async () => {
    // فاز بعدی: ارسال واقعی به سرور
    await new Promise((resolve) => setTimeout(resolve, 400));
    setSubmitted(true);
  };

  return (
    <div className="space-y-4">
      {submitted ? (
        <div
          role="status"
          className="border-border bg-muted/50 flex items-start gap-2 rounded-lg border p-3 text-sm"
        >
          <Info className="text-muted-foreground mt-0.5 size-4 shrink-0" aria-hidden />
          <div className="space-y-1">
            <p className="font-medium">فرم آماده است؛ ثبت نظرات به‌زودی فعال می‌شود.</p>
            <p className="text-muted-foreground text-xs leading-5">
              در فاز بعدی نظر شما برای {perfumeName} ذخیره و پس از بررسی نمایش داده می‌شود. اطلاعات فعلی ارسال
              نشده است.
            </p>
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="space-y-1.5">
          <label htmlFor="review-name" className="text-sm font-medium">
            نام شما
          </label>
          <Input
            id="review-name"
            autoComplete="name"
            placeholder="مثلاً سارا"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "review-name-error" : undefined}
            {...register("name")}
          />
          {errors.name ? (
            <p id="review-name-error" className="text-destructive text-xs">
              {errors.name.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <StarRating
            name="review-rating"
            value={rating}
            disabled={isSubmitting}
            describedBy={errors.rating ? "review-rating-error" : "review-rating-hint"}
            onChange={(next) => setValue("rating", next, { shouldValidate: true })}
          />
          {errors.rating ? (
            <p id="review-rating-error" role="alert" className="text-destructive text-xs">
              {errors.rating.message}
            </p>
          ) : (
            <p id="review-rating-hint" className="text-muted-foreground text-xs">
              با کلیک روی ستاره‌ها به این عطر امتیاز بدهید.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="review-comment" className="text-sm font-medium">
              متن نظر
            </label>
            <span
              className={cn(
                "text-xs tabular-nums",
                commentLength > MAX_COMMENT ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {toFaDigits(commentLength)} / {toFaDigits(MAX_COMMENT)}
            </span>
          </div>
          <Textarea
            id="review-comment"
            rows={4}
            placeholder={`تجربه‌تان از ${perfumeName} را بنویسید…`}
            aria-invalid={Boolean(errors.comment)}
            aria-describedby={errors.comment ? "review-comment-error" : "review-comment-hint"}
            {...register("comment")}
          />
          {errors.comment ? (
            <p id="review-comment-error" className="text-destructive text-xs">
              {errors.comment.message}
            </p>
          ) : (
            <p id="review-comment-hint" className="text-muted-foreground text-xs">
              بین ۱۰ تا ۶۰۰ حرف
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-muted-foreground text-xs">ثبت نظرات در فاز بعدی فعال می‌شود.</p>
          <Button type="submit" disabled={isSubmitting}>
            <Send aria-hidden />
            {isSubmitting ? "در حال بررسی…" : "ثبت نظر"}
          </Button>
        </div>
      </form>
    </div>
  );
}
