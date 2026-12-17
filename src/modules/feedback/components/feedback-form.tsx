"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Send, TriangleAlert, Lock } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StarRating } from "@/components/ui/star-rating";
import { Textarea } from "@/components/ui/textarea";
import { toFaDigits } from "@/lib/format";
import { ApiError, apiRequest } from "@/lib/api-client";
import { feedbackSchema, type FeedbackInput } from "../lib/schema";

const MAX_COMMENT = 600;

/** فرم بازخورد صفحه درباره ما — فقط کاربران واردشده؛ مهمانان به ورود هدایت می‌شوند */
export function FeedbackForm() {
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [rating, setRating] = useState(0);
  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackInput>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { name: "", comment: "" },
  });

  const commentLength = (useWatch({ control, name: "comment" }) ?? "").length;

  const onSubmit = async (values: FeedbackInput) => {
    setFormError(null);
    setSubmitted(false);
    setNeedsAuth(false);
    try {
      await apiRequest("/api/feedback", {
        method: "POST",
        body: { ...values, rating: values.rating || undefined },
      });
      setSubmitted(true);
      reset({ name: values.name, comment: "" });
      setRating(0);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setNeedsAuth(true);
        return;
      }
      setFormError(
        error instanceof ApiError ? error.message : "ارسال بازخورد انجام نشد؛ اتصال خود را بررسی کنید",
      );
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        className="border-success/40 bg-success/10 text-success flex items-start gap-2 rounded-lg border p-3 text-sm"
      >
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
        <p className="leading-6">بازخورد شما ثبت شد؛ ممنون که در بهترشدن اطلس رایحه کمک می‌کنید.</p>
      </div>
    );
  }

  if (needsAuth) {
    return (
      <div role="note" className="border-gold/40 bg-gold/5 space-y-2 rounded-lg border p-4 text-sm">
        <p className="flex items-center gap-1.5 font-medium">
          <Lock className="size-4" aria-hidden />
          برای ارسال بازخورد وارد شوید
        </p>
        <p className="text-muted-foreground leading-6">ثبت بازخورد فقط برای کاربران عضو امکان‌پذیر است.</p>
        <Button asChild variant="outline" size="sm">
          <Link href="/login?next=/about">ورود یا ساخت حساب</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {formError ? (
        <p
          role="alert"
          className="border-destructive/30 bg-destructive/10 text-destructive flex items-start gap-2 rounded-lg border p-3 text-sm"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {formError}
        </p>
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
          <p className="text-muted-foreground text-xs">
            بازخورد شما مستقیماً برای تیم اطلس رایحه ارسال می‌شود.
          </p>
          <Button type="submit" disabled={isSubmitting}>
            <Send aria-hidden />
            {isSubmitting ? "در حال ارسال…" : "ارسال نظر"}
          </Button>
        </div>
      </form>
    </div>
  );
}
