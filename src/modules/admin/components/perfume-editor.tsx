"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Eye, Save, Send, Trash2 } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { concentrationLabels, genderLabels, seasonLabels, toFaDigits } from "@/lib/format";
import { ApiError, apiRequest } from "@/lib/api-client";
import { fragranceFamilies } from "@/modules/notes/data/families";
import type { Concentration, PerfumeGender, Season } from "@/types/common";
import { MediaPicker, type MediaOption } from "./media-picker";
import { perfumeFormSchema, type PerfumeFormInput } from "../lib/schemas";

interface PerfumeEditorProps {
  mode: "create" | "edit";
  initial: PerfumeFormInput;
  media: MediaOption[];
}

const seasonOptions = Object.keys(seasonLabels) as Season[];

function Field({
  label,
  htmlFor,
  error,
  hint,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-destructive text-xs">{error}</p>
      ) : hint ? (
        <p className="text-muted-foreground text-xs">{hint}</p>
      ) : null}
    </div>
  );
}

/** فرم «اطلاعات هر عطر» با چرخه پیش‌نویس ← پیش‌نمایش ← انتشار */
export function PerfumeEditor({ mode, initial, media }: PerfumeEditorProps) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<PerfumeFormInput>({
    resolver: zodResolver(perfumeFormSchema),
    defaultValues: initial,
  });

  const familyId = useWatch({ control, name: "familyId" });
  const gender = useWatch({ control, name: "gender" });
  const concentration = useWatch({ control, name: "concentration" });
  const seasons = useWatch({ control, name: "seasons" }) ?? [];
  const featured = useWatch({ control, name: "featured" });
  const image = useWatch({ control, name: "image" }) ?? "";

  const submitWithStatus = (status: "draft" | "published") =>
    handleSubmit(async (values) => {
      setFormError(null);
      try {
        const body = { ...values, status };
        if (mode === "create") {
          await apiRequest("/api/admin/perfumes", { method: "POST", body });
        } else {
          await apiRequest(`/api/admin/perfumes/${initial.slug}`, { method: "PATCH", body });
        }
        router.push("/admin/perfumes");
        router.refresh();
      } catch (error) {
        if (error instanceof ApiError) {
          for (const [field, message] of Object.entries(error.issues)) {
            setError(field as keyof PerfumeFormInput, { message });
          }
          setFormError(error.message);
          return;
        }
        setFormError("ذخیره عطر انجام نشد؛ اتصال خود را بررسی کنید");
      }
    })();

  const remove = async () => {
    if (mode !== "edit") return;
    if (!window.confirm(`عطر «${initial.name}» و همه نظرهایش حذف شود؟ این کار برگشت‌پذیر نیست.`)) return;

    setDeleting(true);
    setFormError(null);
    try {
      await apiRequest(`/api/admin/perfumes/${initial.slug}`, { method: "DELETE" });
      router.push("/admin/perfumes");
      router.refresh();
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "حذف عطر انجام نشد");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <form
      className="space-y-6"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submitWithStatus("draft");
      }}
    >
      {formError ? (
        <p role="alert" className="border-destructive/30 bg-destructive/10 text-destructive rounded-lg border p-3 text-sm">
          {formError}
        </p>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">اطلاعات پایه عطر</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="نام عطر" htmlFor="perfume-name" error={errors.name?.message}>
            <Input id="perfume-name" {...register("name")} aria-invalid={Boolean(errors.name)} />
          </Field>
          <Field label="نام انگلیسی" htmlFor="perfume-english-name" error={errors.englishName?.message}>
            <Input
              id="perfume-english-name"
              dir="ltr"
              className="text-start"
              {...register("englishName")}
              aria-invalid={Boolean(errors.englishName)}
            />
          </Field>
          <Field label="برند" htmlFor="perfume-brand" error={errors.brand?.message}>
            <Input id="perfume-brand" {...register("brand")} aria-invalid={Boolean(errors.brand)} />
          </Field>
          <Field label="برند (انگلیسی)" htmlFor="perfume-english-brand" error={errors.englishBrand?.message}>
            <Input
              id="perfume-english-brand"
              dir="ltr"
              className="text-start"
              {...register("englishBrand")}
              aria-invalid={Boolean(errors.englishBrand)}
            />
          </Field>
          <Field label="گروه بویایی (خانواده)" htmlFor="perfume-family" error={errors.familyId?.message}>
            <Select
              value={familyId}
              onValueChange={(value) =>
                setValue("familyId", value as PerfumeFormInput["familyId"], {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
            >
              <SelectTrigger id="perfume-family" className="w-full">
                <SelectValue placeholder="انتخاب خانواده" />
              </SelectTrigger>
              <SelectContent>
                {fragranceFamilies.map((family) => (
                  <SelectItem key={family.id} value={family.id}>
                    {family.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="جنسیت" htmlFor="perfume-gender" error={errors.gender?.message}>
            <Select
              value={gender}
              onValueChange={(value) =>
                setValue("gender", value as PerfumeGender, { shouldValidate: true, shouldDirty: true })
              }
            >
              <SelectTrigger id="perfume-gender" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(genderLabels) as PerfumeGender[]).map((value) => (
                  <SelectItem key={value} value={value}>
                    {genderLabels[value]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="غلظت" htmlFor="perfume-concentration" error={errors.concentration?.message}>
            <Select
              value={concentration}
              onValueChange={(value) =>
                setValue("concentration", value as Concentration, { shouldValidate: true, shouldDirty: true })
              }
            >
              <SelectTrigger id="perfume-concentration" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(concentrationLabels) as Concentration[]).map((value) => (
                  <SelectItem key={value} value={value}>
                    {concentrationLabels[value]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="سال تولید" htmlFor="perfume-year" error={errors.year?.message}>
            <Input
              id="perfume-year"
              type="number"
              inputMode="numeric"
              min={1900}
              max={2100}
              {...register("year", { valueAsNumber: true })}
              aria-invalid={Boolean(errors.year)}
            />
          </Field>
          <Field label="عطرساز" htmlFor="perfume-perfumer" error={errors.perfumer?.message} hint="اختیاری">
            <Input id="perfume-perfumer" {...register("perfumer")} />
          </Field>
          <Field label="حجم‌ها" htmlFor="perfume-volumes" error={errors.volumes?.message} hint="با ویرگول جدا کنید؛ مثلاً ۵۰، ۱۰۰">
            <Input id="perfume-volumes" {...register("volumes")} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">توضیحات</CardTitle>
        </CardHeader>
        <CardContent>
          <Field label="معرفی عطر" htmlFor="perfume-description" error={errors.description?.message}>
            <Textarea
              id="perfume-description"
              rows={5}
              {...register("description")}
              aria-invalid={Boolean(errors.description)}
            />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">هرم رایحه</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <Field label="نت‌های ابتدایی" htmlFor="perfume-top" error={errors.topNotes?.message}>
            <Textarea id="perfume-top" rows={3} placeholder="ترنج، نعناع" {...register("topNotes")} />
          </Field>
          <Field label="نت‌های میانی" htmlFor="perfume-heart" error={errors.heartNotes?.message}>
            <Textarea id="perfume-heart" rows={3} placeholder="گل رز، یاس" {...register("heartNotes")} />
          </Field>
          <Field label="نت‌های پایانی" htmlFor="perfume-base" error={errors.baseNotes?.message}>
            <Textarea id="perfume-base" rows={3} placeholder="مشک، عود" {...register("baseNotes")} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">ویژگی‌ها</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="ماندگاری (۱ تا ۱۰)" htmlFor="perfume-longevity" error={errors.longevity?.message}>
              <Input
                id="perfume-longevity"
                type="number"
                min={1}
                max={10}
                {...register("longevity", { valueAsNumber: true })}
              />
            </Field>
            <Field label="پخش بو (۱ تا ۱۰)" htmlFor="perfume-sillage" error={errors.sillage?.message}>
              <Input
                id="perfume-sillage"
                type="number"
                min={1}
                max={10}
                {...register("sillage", { valueAsNumber: true })}
              />
            </Field>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">فصل مناسب</legend>
            <div className="flex flex-wrap gap-2">
              {seasonOptions.map((season) => {
                const active = seasons.includes(season);
                return (
                  <button
                    key={season}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setValue(
                        "seasons",
                        active ? seasons.filter((item) => item !== season) : [...seasons, season],
                        { shouldValidate: true, shouldDirty: true },
                      )
                    }
                    className={cn(
                      "rounded-full border px-3 py-1 text-sm transition-colors",
                      active ? "bg-primary text-primary-foreground border-primary" : "hover:bg-muted",
                    )}
                  >
                    {seasonLabels[season]}
                  </button>
                );
              })}
            </div>
            {errors.seasons ? <p className="text-destructive text-xs">{errors.seasons.message}</p> : null}
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="مناسبت‌ها" htmlFor="perfume-occasions" error={errors.occasions?.message} hint="مثلاً روزانه، مجلسی">
              <Input id="perfume-occasions" {...register("occasions")} />
            </Field>
            <Field label="تگ‌ها" htmlFor="perfume-tags" error={errors.tags?.message} hint="برای جست‌وجو و فیلترهای آینده">
              <Input id="perfume-tags" {...register("tags")} />
            </Field>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">تصویر و سئو</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field
            label="آدرس تصویر شاخص"
            htmlFor="perfume-image"
            error={errors.image?.message}
            hint="مسیر داخلی مثل /perfumes/dior-sauvage.webp یا فایل کتابخانه رسانه"
          >
            <Input
              id="perfume-image"
              dir="ltr"
              className="text-start"
              {...register("image")}
              aria-invalid={Boolean(errors.image)}
            />
          </Field>
          <MediaPicker media={media} onPick={(url) => setValue("image", url, { shouldDirty: true })} />
          {image ? (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image}
                alt="پیش‌نمایش تصویر عطر"
                className="size-16 shrink-0 rounded-lg border object-cover"
              />
              <p className="text-muted-foreground truncate text-xs" dir="ltr">
                {image}
              </p>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="اسلاگ" htmlFor="perfume-slug" error={errors.slug?.message} hint="خالی بگذارید تا خودکار ساخته شود">
              <Input
                id="perfume-slug"
                dir="ltr"
                className="text-start"
                disabled={mode === "edit"}
                {...register("slug")}
              />
            </Field>
            <Field label="عنوان سئو" htmlFor="perfume-seo-title" error={errors.seoTitle?.message}>
              <Input id="perfume-seo-title" {...register("seoTitle")} />
            </Field>
          </div>
          <Field
            label="توضیحات متا"
            htmlFor="perfume-seo-description"
            error={errors.seoDescription?.message}
            hint="حداکثر ۱۶۰ حرف؛ در نتایج گوگل نمایش داده می‌شود"
          >
            <Textarea id="perfume-seo-description" rows={2} {...register("seoDescription")} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">وضعیت انتشار</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-current"
              checked={featured}
              onChange={(event) => setValue("featured", event.target.checked, { shouldDirty: true })}
            />
            نمایش در «عطرهای شاخص» صفحه اصلی
          </label>
          <p className="text-muted-foreground text-xs">
            پیش‌نویس در سایت دیده نمی‌شود؛ با «انتشار» در فهرست عطرها و صفحه اصلی نمایش داده می‌شود.
          </p>
        </CardContent>
      </Card>

      <div className="bg-background/95 sticky bottom-0 flex flex-wrap items-center gap-2 border-t py-3 backdrop-blur">
        <Button type="submit" variant="outline" disabled={isSubmitting || deleting}>
          <Save aria-hidden />
          {isSubmitting ? "در حال ذخیره…" : "ذخیره پیش‌نویس"}
        </Button>
        <Button type="button" disabled={isSubmitting || deleting} onClick={() => void submitWithStatus("published")}>
          <Send aria-hidden />
          انتشار
        </Button>
        {mode === "edit" ? (
          <>
            <Button type="button" variant="ghost" asChild>
              <Link href={`/admin/perfumes/${initial.slug}/preview`}>
                <Eye aria-hidden />
                پیش‌نمایش
              </Link>
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="ms-auto"
              disabled={deleting}
              onClick={() => void remove()}
            >
              <Trash2 aria-hidden />
              {deleting ? "در حال حذف…" : "حذف عطر"}
            </Button>
          </>
        ) : null}
        {isDirty ? (
          <span className="text-muted-foreground text-xs tabular-nums">تغییرات ذخیره‌نشده</span>
        ) : (
          <span className="text-muted-foreground text-xs">{toFaDigits(initial.year)} · آماده ویرایش</span>
        )}
      </div>
    </form>
  );
}
