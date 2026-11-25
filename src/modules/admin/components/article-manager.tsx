"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Eye, FileText, Save, Send, Trash2, Undo2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { Article } from "@backend/repositories/articles";
import { MediaPicker, type MediaOption } from "./media-picker";
import { articleSchema, type ArticleFormInput } from "../lib/schemas";

const emptyArticle: ArticleFormInput = {
  slug: "",
  title: "",
  excerpt: "",
  body: "",
  coverImage: "",
  status: "draft",
};

function toForm(article: Article): ArticleFormInput {
  return {
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    body: article.body,
    coverImage: article.coverImage ?? "",
    status: article.status,
  };
}

/** نوشتن، پیش‌نویس، انتشار و حذف مقالات */
export function ArticleManager({ items, media }: { items: Article[]; media: MediaOption[] }) {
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
  } = useForm<ArticleFormInput>({ resolver: zodResolver(articleSchema), defaultValues: emptyArticle });

  const coverImage = useWatch({ control, name: "coverImage" }) ?? "";

  const submitWithStatus = (status: "draft" | "published") =>
    handleSubmit(async (values) => {
      setFormError(null);
      try {
        const body = { ...values, status };
        if (editingId === null) {
          await apiRequest("/api/admin/articles", { method: "POST", body });
        } else {
          await apiRequest("/api/admin/articles", { method: "PATCH", body: { id: editingId, ...body } });
        }
        setEditingId(null);
        reset(emptyArticle);
        router.refresh();
      } catch (error) {
        if (error instanceof ApiError) {
          for (const [field, message] of Object.entries(error.issues)) {
            setError(field as keyof ArticleFormInput, { message });
          }
          setFormError(error.message);
          return;
        }
        setFormError("ذخیره مقاله انجام نشد؛ اتصال خود را بررسی کنید");
      }
    })();

  const startEdit = (article: Article) => {
    setEditingId(article.id);
    reset(toForm(article));
  };

  const toggleStatus = async (article: Article) => {
    setRowError(null);
    try {
      await apiRequest("/api/admin/articles", {
        method: "PATCH",
        body: { id: article.id, status: article.status === "published" ? "draft" : "published" },
      });
      router.refresh();
    } catch (error) {
      setRowError(error instanceof ApiError ? error.message : "تغییر وضعیت مقاله انجام نشد");
    }
  };

  const remove = async (article: Article) => {
    if (!window.confirm(`مقاله «${article.title}» حذف شود؟`)) return;
    setRowError(null);
    try {
      await apiRequest(`/api/admin/articles?id=${article.id}`, { method: "DELETE" });
      if (editingId === article.id) {
        setEditingId(null);
        reset(emptyArticle);
      }
      router.refresh();
    } catch (error) {
      setRowError(error instanceof ApiError ? error.message : "حذف مقاله انجام نشد");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText aria-hidden className="size-4" />
            {editingId === null ? "مقاله جدید" : "ویرایش مقاله"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void submitWithStatus("draft");
            }}
            className="space-y-4"
            noValidate
          >
            {formError ? (
              <p role="alert" className="border-destructive/30 bg-destructive/10 text-destructive rounded-lg border p-3 text-sm">
                {formError}
              </p>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="article-title" className="text-sm font-medium">
                  عنوان
                </label>
                <Input id="article-title" {...register("title")} aria-invalid={Boolean(errors.title)} />
                {errors.title ? <p className="text-destructive text-xs">{errors.title.message}</p> : null}
              </div>
              <div className="space-y-1.5">
                <label htmlFor="article-slug" className="text-sm font-medium">
                  اسلاگ
                </label>
                <Input
                  id="article-slug"
                  dir="ltr"
                  className="text-start"
                  placeholder="how-to-choose-perfume"
                  {...register("slug")}
                  aria-invalid={Boolean(errors.slug)}
                />
                {errors.slug ? <p className="text-destructive text-xs">{errors.slug.message}</p> : null}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="article-excerpt" className="text-sm font-medium">
                خلاصه
              </label>
              <Textarea id="article-excerpt" rows={2} {...register("excerpt")} />
              {errors.excerpt ? <p className="text-destructive text-xs">{errors.excerpt.message}</p> : null}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="article-body" className="text-sm font-medium">
                متن مقاله
              </label>
              <Textarea id="article-body" rows={10} {...register("body")} />
              {errors.body ? <p className="text-destructive text-xs">{errors.body.message}</p> : null}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="article-cover" className="text-sm font-medium">
                تصویر کاور
              </label>
              <Input id="article-cover" dir="ltr" className="text-start" {...register("coverImage")} />
              <MediaPicker media={media} onPick={(url) => setValue("coverImage", url, { shouldDirty: true })} />
              {coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={coverImage} alt="پیش‌نمایش کاور" className="h-28 w-full rounded-xl border object-cover" />
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" variant="outline" disabled={isSubmitting}>
                <Save aria-hidden />
                ذخیره پیش‌نویس
              </Button>
              <Button type="button" disabled={isSubmitting} onClick={() => void submitWithStatus("published")}>
                <Send aria-hidden />
                انتشار
              </Button>
              {editingId !== null ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setEditingId(null);
                    reset(emptyArticle);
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
          <CardTitle className="text-base">مقالات ({items.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {rowError ? (
            <p role="alert" className="text-destructive mb-3 text-xs">
              {rowError}
            </p>
          ) : null}
          {items.length === 0 ? (
            <p className="text-muted-foreground text-sm">هنوز مقاله‌ای نوشته نشده است.</p>
          ) : (
            <ul className="divide-y">
              {items.map((article) => (
                <li key={article.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{article.title}</p>
                    <p dir="ltr" className="text-muted-foreground truncate text-start text-xs">
                      /articles/{article.slug}
                    </p>
                  </div>
                  {article.status === "published" ? (
                    <Badge variant="secondary">منتشرشده</Badge>
                  ) : (
                    <Badge variant="outline" className="border-amber-500/50 text-amber-700 dark:text-amber-400">
                      پیش‌نویس
                    </Badge>
                  )}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {article.status === "published" ? (
                      <Button size="icon-xs" variant="ghost" asChild aria-label="مشاهده مقاله">
                        <Link href={`/articles/${article.slug}`} target="_blank">
                          <Eye aria-hidden />
                        </Link>
                      </Button>
                    ) : null}
                    <Button size="xs" variant="outline" onClick={() => startEdit(article)}>
                      ویرایش
                    </Button>
                    <Button size="xs" variant="ghost" onClick={() => void toggleStatus(article)}>
                      {article.status === "published" ? <Undo2 aria-hidden /> : <Send aria-hidden />}
                      {article.status === "published" ? "پیش‌نویس" : "انتشار"}
                    </Button>
                    <Button
                      size="icon-xs"
                      variant="destructive"
                      aria-label={`حذف ${article.title}`}
                      onClick={() => void remove(article)}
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
