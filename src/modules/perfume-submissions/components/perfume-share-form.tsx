"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CirclePlus, ImagePlus, Info, RefreshCw, Send, Trash2, TriangleAlert } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { concentrationLabels, genderLabels, toFaDigits } from "@/lib/format";
import { fragranceFamilies } from "@/modules/notes/data/families";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { Concentration, PerfumeGender } from "@/types/common";
import { perfumeSubmissionSchema, validatePhoto, type PerfumeSubmissionInput } from "../lib/schema";
import { SubmissionPreview } from "./submission-preview";

const MAX_DESCRIPTION = 1000;
const MAX_EXPERIENCE = 1500;

const genderOptions = Object.entries(genderLabels) as [PerfumeGender, string][];
const concentrationOptions = Object.entries(concentrationLabels) as [Concentration, string][];

type SelectedPhoto = { file: File; url: string };

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-destructive text-xs">
      {message}
    </p>
  );
}

/**
 * فرم معرفی عطر — اطلاعات در دیتابیس ذخیره و عکس (در صورت وجود) روی سرور نگه‌داری می‌شود.
 * معرفی پس از تأیید مدیر در پنل مدیریت منتشر می‌شود.
 */
export function PerfumeShareForm() {
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<SelectedPhoto | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const photoUrlRef = useRef<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PerfumeSubmissionInput>({
    resolver: zodResolver(perfumeSubmissionSchema),
    defaultValues: {
      name: "",
      brand: "",
      year: "",
      description: "",
      experience: "",
      authorName: "",
    },
  });

  const values = useWatch({ control });
  const descriptionLength = values.description?.length ?? 0;
  const experienceLength = values.experience?.length ?? 0;

  useEffect(() => {
    return () => {
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
    };
  }, []);

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // مقدار input پاک می‌شود تا انتخاب دوباره همان فایل هم رویداد change بدهد
    event.target.value = "";

    const error = validatePhoto(file);
    if (error) {
      setPhotoError(error);
      return;
    }

    setPhotoError(null);
    if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
    const url = URL.createObjectURL(file);
    photoUrlRef.current = url;
    setPhoto({ file, url });
  };

  const removePhoto = () => {
    if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
    photoUrlRef.current = null;
    setPhoto(null);
    setPhotoError(null);
  };

  const onSubmit = async (values: PerfumeSubmissionInput) => {
    setFormError(null);
    setSubmitted(false);

    const formData = new FormData();
    formData.set("payload", JSON.stringify(values));
    if (photo) formData.set("photo", photo.file);

    try {
      await apiRequest("/api/perfume-submissions", { method: "POST", body: formData });
      setSubmitted(true);
      reset();
      setPhoto(null);
      setPhotoError(null);
    } catch (error) {
      if (error instanceof ApiError) {
        const photoMessage = error.issues.photo;
        if (photoMessage) setPhotoError(photoMessage);
        setFormError(error.message);
        return;
      }
      setFormError("ثبت معرفی انجام نشد؛ اتصال خود را بررسی کنید");
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
      <Card>
        <CardHeader className="flex items-center gap-3">
          <span className="from-brand-from to-brand-to flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br text-white">
            <CirclePlus className="size-5" aria-hidden />
          </span>
          <div className="flex-1">
            <CardTitle className="text-base">مشخصات عطر</CardTitle>
            <p className="text-muted-foreground mt-1 text-xs">هرچه دقیق‌تر بنویسید، معرفی مفیدتری می‌شود.</p>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {submitted ? (
            <div
              role="status"
              className="border-success/40 bg-success/10 text-success flex items-start gap-2 rounded-lg border p-3 text-sm"
            >
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
              <div className="space-y-1">
                <p className="font-medium">معرفی شما ثبت شد.</p>
                <p className="text-success/90 text-xs leading-5">
                  پس از بررسی در پنل مدیریت منتشر می‌شود. ممنون که اطلس رایحه را کامل‌تر می‌کنید.
                </p>
              </div>
            </div>
          ) : null}

          {formError ? (
            <p
              role="alert"
              className="border-destructive/30 bg-destructive/10 text-destructive flex items-start gap-2 rounded-lg border p-3 text-sm"
            >
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              {formError}
            </p>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="share-name" className="text-sm font-medium">
                  نام عطر
                </label>
                <Input
                  id="share-name"
                  placeholder="مثلاً عود وود"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "share-name-error" : undefined}
                  {...register("name")}
                />
                <FieldError id="share-name-error" message={errors.name?.message} />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="share-brand" className="text-sm font-medium">
                  برند
                </label>
                <Input
                  id="share-brand"
                  placeholder="مثلاً تام فورد"
                  aria-invalid={Boolean(errors.brand)}
                  aria-describedby={errors.brand ? "share-brand-error" : undefined}
                  {...register("brand")}
                />
                <FieldError id="share-brand-error" message={errors.brand?.message} />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="share-family" className="text-sm font-medium">
                  خانواده رایحه
                </label>
                <Controller
                  control={control}
                  name="familyId"
                  render={({ field }) => (
                    <Select value={field.value ?? ""} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="share-family"
                        className="w-full"
                        aria-invalid={Boolean(errors.familyId)}
                        aria-describedby={errors.familyId ? "share-family-error" : undefined}
                      >
                        <SelectValue placeholder="انتخاب کنید" />
                      </SelectTrigger>
                      <SelectContent>
                        {fragranceFamilies.map((family) => (
                          <SelectItem key={family.id} value={family.id}>
                            {family.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError id="share-family-error" message={errors.familyId?.message} />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="share-gender" className="text-sm font-medium">
                  جنسیت
                </label>
                <Controller
                  control={control}
                  name="gender"
                  render={({ field }) => (
                    <Select value={field.value ?? ""} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="share-gender"
                        className="w-full"
                        aria-invalid={Boolean(errors.gender)}
                        aria-describedby={errors.gender ? "share-gender-error" : undefined}
                      >
                        <SelectValue placeholder="انتخاب کنید" />
                      </SelectTrigger>
                      <SelectContent>
                        {genderOptions.map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError id="share-gender-error" message={errors.gender?.message} />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="share-concentration" className="text-sm font-medium">
                  غلظت
                </label>
                <Controller
                  control={control}
                  name="concentration"
                  render={({ field }) => (
                    <Select value={field.value ?? ""} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="share-concentration"
                        className="w-full"
                        aria-invalid={Boolean(errors.concentration)}
                        aria-describedby={errors.concentration ? "share-concentration-error" : undefined}
                      >
                        <SelectValue placeholder="انتخاب کنید" />
                      </SelectTrigger>
                      <SelectContent>
                        {concentrationOptions.map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError id="share-concentration-error" message={errors.concentration?.message} />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="share-year" className="text-sm font-medium">
                  سال عرضه <span className="text-muted-foreground font-normal">(اختیاری)</span>
                </label>
                <Input
                  id="share-year"
                  inputMode="numeric"
                  dir="ltr"
                  maxLength={4}
                  placeholder="2015"
                  className="text-start"
                  aria-invalid={Boolean(errors.year)}
                  aria-describedby={errors.year ? "share-year-error" : undefined}
                  {...register("year")}
                />
                <FieldError id="share-year-error" message={errors.year?.message} />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-sm font-medium">
                عکس عطر <span className="text-muted-foreground font-normal">(اختیاری)</span>
              </span>

              <input
                ref={photoInputRef}
                id="share-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="peer sr-only"
                aria-describedby={photoError ? "share-photo-error" : photo ? undefined : "share-photo-hint"}
                onChange={handlePhotoChange}
              />

              {photo ? (
                <div className="border-border flex items-center gap-3 rounded-lg border p-2">
                  <span
                    role="img"
                    aria-label={`پیش‌نمایش عکس ${photo.file.name}`}
                    className="size-12 shrink-0 rounded-md bg-cover bg-center"
                    style={{ backgroundImage: `url("${photo.url}")` }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{photo.file.name}</p>
                    <p className="text-muted-foreground text-xs">
                      {toFaDigits(Math.max(1, Math.round(photo.file.size / 1024)))} کیلوبایت
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => photoInputRef.current?.click()}
                  >
                    <RefreshCw aria-hidden />
                    تغییر
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={removePhoto}>
                    <Trash2 aria-hidden />
                    حذف
                  </Button>
                </div>
              ) : (
                <label
                  htmlFor="share-photo"
                  className={cn(
                    "border-input hover:bg-muted/50 peer-focus-visible:border-ring peer-focus-visible:ring-ring/50 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-6 text-center transition-colors peer-focus-visible:ring-3",
                    photoError && "border-destructive",
                  )}
                >
                  <ImagePlus className="text-muted-foreground size-6" aria-hidden />
                  <span className="text-sm font-medium">انتخاب عکس از دستگاه</span>
                  <span id="share-photo-hint" className="text-muted-foreground text-xs">
                    JPG، PNG، WebP یا AVIF — حداکثر ۵ مگابایت
                  </span>
                </label>
              )}

              <FieldError id="share-photo-error" message={photoError ?? undefined} />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="share-description" className="text-sm font-medium">
                  توضیحات عطر
                </label>
                <span
                  className={cn(
                    "text-xs tabular-nums",
                    descriptionLength > MAX_DESCRIPTION ? "text-destructive" : "text-muted-foreground",
                  )}
                >
                  {toFaDigits(descriptionLength)} / {toFaDigits(MAX_DESCRIPTION)}
                </span>
              </div>
              <Textarea
                id="share-description"
                rows={4}
                placeholder="این عطر چه رایحه‌ای دارد و چه چیزی آن را خاص می‌کند؟"
                aria-invalid={Boolean(errors.description)}
                aria-describedby={errors.description ? "share-description-error" : "share-description-hint"}
                {...register("description")}
              />
              {errors.description ? (
                <FieldError id="share-description-error" message={errors.description.message} />
              ) : (
                <p id="share-description-hint" className="text-muted-foreground text-xs">
                  بین ۲۰ تا ۱۰۰۰ حرف
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="share-experience" className="text-sm font-medium">
                  تجربه شخصی شما
                </label>
                <span
                  className={cn(
                    "text-xs tabular-nums",
                    experienceLength > MAX_EXPERIENCE ? "text-destructive" : "text-muted-foreground",
                  )}
                >
                  {toFaDigits(experienceLength)} / {toFaDigits(MAX_EXPERIENCE)}
                </span>
              </div>
              <Textarea
                id="share-experience"
                rows={5}
                placeholder="از ماندگاری، پراکندگی و حال‌وهوای این عطر روی پوست خودتان بنویسید…"
                aria-invalid={Boolean(errors.experience)}
                aria-describedby={errors.experience ? "share-experience-error" : "share-experience-hint"}
                {...register("experience")}
              />
              {errors.experience ? (
                <FieldError id="share-experience-error" message={errors.experience.message} />
              ) : (
                <p id="share-experience-hint" className="text-muted-foreground text-xs">
                  بین ۳۰ تا ۱۵۰۰ حرف
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="share-author" className="text-sm font-medium">
                نام شما <span className="text-muted-foreground font-normal">(اختیاری)</span>
              </label>
              <Input
                id="share-author"
                autoComplete="name"
                placeholder="مثلاً سارا"
                aria-invalid={Boolean(errors.authorName)}
                aria-describedby={errors.authorName ? "share-author-error" : undefined}
                {...register("authorName")}
              />
              <FieldError id="share-author-error" message={errors.authorName?.message} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5">
              <p className="text-muted-foreground text-xs">معرفی‌ها پس از تأیید مدیر منتشر می‌شوند.</p>
              <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
                <Send aria-hidden />
                {isSubmitting ? "در حال ارسال…" : "ثبت معرفی"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <aside className="space-y-4 lg:sticky lg:top-24" aria-label="پیش‌نمایش معرفی">
        <div>
          <h2 className="text-lg font-black">پیش‌نمایش</h2>
          <p className="text-muted-foreground mt-1 text-xs">همان‌طور که بقیه می‌بینند.</p>
        </div>

        <SubmissionPreview values={values} photoUrl={photo?.url} />

        <Card>
          <CardContent className="space-y-2 p-4">
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <Info className="size-4" aria-hidden />
              چند نکته برای معرفی بهتر
            </p>
            <ul className="text-muted-foreground list-disc space-y-1 ps-5 text-xs leading-5">
              <li>تجربه واقعی خودتان از بو، ماندگاری و پراکندگی را بنویسید.</li>
              <li>بنویسید این عطر برای چه فصل و موقعیتی مناسب است.</li>
              <li>عکس روشن و بدون لوگو یا تبلیغات بگذارید.</li>
            </ul>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}
