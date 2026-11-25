import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AdminSkeleton } from "@/modules/admin/components/admin-skeleton";
import { PerfumeEditor } from "@/modules/admin/components/perfume-editor";
import { WorkflowStrip } from "@/modules/admin/components/workflow-strip";
import { requireAdminPage } from "@/modules/admin/lib/page-guard";
import { toPerfumeFormInput } from "@/modules/admin/lib/form-values";
import { getAdminPerfume } from "@backend/repositories/admin-perfumes";
import { listMedia } from "@backend/repositories/media";

export const metadata: Metadata = {
  title: "ویرایش عطر",
  robots: { index: false, follow: false },
};

type PageProps = { params: Promise<{ slug: string }> };

export default async function EditPerfumePage({ params }: PageProps) {
  const { slug } = await params;
  await requireAdminPage(`/admin/perfumes/${slug}`);
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: PageProps) {
  const { slug } = await params;

  const perfume = getAdminPerfume(slug);
  if (!perfume) notFound();

  const media = listMedia().map((asset) => ({ url: asset.url, name: asset.name }));

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">{perfume.name}</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {perfume.brand} · ویرایش اطلاعات عطر
          </p>
        </div>
        <div className="flex items-center gap-2">
          {perfume.status === "published" ? (
            <Badge variant="secondary">منتشرشده</Badge>
          ) : (
            <Badge variant="outline" className="border-amber-500/50 text-amber-700 dark:text-amber-400">
              پیش‌نویس
            </Badge>
          )}
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin/perfumes">
              <ArrowRight aria-hidden />
              بازگشت به فهرست
            </Link>
          </Button>
        </div>
      </header>

      <WorkflowStrip current={1} />
      <PerfumeEditor mode="edit" initial={toPerfumeFormInput(perfume)} media={media} />
    </div>
  );
}
