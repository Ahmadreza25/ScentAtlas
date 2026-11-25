import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { concentrationLabels, genderLabels, seasonLabels, toFaDigits } from "@/lib/format";
import { AdminSkeleton } from "@/modules/admin/components/admin-skeleton";
import { PublishButton } from "@/modules/admin/components/publish-button";
import { WorkflowStrip } from "@/modules/admin/components/workflow-strip";
import { requireAdminPage } from "@/modules/admin/lib/page-guard";
import { getAdminPerfume } from "@backend/repositories/admin-perfumes";
import { PerfumeVisual } from "@/modules/perfumes/components/perfume-visual";
import { getPerfumeBySlug } from "@backend/repositories/perfumes";

export const metadata: Metadata = {
  title: "پیش‌نمایش عطر",
  robots: { index: false, follow: false },
};

type PageProps = { params: Promise<{ slug: string }> };

export default async function PreviewPage({ params }: PageProps) {
  const { slug } = await params;
  await requireAdminPage(`/admin/perfumes/${slug}/preview`);
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: PageProps) {
  const { slug } = await params;

  const editable = getAdminPerfume(slug);
  const perfume = getPerfumeBySlug(slug, { includeDrafts: true });
  if (!editable || !perfume) notFound();

  const layers = [
    { title: "نت‌های ابتدایی", notes: perfume.topNotes },
    { title: "نت‌های میانی", notes: perfume.heartNotes },
    { title: "نت‌های پایانی", notes: perfume.baseNotes },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">پیش‌نمایش «{editable.name}»</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            این نما فقط برای مدیران است و در سایت عمومی نمایش داده نمی‌شود.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href={`/admin/perfumes/${slug}`}>
              <ArrowRight aria-hidden />
              ویرایش عطر
            </Link>
          </Button>
          <PublishButton slug={slug} status={editable.status} />
        </div>
      </header>

      <WorkflowStrip current={3} />

      <div className="overflow-hidden rounded-3xl border">
        <div className="grid md:grid-cols-2">
          <PerfumeVisual perfume={perfume} className="min-h-56" />
          <div className="bg-muted/40 flex flex-col justify-center gap-3 p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">پیش‌نمایش</Badge>
              {editable.status === "published" ? (
                <Badge variant="secondary">منتشرشده</Badge>
              ) : (
                <Badge variant="outline" className="border-amber-500/50 text-amber-700 dark:text-amber-400">
                  پیش‌نویس
                </Badge>
              )}
            </div>
            <h2 className="text-2xl font-black">{perfume.name}</h2>
            <p dir="ltr" className="text-muted-foreground text-sm">
              {perfume.englishName} · {perfume.englishBrand}
            </p>
            <p className="text-muted-foreground text-sm">
              {perfume.brand} · {genderLabels[perfume.gender]} · {concentrationLabels[perfume.concentration]} ·{" "}
              {toFaDigits(perfume.year)}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {perfume.seasons.map((season) => (
                <Badge key={season} variant="secondary">
                  {seasonLabels[season]}
                </Badge>
              ))}
            </div>
            {editable.status === "published" ? (
              <Button variant="outline" size="sm" className="w-fit" asChild>
                <Link href={`/perfumes/${perfume.slug}`} target="_blank">
                  <ExternalLink aria-hidden />
                  مشاهده صفحه عمومی
                </Link>
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">هرم رایحه</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          {layers.map((layer) => (
            <div key={layer.title} className="rounded-xl border p-4">
              <p className="mb-2 text-sm font-bold">{layer.title}</p>
              {layer.notes.length > 0 ? (
                <p className="text-muted-foreground text-sm leading-6">{layer.notes.join("، ")}</p>
              ) : (
                <p className="text-muted-foreground text-sm">ثبت نشده</p>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">توضیحات</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-muted-foreground text-sm leading-7">{perfume.description}</p>
          {editable.volumes.length > 0 ? (
            <p className="text-sm">حجم‌ها: {editable.volumes.join("، ")}</p>
          ) : null}
          {editable.occasions.length > 0 ? (
            <p className="text-sm">مناسبت‌ها: {editable.occasions.join("، ")}</p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
