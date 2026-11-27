"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, UserRoundPen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/api-client";
import { profileSchema, type ProfileInput } from "../lib/schema";

interface ProfileFormProps {
  initialName: string;
}

/** فرم ویرایش نام نمایشی پروفایل — ذخیره با PATCH /api/account/profile */
export function ProfileForm({ initialName }: ProfileFormProps) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileInput>({
    defaultValues: { name: initialName },
    resolver: zodResolver(profileSchema),
  });

  const onSubmit = async (values: ProfileInput) => {
    setSaved(false);
    await apiRequest("/api/account/profile", {
      method: "PATCH",
      body: JSON.stringify(values),
    });
    setSaved(true);
    router.refresh();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl font-black">
          <UserRoundPen className="text-gold size-5" aria-hidden />
          ویرایش پروفایل
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="profile-name" className="text-sm font-medium">
              نام نمایشی
            </label>
            <Input
              id="profile-name"
              type="text"
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
            />
            {errors.name ? <p className="text-destructive text-xs">{errors.name.message}</p> : null}
          </div>
          <div className="flex items-center gap-3">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              {isSubmitting ? "در حال ذخیره…" : "ذخیره تغییرات"}
            </Button>
            {saved ? <p className="text-success text-sm">تغییرات ذخیره شد ✓</p> : null}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
