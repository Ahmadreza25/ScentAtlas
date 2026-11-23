"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { AuthResponse } from "@/types/auth";
import { loginSchema, type LoginInput } from "../lib/schema";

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
          if (field === "email" || field === "password") setError(field, { message });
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
          className="border-destructive/30 bg-destructive/10 text-destructive rounded-lg border p-3 text-sm"
        >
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
          {...register("email")}
        />
        {errors.email ? <p className="text-destructive text-xs">{errors.email.message}</p> : null}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="login-password" className="text-sm font-medium">
          رمز عبور
        </label>
        <Input
          id="login-password"
          type="password"
          dir="ltr"
          autoComplete="current-password"
          className="text-start"
          aria-invalid={Boolean(errors.password)}
          {...register("password")}
        />
        {errors.password ? <p className="text-destructive text-xs">{errors.password.message}</p> : null}
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        <LogIn aria-hidden />
        {isSubmitting ? "در حال ورود…" : "ورود"}
      </Button>

      <p className="text-muted-foreground text-center text-sm">
        حساب ندارید؟{" "}
        <Link href="/register" className="text-foreground font-medium underline-offset-4 hover:underline">
          ثبت‌نام کنید
        </Link>
      </p>
    </form>
  );
}
