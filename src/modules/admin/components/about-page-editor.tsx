"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { ExternalLink, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { AboutContent } from "@/modules/about/lib/content";
import { aboutPageFormSchema, joinList, toAboutContent, type AboutPageFormInput } from "../lib/schemas";

const emptyRoadmapItem: AboutPageFormInput["roadmap"][number] = {
  phase: "",
  title: "",
  status: "",
  statusVariant: "outline",
  description: "",
};

function toForm(content: AboutContent): AboutPageFormInput {
  return {
    ...content,
    currentStack: joinList(content.currentStack),
    upcomingStack: joinList(content.upcomingStack),
  };
}

/** فرم ویرایش کامل صفحه درباره ما؛ متن‌ها، نقشه راه، فناوری‌ها و سئو */
export function AboutPageEditor({ content }: { content: AboutContent }) {
  const router = useRouter();
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<AboutPageFormInput>({
    resolver: zodResolver(aboutPageFormSchema),
    defaultValues: toForm(content),
  });

  const { fields, append, remove } = useFieldArray({ control, name: "roadmap" });

  const onSubmit = async (values: AboutPageFormInput) => {
    setMessage(null);
    try {
      await apiRequest("/api/admin/pages/about", { method: "PATCH", body: toAboutContent(values) });
      reset(values);
      setMessage({ type: "success", text: "تغییرات صفحه درباره ما ذخیره شد و در سایت نمایش داده می‌شود." });
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, issue] of Object.entries(error.issues)) {
          if (!field.includes(".")) setError(field as keyof AboutPageFormInput, { message: issue });
        }
        setMessage({ type: "error", text: error.message });
        return;
      }
      setMessage({ type: "error", text: "ذخیره تغییرات انجام نشد؛ اتصال خود را بررسی کنید" });
    }
  };

  return (
    <Card>
      <CardHeader className="bg-muted/30 border-b">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base">محتوای صفحه درباره ما</CardTitle>
            <CardDescription className="mt-1">
              هر بخش صفحه /about از همین‌جا ویرایش می‌شود؛ پاراگراف‌های متن معرفی را با یک خط خالی از هم جدا
              کنید.
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/about" target="_blank">
              مشاهده صفحه
              <ExternalLink aria-hidden />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
          {message ? (
            <p
              role={message.type === "error" ? "alert" : "status"}
              className={
                message.type === "error"
                  ? "border-destructive/30 bg-destructive/10 text-destructive rounded-lg border p-3 text-sm"
                  : "border-success/30 bg-success/10 text-success rounded-lg border p-3 text-sm"
              }
            >
              {message.text}
            </p>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="about-badge" className="text-sm font-medium">
                برچسب بالای صفحه
              </label>
              <Input id="about-badge" {...register("badge")} aria-invalid={Boolean(errors.badge)} />
              {errors.badge ? <p className="text-destructive text-xs">{errors.badge.message}</p> : null}
            </div>
            <div className="space-y-1.5">
              <label htmlFor="about-title" className="text-sm font-medium">
                عنوان صفحه
              </label>
              <Input id="about-title" {...register("title")} aria-invalid={Boolean(errors.title)} />
              {errors.title ? <p className="text-destructive text-xs">{errors.title.message}</p> : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="about-intro" className="text-sm font-medium">
              متن معرفی
            </label>
            <Textarea
              id="about-intro"
              rows={6}
              {...register("intro")}
              aria-invalid={Boolean(errors.intro)}
              className="leading-7"
            />
            <p className="text-muted-foreground text-xs">
              هر خط خالی یک پاراگراف تازه می‌سازد؛ برای متن بلند از چند پاراگراف استفاده کنید.
            </p>
            {errors.intro ? <p className="text-destructive text-xs">{errors.intro.message}</p> : null}
          </div>

          <section className="space-y-4" aria-label="نقشه راه">
            <div className="space-y-1.5">
              <label htmlFor="about-roadmap-title" className="text-sm font-medium">
                عنوان بخش نقشه راه
              </label>
              <Input id="about-roadmap-title" {...register("roadmapTitle")} />
              {errors.roadmapTitle ? (
                <p className="text-destructive text-xs">{errors.roadmapTitle.message}</p>
              ) : null}
            </div>

            <div className="space-y-3">
              {fields.map((field, index) => (
                <div key={field.id} className="bg-muted/20 space-y-3 rounded-2xl border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">فاز {index + 1}</p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={`حذف فاز ${index + 1}`}
                      onClick={() => remove(index)}
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium" htmlFor={`about-roadmap-phase-${index}`}>
                        نام فاز
                      </label>
                      <Input
                        id={`about-roadmap-phase-${index}`}
                        placeholder="فاز ۱"
                        {...register(`roadmap.${index}.phase`)}
                      />
                      {errors.roadmap?.[index]?.phase ? (
                        <p className="text-destructive text-xs">{errors.roadmap[index]?.phase?.message}</p>
                      ) : null}
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium" htmlFor={`about-roadmap-title-${index}`}>
                        عنوان
                      </label>
                      <Input
                        id={`about-roadmap-title-${index}`}
                        placeholder="معرفی نت‌ها و عطرها"
                        {...register(`roadmap.${index}.title`)}
                      />
                      {errors.roadmap?.[index]?.title ? (
                        <p className="text-destructive text-xs">{errors.roadmap[index]?.title?.message}</p>
                      ) : null}
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium" htmlFor={`about-roadmap-status-${index}`}>
                        وضعیت
                      </label>
                      <Input
                        id={`about-roadmap-status-${index}`}
                        placeholder="در حال اجرا"
                        {...register(`roadmap.${index}.status`)}
                      />
                      {errors.roadmap?.[index]?.status ? (
                        <p className="text-destructive text-xs">{errors.roadmap[index]?.status?.message}</p>
                      ) : null}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_13rem]">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium" htmlFor={`about-roadmap-description-${index}`}>
                        توضیح
                      </label>
                      <Textarea
                        id={`about-roadmap-description-${index}`}
                        rows={2}
                        {...register(`roadmap.${index}.description`)}
                      />
                      {errors.roadmap?.[index]?.description ? (
                        <p className="text-destructive text-xs">
                          {errors.roadmap[index]?.description?.message}
                        </p>
                      ) : null}
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium" htmlFor={`about-roadmap-variant-${index}`}>
                        سبک نشان
                      </label>
                      <select
                        id={`about-roadmap-variant-${index}`}
                        className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm shadow-xs"
                        {...register(`roadmap.${index}.statusVariant`)}
                      >
                        <option value="secondary">خاکستری — در حال اجرا</option>
                        <option value="default">پررنگ — به‌زودی</option>
                        <option value="outline">خط‌دار — برنامه‌ریزی‌شده</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={fields.length >= 8}
              onClick={() => append(emptyRoadmapItem)}
            >
              <Plus aria-hidden />
              افزودن فاز
            </Button>
          </section>

          <section className="space-y-4" aria-label="زیرساخت فنی">
            <div className="space-y-1.5">
              <label htmlFor="about-tech-title" className="text-sm font-medium">
                عنوان بخش فناوری‌ها
              </label>
              <Input id="about-tech-title" {...register("techTitle")} />
              {errors.techTitle ? (
                <p className="text-destructive text-xs">{errors.techTitle.message}</p>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="about-current-note" className="text-sm font-medium">
                  توضیح فناوری‌های فعلی
                </label>
                <Input id="about-current-note" {...register("currentStackNote")} />
                {errors.currentStackNote ? (
                  <p className="text-destructive text-xs">{errors.currentStackNote.message}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <label htmlFor="about-current-stack" className="text-sm font-medium">
                  فهرست فناوری‌های فعلی
                </label>
                <Input
                  id="about-current-stack"
                  dir="ltr"
                  className="text-start"
                  {...register("currentStack")}
                />
                <p className="text-muted-foreground text-xs">نام‌ها را با ویرگول از هم جدا کنید.</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="about-upcoming-note" className="text-sm font-medium">
                  توضیح فناوری‌های آینده
                </label>
                <Input id="about-upcoming-note" {...register("upcomingStackNote")} />
                {errors.upcomingStackNote ? (
                  <p className="text-destructive text-xs">{errors.upcomingStackNote.message}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <label htmlFor="about-upcoming-stack" className="text-sm font-medium">
                  فهرست فناوری‌های آینده
                </label>
                <Input
                  id="about-upcoming-stack"
                  dir="ltr"
                  className="text-start"
                  {...register("upcomingStack")}
                />
                <p className="text-muted-foreground text-xs">نام‌ها را با ویرگول از هم جدا کنید.</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="about-upcoming-footnote" className="text-sm font-medium">
                پانویس فناوری‌های آینده
              </label>
              <Input id="about-upcoming-footnote" {...register("upcomingNote")} />
              {errors.upcomingNote ? (
                <p className="text-destructive text-xs">{errors.upcomingNote.message}</p>
              ) : null}
            </div>
          </section>

          <section className="space-y-4" aria-label="بخش نظرات">
            <div className="grid gap-4 sm:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
              <div className="space-y-1.5">
                <label htmlFor="about-feedback-title" className="text-sm font-medium">
                  عنوان بخش نظر شما
                </label>
                <Input id="about-feedback-title" {...register("feedbackTitle")} />
                {errors.feedbackTitle ? (
                  <p className="text-destructive text-xs">{errors.feedbackTitle.message}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <label htmlFor="about-feedback-description" className="text-sm font-medium">
                  توضیح بخش نظر شما
                </label>
                <Textarea id="about-feedback-description" rows={2} {...register("feedbackDescription")} />
                {errors.feedbackDescription ? (
                  <p className="text-destructive text-xs">{errors.feedbackDescription.message}</p>
                ) : null}
              </div>
            </div>
          </section>

          <section className="space-y-4" aria-label="تنظیمات سئو">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="about-seo-title" className="text-sm font-medium">
                  عنوان سئو
                </label>
                <Input id="about-seo-title" maxLength={70} {...register("seoTitle")} />
                <p className="text-muted-foreground text-xs">خالی بگذارید تا «درباره ما» استفاده شود.</p>
                {errors.seoTitle ? (
                  <p className="text-destructive text-xs">{errors.seoTitle.message}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <label htmlFor="about-seo-description" className="text-sm font-medium">
                  توضیح سئو
                </label>
                <Textarea
                  id="about-seo-description"
                  rows={2}
                  maxLength={160}
                  {...register("seoDescription")}
                />
                <p className="text-muted-foreground text-xs">
                  خالی بگذارید تا توضیح پیش‌فرض سایت استفاده شود.
                </p>
                {errors.seoDescription ? (
                  <p className="text-destructive text-xs">{errors.seoDescription.message}</p>
                ) : null}
              </div>
            </div>
          </section>

          <div className="flex flex-wrap items-center gap-3 border-t pt-5">
            <Button type="submit" disabled={isSubmitting}>
              <Save aria-hidden />
              {isSubmitting ? "در حال ذخیره…" : "ذخیره تغییرات"}
            </Button>
            <span className="text-muted-foreground text-xs">
              بعد از ذخیره، صفحه /about بلافاصله به‌روز می‌شود.
            </span>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
