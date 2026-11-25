"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { MeResponse } from "@/types/auth";
import { USER_UPDATED_EVENT } from "../lib/events";
import { profileSchema, type ProfileInput } from "../lib/schema";

/** فرم ویرایش نام نمایشی در داشبورد حساب */
export function ProfileForm({ defaultName }: { defaultName: string }) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: defaultName },
  });

  const onSubmit = async (values: ProfileInput) => {
    setFormError(null);
    setSaved(false);
    try {
      await apiRequest<MeResponse>("/api/auth/profile", { method: "PATCH", body: values });
      reset(values);
      setSaved(true);
      window.dispatchEvent(new Event(USER_UPDATED_EVENT));
      router.refresh();
    } catch (cause) {
      if (cause instanceof ApiError) {
        for (const [field, message] of Object.entries(cause.issues)) {
          if (field === "name") setError("name", { message });
        }
        setFormError(cause.message);
        return;
      }
      setFormError("ذخیره تغییرات انجام نشد؛ اتصال خود را بررسی کنید");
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
          نام نمایشی به‌روز شد.
        </p>
      ) : null}

      <div className="space-y-1.5">
        <label htmlFor="account-name" className="text-sm font-medium">
          نام نمایشی
        </label>
        <Input
          id="account-name"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          {...register("name")}
        />
        {errors.name ? <p className="text-destructive text-xs">{errors.name.message}</p> : null}
      </div>

      <Button type="submit" disabled={isSubmitting || !isDirty}>
        <Save aria-hidden />
        {isSubmitting ? "در حال ذخیره…" : "ذخیره تغییرات"}
      </Button>
    </form>
  );
}
