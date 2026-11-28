"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import {
  CalendarDays,
  Check,
  ImageIcon,
  Link2,
  Megaphone,
  Pencil,
  Save,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "cn";
import { toFaDigits } from "@/lib/format";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { Banner } from "@backend/repositories/banners";
import { MediaPicker, type MediaOption } from "./media-picker";
import { bannerPlacements, bannerPlacementLabels } from "../lib/banner-placements";
import { bannerSchema, type BannerFormInput } from "../lib/schemas";

const emptyBanner: BannerFormInput = {
  title: "",
  subtitle: "",
  ctaLabel: "",
  imageUrl: "",
  linkUrl: "",
  placement: "home-top",
  startsAt: "",
  endsAt: "",
  active: true,
  sortOrder: 0,
};

function toForm(banner: Banner): BannerFormInput {
  return {
    title: banner.title,
    subtitle: banner.subtitle ?? "",
    ctaLabel: banner.ctaLabel ?? "",
    imageUrl: banner.imageUrl,
    linkUrl: banner.linkUrl ?? "",
    placement: banner.placement,
    startsAt: banner.startsAt ?? "",
    endsAt: banner.endsAt ?? "",
    active: banner.active,
    sortOrder: banner.sortOrder,
  };
}

function formatRange(banner: Banner): string {
  if (!banner.startsAt && !banner.endsAt) return "بدون محدودیت تاریخ";
  const from = banner.startsAt ? toFaDigits(banner.startsAt) : "—";
  const to = banner.endsAt ? toFaDigits(banner.endsAt) : "—";
  return `${from} تا ${to}`;
}

/** وضعیت نمایش بنر بر اساس فعال‌بودن و بازه تاریخ */
function bannerState(banner: Banner): { label: string; variant: "secondary" | "outline" | "destructive" } {
  if (!banner.active) return { label: "غیرفعال", variant: "outline" };
  const today = new Date().toISOString().slice(0, 10);
  if (banner.startsAt && banner.startsAt > today) return { label: "زمان‌بندی‌شده", variant: "outline" };
  if (banner.endsAt && banner.endsAt < today) return { label: "منقضی", variant: "destructive" };
  return { label: "در حال نمایش", variant: "secondary" };
}

interface BannerRowProps {
  banner: Banner;
  pending: boolean;
  onEdit: () => void;
  onToggle: () => void;
  onRemove: () => void;
}

function BannerRow({ banner, pending, onEdit, onToggle, onRemove }: BannerRowProps) {
  const state = bannerState(banner);

  return (
    <li className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
      <div className="bg-muted relative h-16 w-28 shrink-0 overflow-hidden rounded-xl border">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={banner.imageUrl} alt="" className="size-full object-cover" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{banner.title}</p>
        <p className="text-muted-foreground mt-0.5 flex items-center gap-1.5 text-xs">
          <CalendarDays className="size-3.5 shrink-0" aria-hidden />
          {formatRange(banner)}
        </p>
        {banner.linkUrl ? (
          <p className="text-muted-foreground mt-0.5 flex items-center gap-1 text-[11px]" dir="ltr">
            <Link2 className="size-3 shrink-0" aria-hidden />
            <span className="truncate">{banner.linkUrl}</span>
          </p>
        ) : null}
      </div>
      <Badge variant={state.variant}>{state.label}</Badge>
      <div className="flex items-center gap-1.5">
        <Button size="xs" variant="outline" disabled={pending} onClick={onEdit}>
          <Pencil aria-hidden />
          ویرایش
        </Button>
        <Button size="xs" variant="ghost" disabled={pending} onClick={onToggle}>
          {banner.active ? "غیرفعال" : "فعال"}
        </Button>
        <Button
          size="icon-xs"
          variant="destructive"
          disabled={pending}
          aria-label={`حذف ${banner.title}`}
          onClick={onRemove}
        >
          <Trash2 aria-hidden />
        </Button>
      </div>
    </li>
  );
}

