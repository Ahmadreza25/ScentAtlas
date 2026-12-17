"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Send, TriangleAlert, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, apiRequest } from "@/lib/api-client";
import { newsletterSchema, type NewsletterInput } from "../lib/schema";

interface NewsletterResponse {
  subscribed: boolean;
  alreadySubscribed: boolean;
}

/** فرم خبرنامه — فقط کاربران واردشده؛ مهمانان به ورود هدایت می‌شوند */
export function NewsletterForm() {
  const [result, setResult] = useState<"new" | "exists" | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterInput>({
    resolver: zodResolver(newsletterSchema),
  });

  const onSubmit = async (values: NewsletterInput) => {
    setFormError(null);
    setNeedsAuth(false);
    try {
      const response = await apiRequest<NewsletterResponse>("/api/newsletter", {
        method: "POST",
        body: values,
      });
      setResult(response.alreadySubscribed ? "exists" : "new");
      reset();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setNeedsAuth(true);
        return;
      }
      setFormError(error instanceof ApiError ? error.message : "ثبت عضویت انجام نشد؛ دوباره تلاش کنید");
    }
  };

  if (result) {
    return (
      <div
        role="status"
        className="text-success border-success/30 bg-success/10 flex items-center gap-2 rounded-lg border p-3 text-sm"
      >
        <CheckCircle2 className="size-4 shrink-0" aria-hidden />
        {result === "new" ? "عضویت شما با موفقیت ثبت شد. ممنون!" : "این ایمیل قبلاً در خبرنامه ثبت شده است."}
      </div>
    );
  }

  if (needsAuth) {
    return (
      <div role="note" className="border-gold/40 bg-gold/5 space-y-2 rounded-lg border p-4 text-sm">
        <p className="flex items-center gap-1.5 font-medium">
          <Lock className="size-4" aria-hidden />
          برای عضویت در خبرنامه وارد شوید
        </p>
        <p className="text-muted-foreground leading-6">
          خبرنامه هفتگی فقط برای اعضای اطلس رایحه ارسال می‌شود.
        </p>
        <Button asChild variant="outline" size="sm">
          <Link href="/login?next=/">ورود یا ساخت حساب</Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-2" noValidate>
      <div className="flex gap-2">
        <div className="flex-1 space-y-1">
          <Input
            type="email"
            dir="ltr"
            placeholder="you@example.com"
            aria-label="ایمیل برای خبرنامه"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email ? <p className="text-destructive text-xs">{errors.email.message}</p> : null}
        </div>
        <Button type="submit" disabled={isSubmitting}>
          <Send aria-hidden />
          {isSubmitting ? "در حال ثبت…" : "عضویت"}
        </Button>
      </div>
      {formError ? (
        <p role="alert" className="text-destructive flex items-center gap-1 text-xs">
          <TriangleAlert className="size-3.5" aria-hidden />
          {formError}
        </p>
      ) : null}
      <p className="text-muted-foreground text-xs">
        هر هفته معرفی یک عطر و نکته‌ای از دنیای رایحه، مستقیم در ایمیل شما.
      </p>
    </form>
  );
}
