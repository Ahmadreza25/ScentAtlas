"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Megaphone, Pencil, Save, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { Banner } from "@backend/repositories/banners";
import { MediaPicker, type MediaOption } from "./media-picker";
import { bannerSchema, type BannerFormInput } from "../lib/schemas";

const emptyBanner: BannerFormInput = {
  title: "",
  imageUrl: "",
  linkUrl: "",
  placement: "home-top",
  startsAt: "",
  endsAt: "",
  active: true,
  sortOrder: 0,
};

const placementLabels: Record<BannerFormInput["placement"], string> = {
  "home-top": "بالای صفحه اصلی",
  "home-middle": "میانه صفحه اصلی",
  "perfumes-top": "بالای صفحه فهرست عطرها",
  "perfume-detail": "داخل صفحه هر عطر",
  "articles-top": "بالای صفحه مقالات",
  "article-detail": "داخل صفحه هر مقاله",
};

function toForm(banner: Banner): BannerFormInput {
  return {
    title: banner.title,
    imageUrl: banner.imageUrl,
    linkUrl: banner.linkUrl ?? "",
    placement: banner.placement,
    startsAt: banner.startsAt ?? "",
    endsAt: banner.endsAt ?? "",
    active: banner.active,
    sortOrder: banner.sortOrder,
  };
}

