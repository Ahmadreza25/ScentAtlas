"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { AuthResponse } from "@/types/auth";
import { authHref } from "../lib/next-path";
import { loginSchema, type LoginInput } from "../lib/schema";
import { PasswordInput } from "./password-input";

export function LoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginInput) => {
    setFormError(null);
    try {
      await apiRequest<AuthResponse>("/api/auth/login", { method: "POST", body: values });
      router.push(nextPath);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.issues)) {
          if (field === "email" || field === "password") setError(field as "email" | "password", { message });
        }
        setFormError(error.message);
        return;
      }
      setFormError("ورود انجام نشد؛ اتصال خود را بررسی کنید");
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
        <label htmlFor="login-email" className="text-sm font-medium">
          ایمیل
        </label>
        <Input
          id="login-email"
          type="email"
          dir="ltr"
          autoComplete="email"
          className="text-start"
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "login-email-error" : undefined}
          {...register("email")}
        />
        {errors.email ? (
          <p id="login-email-error" className="text-destructive flex items-center gap-1 text-xs">
            <AlertCircle className="size-3 shrink-0" aria-hidden />
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <PasswordInput
        id="login-password"
        label="رمز عبور"
        autoComplete="current-password"
        error={errors.password?.message}
        registration={register("password")}
      />

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        <LogIn aria-hidden />
        {isSubmitting ? "در حال ورود…" : "ورود"}
      </Button>

      <p className="text-muted-foreground text-center text-sm">
        حساب ندارید؟{" "}
        <Link
          href={authHref("/register", nextPath)}
          className="text-foreground font-medium underline-offset-4 hover:underline"
        >
          ثبت‌نام کنید
        </Link>
      </p>
    </form>
  );
}