/** مدیریت تبلیغات: آپلود تصویر، انتخاب جایگاه، زمان‌بندی و فعال/غیرفعال‌سازی */
export function BannerManager({ items, media }: { items: Banner[]; media: MediaOption[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<number | null>(null);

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
  const currentPlacement = bannerPlacements.find((item) => item.value === placement) ?? bannerPlacements[0];

  const activeCount = items.filter((banner) => banner.active).length;

  const groups = useMemo(
    () =>
      bannerPlacements
        .map((info) => ({ ...info, items: items.filter((banner) => banner.placement === info.value) }))
        .filter((group) => group.items.length > 0),
    [items],
  );

  const scrollToForm = () => {
    document.getElementById("banner-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const startEdit = (banner: Banner) => {
    setEditingId(banner.id);
    setFormError(null);
    reset(toForm(banner));
    scrollToForm();
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormError(null);
    reset(emptyBanner);
  };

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
    setPendingId(banner.id);
    try {
      await apiRequest("/api/admin/banners", {
        method: "PATCH",
        body: { id: banner.id, active: !banner.active },
      });
      router.refresh();
    } catch (error) {
      setRowError(error instanceof ApiError ? error.message : "تغییر وضعیت بنر انجام نشد");
    } finally {
      setPendingId(null);
    }
  };

  const remove = async (banner: Banner) => {
    if (!window.confirm(`بنر «${banner.title}» حذف شود؟`)) return;
    setRowError(null);
    setPendingId(banner.id);
    try {
      await apiRequest(`/api/admin/banners?id=${banner.id}`, { method: "DELETE" });
      if (editingId === banner.id) cancelEdit();
      router.refresh();
    } catch (error) {
      setRowError(error instanceof ApiError ? error.message : "حذف بنر انجام نشد");
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <Card id="banner-form" className="scroll-mt-6 overflow-hidden">
        <CardHeader className="bg-muted/30 border-b">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Megaphone aria-hidden className="size-4" />
                {editingId === null ? "بنر تبلیغاتی جدید" : `ویرایش بنر #${toFaDigits(editingId)}`}
              </CardTitle>
              <CardDescription className="mt-1">
                تصویر را آپلود کنید، جایگاه نمایش را انتخاب کنید و در صورت نیاز بازه تاریخ بگذارید.
              </CardDescription>
            </div>
            <div className="text-muted-foreground flex items-center gap-2 text-xs">
              <span className="bg-background rounded-full border px-2.5 py-1">
                {toFaDigits(items.length)} بنر
              </span>
              <span className="bg-background rounded-full border px-2.5 py-1">
                {toFaDigits(activeCount)} فعال
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
            {formError ? (
              <p
                role="alert"
                className="border-destructive/30 bg-destructive/10 text-destructive rounded-lg border p-3 text-sm"
              >
                {formError}
              </p>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="banner-title" className="text-sm font-medium">
                  عنوان
                </label>
                <Input
                  id="banner-title"
                  placeholder="مثلاً کمپین عطرهای تابستانی"
                  {...register("title")}
                  aria-invalid={Boolean(errors.title)}
                />
                {errors.title ? <p className="text-destructive text-xs">{errors.title.message}</p> : null}
              </div>
              <div className="space-y-1.5">
                <label htmlFor="banner-subtitle" className="text-sm font-medium">
                  زیرعنوان (روی بنر نمایش داده می‌شود)
                </label>
                <Input
                  id="banner-subtitle"
                  placeholder="مثلاً مجموعه تازه رایحه‌های تابستانی با تخفیف ویژه"
                  {...register("subtitle")}
                  aria-invalid={Boolean(errors.subtitle)}
                />
                {errors.subtitle ? <p className="text-destructive text-xs">{errors.subtitle.message}</p> : null}
              </div>
              <div className="space-y-1.5">
                <label htmlFor="banner-cta" className="text-sm font-medium">
                  متن دکمه فراخوان (اختیاری)
                </label>
                <Input
                  id="banner-cta"
                  placeholder="مثلاً مشاهده عطرها"
                  {...register("ctaLabel")}
                  aria-invalid={Boolean(errors.ctaLabel)}
                />
                {errors.ctaLabel ? <p className="text-destructive text-xs">{errors.ctaLabel.message}</p> : null}
              </div>
              <div className="space-y-1.5">
                <label htmlFor="banner-link" className="text-sm font-medium">
                  لینک مقصد (اختیاری)
                </label>
                <Input
                  id="banner-link"
                  dir="ltr"
                  className="text-start"
                  placeholder="/perfumes یا https://example.com"
                  {...register("linkUrl")}
                  aria-invalid={Boolean(errors.linkUrl)}
                />
                {errors.linkUrl ? <p className="text-destructive text-xs">{errors.linkUrl.message}</p> : null}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium">تصویر بنر</span>
                <span className="text-muted-foreground text-xs">
                  پیشنهاد: {currentPlacement.recommendedSize} پیکسل — نسبت {currentPlacement.ratio}
                </span>
              </div>
              <MediaPicker
                variant="dropzone"
                media={media}
                hint={`نسبت پیشنهادی ${currentPlacement.ratio} — JPG، PNG، WebP یا AVIF، حداکثر ۵ مگابایت`}
                onPick={(url) => setValue("imageUrl", url, { shouldDirty: true })}
              />
              {errors.imageUrl ? <p className="text-destructive text-xs">{errors.imageUrl.message}</p> : null}

              <div className="bg-muted relative mt-2 overflow-hidden rounded-2xl border">
                {imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imageUrl} alt="پیش‌نمایش بنر" className="aspect-[3/1] w-full object-cover" />
                ) : (
                  <div className="text-muted-foreground flex aspect-[3/1] flex-col items-center justify-center gap-1 text-xs">
                    <ImageIcon className="size-6" aria-hidden />
                    پیش‌نمایش بنر اینجا نمایش داده می‌شود
                  </div>
                )}
                <span className="text-cocoa absolute start-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium shadow-sm">
                  پیش‌نمایش
                </span>
              </div>

              <details className="text-xs">
                <summary className="text-muted-foreground hover:text-foreground cursor-pointer">
                  یا آدرس تصویر را دستی وارد کنید
                </summary>
                <Input
                  id="banner-image"
                  dir="ltr"
                  className="mt-2 text-start"
                  placeholder="/api/media/....webp"
                  {...register("imageUrl")}
                  aria-invalid={Boolean(errors.imageUrl)}
                />
              </details>
            </div>

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">جایگاه نمایش</legend>
              <div
                role="radiogroup"
                aria-label="جایگاه نمایش بنر"
                className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3"
              >
                {bannerPlacements.map((option) => {
                  const selected = placement === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setValue("placement", option.value, { shouldDirty: true })}
                      className={cn(
                        "rounded-xl border p-3 text-start transition-colors",
                        selected ? "border-primary bg-primary/5 ring-primary ring-1" : "hover:bg-muted/60",
                      )}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium">{option.label}</span>
                        {selected ? <Check className="text-primary size-4 shrink-0" aria-hidden /> : null}
                      </span>
                      <span className="text-muted-foreground mt-1 block text-[11px] leading-5">
                        {option.description}
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.placement ? (
                <p className="text-destructive text-xs">{errors.placement.message}</p>
              ) : null}
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label htmlFor="banner-start" className="text-sm font-medium">
                  تاریخ شروع
                </label>
                <Input id="banner-start" type="date" dir="ltr" {...register("startsAt")} />
                {errors.startsAt ? (
                  <p className="text-destructive text-xs">{errors.startsAt.message}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <label htmlFor="banner-end" className="text-sm font-medium">
                  تاریخ پایان
                </label>
                <Input id="banner-end" type="date" dir="ltr" {...register("endsAt")} />
                {errors.endsAt ? <p className="text-destructive text-xs">{errors.endsAt.message}</p> : null}
              </div>
              <div className="space-y-1.5">
                <label htmlFor="banner-order" className="text-sm font-medium">
                  ترتیب نمایش
                </label>
                <Input
                  id="banner-order"
                  type="number"
                  min={0}
                  {...register("sortOrder", { valueAsNumber: true })}
                />
                {errors.sortOrder ? (
                  <p className="text-destructive text-xs">{errors.sortOrder.message}</p>
                ) : null}
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3">
              <span>
                <span className="block text-sm font-medium">بنر فعال باشد</span>
                <span className="text-muted-foreground block text-xs">
                  فقط بنر فعال و داخل بازه تاریخ در سایت نمایش داده می‌شود.
                </span>
              </span>
              <input
                type="checkbox"
                className="size-4"
                checked={active}
                onChange={(event) => setValue("active", event.target.checked, { shouldDirty: true })}
              />
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" disabled={isSubmitting}>
                {editingId === null ? <UploadCloud aria-hidden /> : <Save aria-hidden />}
                {isSubmitting ? "در حال ذخیره…" : editingId === null ? "ثبت بنر" : "ذخیره تغییرات"}
              </Button>
              {editingId !== null ? (
                <Button type="button" variant="ghost" onClick={cancelEdit}>
                  انصراف
                </Button>
              ) : (
                <span className="text-muted-foreground flex items-center gap-1 text-xs">
                  <Sparkles className="size-3.5" aria-hidden />
                  بنر بلافاصله در جایگاه انتخاب‌شده دیده می‌شود.
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {rowError ? (
        <p role="alert" className="text-destructive text-xs">
          {rowError}
        </p>
      ) : null}

      {items.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <span className="bg-primary/10 text-primary flex size-14 items-center justify-center rounded-2xl">
              <Megaphone className="size-6" aria-hidden />
            </span>
            <div>
              <p className="font-bold">هنوز تبلیغی ثبت نشده است</p>
              <p className="text-muted-foreground mt-1 text-sm">
                اولین بنر را از فرم بالا اضافه کنید تا در صفحه اصلی یا صفحات دیگر نمایش داده شود.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {groups.map((group) => (
            <Card key={group.value}>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
                <div>
                  <CardTitle className="text-base">{group.label}</CardTitle>
                  <CardDescription>{group.description}</CardDescription>
                </div>
                <Badge variant="outline">{toFaDigits(group.items.length)} بنر</Badge>
              </CardHeader>
              <CardContent className="pt-0">
                <ul className="divide-y">
                  {group.items.map((banner) => (
                    <BannerRow
                      key={banner.id}
                      banner={banner}
                      pending={pendingId === banner.id}
                      onEdit={() => startEdit(banner)}
                      onToggle={() => void toggleActive(banner)}
                      onRemove={() => void remove(banner)}
                    />
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <p className="text-muted-foreground text-xs">
        {bannerPlacementLabels["home-top"]}، {bannerPlacementLabels["home-middle"]} و{" "}
        {bannerPlacementLabels["home-bottom"]} در صفحه اصلی نمایش داده می‌شوند؛ بقیه جایگاه‌ها در صفحه‌های عطر
        و مقاله.
      </p>
    </div>
  );
}
