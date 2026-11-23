"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { AuthResponse } from "@/types/auth";
import { registerSchema, type RegisterInput } from "../lib/schema";

export function RegisterForm() {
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
      router.push("/");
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
          className="border-destructive/30 bg-destructive/10 text-destructive rounded-lg border p-3 text-sm"
        >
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
          {...register("name")}
        />
        {errors.name ? <p className="text-destructive text-xs">{errors.name.message}</p> : null}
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
          {...register("email")}
        />
        {errors.email ? <p className="text-destructive text-xs">{errors.email.message}</p> : null}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="register-password" className="text-sm font-medium">
          رمز عبور
        </label>
        <Input
          id="register-password"
          type="password"
          dir="ltr"
          autoComplete="new-password"
          className="text-start"
          aria-invalid={Boolean(errors.password)}
          {...register("password")}
        />
        {errors.password ? (
          <p className="text-destructive text-xs">{errors.password.message}</p>
        ) : (
          <p className="text-muted-foreground text-xs">حداقل ۸ حرف</p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="register-confirm" className="text-sm font-medium">
          تکرار رمز عبور
        </label>
        <Input
          id="register-confirm"
          type="password"
          dir="ltr"
          autoComplete="new-password"
          className="text-start"
          aria-invalid={Boolean(errors.confirmPassword)}
          {...register("confirmPassword")}
        />
        {errors.confirmPassword ? (
          <p className="text-destructive text-xs">{errors.confirmPassword.message}</p>
        ) : null}
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        <UserPlus aria-hidden />
        {isSubmitting ? "در حال ثبت‌نام…" : "ساخت حساب"}
      </Button>

      <p className="text-muted-foreground text-center text-sm">
        حساب دارید؟{" "}
        <Link href="/login" className="text-foreground font-medium underline-offset-4 hover:underline">
          وارد شوید
        </Link>
      </p>
    </form>
  );
}
