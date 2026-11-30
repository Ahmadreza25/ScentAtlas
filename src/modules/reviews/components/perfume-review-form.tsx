"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Send } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { StarRating } from "@/components/ui/star-rating";
import { Textarea } from "@/components/ui/textarea";
import { toFaDigits } from "@/lib/format";
import { ApiError, apiRequest } from "@/lib/api-client";
import { perfumeReviewSchema, type PerfumeReviewInput } from "../lib/schema";

const MAX_COMMENT = 600;

/** فرم ثبت نظر برای کاربران واردشده؛ پس از ثبت، صفحه دوباره از سرور خوانده می‌شود */
export function PerfumeReviewForm({
  perfumeSlug,
  perfumeName,
  displayName,
}: {
  perfumeSlug: string;
  perfumeName: string;
  /** نام نمایشی کاربر واردشده؛ null یعنی مهمان و باید به ورود هدایت شود */
  displayName: string | null;
}) {
  const router = useRouter();
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PerfumeReviewInput>({
    resolver: zodResolver(perfumeReviewSchema),
    defaultValues: { name: "", comment: "", rating: 0 },
  });

  const rating = useWatch({ control, name: "rating" }) ?? 0;
  const commentLength = (useWatch({ control, name: "comment" }) ?? "").length;

  const onSubmit = async (values: PerfumeReviewInput) => {
    setFormError(null);
    setSubmitted(false);

    try {
      await apiRequest("/api/reviews", {
        method: "POST",
        body: { ...values, perfumeSlug },
      });
      reset({ name: "", comment: "", rating: 0 });
      setSubmitted(true);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.issues)) {
          if (field === "name" || field === "comment" || field === "rating") {
            setError(field, { message });
          }
        }
        setFormError(error.message);
        return;
      }
      setFormError("ثبت نظر انجام نشد؛ اتصال خود را بررسی کنید");
    }
  };

  if (!displayName) {
    return (
      <div
        role="note"
        className="border-gold/40 bg-gold/5 space-y-2 rounded-lg border p-4 text-sm"
      >
        <p className="font-medium">برای ثبت نظر وارد شوید</p>
        <p className="text-muted-foreground leading-6">
          ثبت نظر فقط برای کاربران عضو امکان‌پذیر است؛ نام نویسنده از پروفایل حساب شما گرفته می‌شود.
        </p>
        <Button asChild variant="outline" size="sm">
          <Link href={`/login?next=/perfumes/${perfumeSlug}`}>ورود یا ساخت حساب</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {submitted ? (
        <div
          role="status"
          className="border-success/40 bg-success/10 text-success flex items-start gap-2 rounded-lg border p-3 text-sm"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p className="leading-6">
            نظر شما ثبت شد و همین حالا در فهرست نظرهای {perfumeName} نمایش داده می‌شود.
          </p>
        </div>
      ) : null}

      {formError ? (
        <p
          role="alert"
          className="border-destructive/30 bg-destructive/10 text-destructive rounded-lg border p-3 text-sm"
        >
          {formError}
        </p>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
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
          <p className="text-muted-foreground text-xs">
            نظر شما با نام نمایشی «{displayName}» بلافاصله منتشر می‌شود.
          </p>
          <Button type="submit" disabled={isSubmitting}>
            <Send aria-hidden />
            {isSubmitting ? "در حال ارسال…" : "ثبت نظر"}
          </Button>
        </div>
      </form>
    </div>
  );
}
