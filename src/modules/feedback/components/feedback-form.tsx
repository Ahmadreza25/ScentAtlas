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
import { feedbackSchema, type FeedbackInput } from "../lib/schema";

const MAX_COMMENT = 600;

/**
 * فرم نظر صفحه درباره ما — فعلاً فقط رابط کاربری.
 * TODO(فاز بک‌اند): جایگزینی onSubmit با Server Action و ذخیره در دیتابیس.
 */
export function FeedbackForm() {
  const [submitted, setSubmitted] = useState(false);
  const [rating, setRating] = useState(0);
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackInput>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { name: "", comment: "" },
  });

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
            <p className="font-medium">فرم آماده است؛ ثبت نهایی به‌زودی فعال می‌شود.</p>
            <p className="text-muted-foreground text-xs leading-5">
              در فاز بعدی نظرات در سرور ذخیره و در همین بخش نمایش داده می‌شوند. اطلاعات فعلی ارسال نشده است.
            </p>
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-start">
          <div className="space-y-1.5">
            <label htmlFor="feedback-name" className="text-sm font-medium">
              نام شما
            </label>
            <Input
              id="feedback-name"
              autoComplete="name"
              placeholder="مثلاً سارا"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "feedback-name-error" : undefined}
              {...register("name")}
            />
            {errors.name ? (
              <p id="feedback-name-error" className="text-destructive text-xs">
                {errors.name.message}
              </p>
            ) : null}
          </div>

          <StarRating
            name="feedback-rating"
            optional
            value={rating}
            disabled={isSubmitting}
            onChange={(next) => {
              setRating(next);
              setValue("rating", next, { shouldValidate: true });
            }}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="feedback-comment" className="text-sm font-medium">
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
            id="feedback-comment"
            rows={4}
            placeholder="از تجربه‌تان با اطلس رایحه بنویسید…"
            aria-invalid={Boolean(errors.comment)}
            aria-describedby={errors.comment ? "feedback-comment-error" : "feedback-comment-hint"}
            {...register("comment")}
          />
          {errors.comment ? (
            <p id="feedback-comment-error" className="text-destructive text-xs">
              {errors.comment.message}
            </p>
          ) : (
            <p id="feedback-comment-hint" className="text-muted-foreground text-xs">
              بین ۱۰ تا ۶۰۰ حرف
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-muted-foreground text-xs">ثبت نهایی نظرات در فاز بعدی فعال می‌شود.</p>
          <Button type="submit" disabled={isSubmitting}>
            <Send aria-hidden />
            {isSubmitting ? "در حال بررسی…" : "ارسال نظر"}
          </Button>
        </div>
      </form>
    </div>
  );
}
