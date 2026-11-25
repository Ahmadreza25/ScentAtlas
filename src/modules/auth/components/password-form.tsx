"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, apiRequest } from "@/lib/api-client";
import { passwordChangeSchema, type PasswordChangeInput } from "../lib/schema";

/** فرم تغییر رمز عبور در داشبورد حساب */
export function PasswordForm() {
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordChangeInput>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = async (values: PasswordChangeInput) => {
    setFormError(null);
    setSaved(null);
    try {
      const response = await apiRequest<{ message: string }>("/api/auth/password", {
        method: "POST",
        body: values,
      });
      reset();
      setSaved(response.message);
    } catch (cause) {
      if (cause instanceof ApiError) {
        for (const [field, message] of Object.entries(cause.issues)) {
          if (field === "currentPassword" || field === "newPassword" || field === "confirmPassword") {
            setError(field, { message });
          }
        }
        setFormError(cause.message);
        return;
      }
      setFormError("تغییر رمز انجام نشد؛ اتصال خود را بررسی کنید");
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
      {saved ? (
        <p
          role="status"
          className="border-primary/30 bg-primary/10 text-primary rounded-lg border p-3 text-sm"
        >
          {saved}
        </p>
      ) : null}

      <div className="space-y-1.5">
        <label htmlFor="current-password" className="text-sm font-medium">
          رمز عبور فعلی
        </label>
        <Input
          id="current-password"
          type="password"
          dir="ltr"
          autoComplete="current-password"
          className="text-start"
          aria-invalid={Boolean(errors.currentPassword)}
          {...register("currentPassword")}
        />
        {errors.currentPassword ? (
          <p className="text-destructive text-xs">{errors.currentPassword.message}</p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="new-password" className="text-sm font-medium">
            رمز عبور جدید
          </label>
          <Input
            id="new-password"
            type="password"
            dir="ltr"
            autoComplete="new-password"
            className="text-start"
            aria-invalid={Boolean(errors.newPassword)}
            {...register("newPassword")}
          />
          {errors.newPassword ? (
            <p className="text-destructive text-xs">{errors.newPassword.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="confirm-password" className="text-sm font-medium">
            تکرار رمز جدید
          </label>
          <Input
            id="confirm-password"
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
      </div>

      <Button type="submit" disabled={isSubmitting}>
        <KeyRound aria-hidden />
        {isSubmitting ? "در حال تغییر…" : "تغییر رمز عبور"}
      </Button>
    </form>
  );
}
