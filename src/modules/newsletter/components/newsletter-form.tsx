"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { newsletterSchema, type NewsletterInput } from "../lib/schema";

/**
 * فرم خبرنامه — نمونه‌ی اتصال React Hook Form + Zod.
 * TODO(فاز ۲): اتصال به یک Server Action واقعی و ذخیره در PostgreSQL.
 */
export function NewsletterForm() {
  const [isDone, setIsDone] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterInput>({
    resolver: zodResolver(newsletterSchema),
  });

  const onSubmit = async () => {
    // در فاز فروشگاه با Server Action جایگزین می‌شود
    await new Promise((resolve) => setTimeout(resolve, 600));
    setIsDone(true);
    reset();
  };

  if (isDone) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="size-4 shrink-0" aria-hidden />
        عضویت شما با موفقیت ثبت شد. ممنون!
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
      <p className="text-muted-foreground text-xs">
        هر هفته معرفی یک عطر و نکته‌ای از دنیای رایحه، مستقیم در ایمیل شما.
      </p>
    </form>
  );
}
