"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { AuthResponse } from "@/types/auth";
import { authHref } from "../lib/next-path";
import { registerSchema, type RegisterInput } from "../lib/schema";
import { PasswordInput } from "./password-input";

export function RegisterForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  const onSubmit = async (values: RegisterInput) => {
    setFormError(null);
    try {
      await apiRequest<AuthResponse>("/api/auth/register", {
        method: "POST",
        body: {
          name: values.name,
          email: values.email,
          password: values.password,
          confirmPassword: values.confirmPassword,
        },
      });
      router.push(nextPath);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.issues)) {
          if (field === "name" || field === "email" || field === "password" || field === "confirmPassword") {
            setError(field, { message });
          }
        }
        setFormError(error.message);
        return;
      }
      setFormError("ثبت‌نام انجام نشد؛ اتصال خود را بررسی کنید");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {formError ? (
        <p
          role="alert"
          className="border-destructive/30 bg-destructive/10 text-destructive flex items-center gap-2 rounded-lg border p-3 text-sm"
        >
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          {formError}
        </p>
      ) : null}

      <div className="space-y-1.5">
        <label htmlFor="register-name" className="text-sm font-medium">
          نام نمایشی
        </label>
        <Input
          id="register-name"
          autoComplete="name"
          placeholder="مثلاً سارا"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "register-name-error" : undefined}
          {...register("name")}
        />
        {errors.name ? (
          <p id="register-name-error" className="text-destructive flex items-center gap-1 text-xs">
            <AlertCircle className="size-3 shrink-0" aria-hidden />
            {errors.name.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="register-email" className="text-sm font-medium">
          ایمیل
        </label>
        <Input
          id="register-email"
          type="email"
          dir="ltr"
          autoComplete="email"
          className="text-start"
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "register-email-error" : undefined}
          {...register("email")}
        />
        {errors.email ? (
          <p id="register-email-error" className="text-destructive flex items-center gap-1 text-xs">
            <AlertCircle className="size-3 shrink-0" aria-hidden />
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <PasswordInput
        id="register-password"
        label="رمز عبور"
        autoComplete="new-password"
        error={errors.password?.message}
        registration={register("password")}
        hint="حداقل ۸ حرف"
      />

      <PasswordInput
        id="register-confirm"
        label="تکرار رمز عبور"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        registration={register("confirmPassword")}
      />

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        <UserPlus aria-hidden />
        {isSubmitting ? "در حال ثبت‌نام…" : "ساخت حساب"}
      </Button>

      <p className="text-muted-foreground text-center text-sm">
        حساب دارید؟{" "}
        <Link
          href={authHref("/login", nextPath)}
          className="text-foreground font-medium underline-offset-4 hover:underline"
        >
          وارد شوید
        </Link>
      </p>
    </form>
  );
}