/** مدیریت بنرهای صفحه اصلی: ساخت، ویرایش، فعال/غیرفعال و حذف */
export function BannerManager({ items, media }: { items: Banner[]; media: MediaOption[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<BannerFormInput>({ resolver: zodResolver(bannerSchema), defaultValues: emptyBanner });

  const placement = useWatch({ control, name: "placement" });
  const active = useWatch({ control, name: "active" });
  const imageUrl = useWatch({ control, name: "imageUrl" }) ?? "";

  const onSubmit = async (values: BannerFormInput) => {
    setFormError(null);
    try {
      if (editingId === null) {
        await apiRequest("/api/admin/banners", { method: "POST", body: values });
      } else {
        await apiRequest("/api/admin/banners", { method: "PATCH", body: { id: editingId, ...values } });
      }
      setEditingId(null);
      reset(emptyBanner);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.issues)) {
          setError(field as keyof BannerFormInput, { message });
        }
        setFormError(error.message);
        return;
      }
      setFormError("ذخیره بنر انجام نشد؛ اتصال خود را بررسی کنید");
    }
  };

  const toggleActive = async (banner: Banner) => {
    setRowError(null);
    try {
      await apiRequest("/api/admin/banners", {
        method: "PATCH",
        body: { id: banner.id, active: !banner.active },
      });
      router.refresh();
    } catch (error) {
      setRowError(error instanceof ApiError ? error.message : "تغییر وضعیت بنر انجام نشد");
    }
  };

  const remove = async (banner: Banner) => {
    if (!window.confirm(`بنر «${banner.title}» حذف شود؟`)) return;
    setRowError(null);
    try {
      await apiRequest(`/api/admin/banners?id=${banner.id}`, { method: "DELETE" });
      router.refresh();
    } catch (error) {
      setRowError(error instanceof ApiError ? error.message : "حذف بنر انجام نشد");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Megaphone aria-hidden className="size-4" />
            {editingId === null ? "بنر جدید" : `ویرایش بنر #${editingId}`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {formError ? (
              <p role="alert" className="border-destructive/30 bg-destructive/10 text-destructive rounded-lg border p-3 text-sm">
                {formError}
              </p>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="banner-title" className="text-sm font-medium">
                  عنوان
                </label>
                <Input id="banner-title" {...register("title")} aria-invalid={Boolean(errors.title)} />
                {errors.title ? <p className="text-destructive text-xs">{errors.title.message}</p> : null}
              </div>
              <div className="space-y-1.5">
                <label htmlFor="banner-link" className="text-sm font-medium">
                  لینک (داخلی یا خارجی)
                </label>
                <Input id="banner-link" dir="ltr" className="text-start" {...register("linkUrl")} />
                {errors.linkUrl ? <p className="text-destructive text-xs">{errors.linkUrl.message}</p> : null}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="banner-image" className="text-sm font-medium">
                آدرس تصویر
              </label>
              <Input id="banner-image" dir="ltr" className="text-start" {...register("imageUrl")} />
              {errors.imageUrl ? <p className="text-destructive text-xs">{errors.imageUrl.message}</p> : null}
              <MediaPicker media={media} onPick={(url) => setValue("imageUrl", url, { shouldDirty: true })} />
              {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imageUrl}
                  alt="پیش‌نمایش بنر"
                  className="h-24 w-full rounded-xl border object-cover"
                />
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label htmlFor="banner-placement" className="text-sm font-medium">
                  جایگاه
                </label>
                <Select
                  value={placement}
                  onValueChange={(value) =>
                    setValue("placement", value as BannerFormInput["placement"], { shouldDirty: true })
                  }
                >
                  <SelectTrigger id="banner-placement" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(placementLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="banner-start" className="text-sm font-medium">
                  تاریخ شروع
                </label>
                <Input id="banner-start" type="date" dir="ltr" {...register("startsAt")} />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="banner-end" className="text-sm font-medium">
                  تاریخ پایان
                </label>
                <Input id="banner-end" type="date" dir="ltr" {...register("endsAt")} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="banner-order" className="text-sm font-medium">
                  ترتیب نمایش
                </label>
                <Input id="banner-order" type="number" min={0} {...register("sortOrder", { valueAsNumber: true })} />
              </div>
              <label className="flex items-end gap-2 pb-2 text-sm">
                <input
                  type="checkbox"
                  className="size-4"
                  checked={active}
                  onChange={(event) => setValue("active", event.target.checked, { shouldDirty: true })}
                />
                بنر فعال باشد
              </label>
            </div>

            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageUrl} alt="پیش‌نمایش بنر" className="h-32 w-full rounded-xl border object-cover" />
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" disabled={isSubmitting}>
                <Save aria-hidden />
                {isSubmitting ? "در حال ذخیره…" : editingId === null ? "ثبت بنر" : "ذخیره تغییرات"}
              </Button>
              {editingId !== null ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setEditingId(null);
                    reset(emptyBanner);
                  }}
                >
                  انصراف
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">بنرهای ثبت‌شده ({items.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {rowError ? (
            <p role="alert" className="text-destructive mb-3 text-xs">
              {rowError}
            </p>
          ) : null}
          {items.length === 0 ? (
            <p className="text-muted-foreground text-sm">هنوز بنری ثبت نشده است.</p>
          ) : (
            <ul className="divide-y">
              {items.map((banner) => (
                <li key={banner.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={banner.imageUrl} alt="" className="h-14 w-24 rounded-lg border object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{banner.title}</p>
                    <p className="text-muted-foreground text-xs">
                      {placementLabels[banner.placement]}
                      {banner.startsAt || banner.endsAt
                        ? ` · ${banner.startsAt || "—"} تا ${banner.endsAt || "—"}`
                        : " · بدون محدودیت تاریخ"}
                    </p>
                  </div>
                  <Badge variant={banner.active ? "secondary" : "outline"}>{banner.active ? "فعال" : "غیرفعال"}</Badge>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => {
                        setEditingId(banner.id);
                        reset(toForm(banner));
                      }}
                    >
                      <Pencil aria-hidden />
                      ویرایش
                    </Button>
                    <Button size="xs" variant="ghost" onClick={() => void toggleActive(banner)}>
                      {banner.active ? "غیرفعال" : "فعال"}
                    </Button>
                    <Button
                      size="icon-xs"
                      variant="destructive"
                      aria-label={`حذف ${banner.title}`}
                      onClick={() => void remove(banner)}
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
