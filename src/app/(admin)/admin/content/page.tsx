import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BookOpen } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminSkeleton } from "@/modules/admin/components/admin-skeleton";
import { ArticleManager } from "@/modules/admin/components/article-manager";
import { WorkflowStrip } from "@/modules/admin/components/workflow-strip";
import { requireAdminPage } from "@/modules/admin/lib/page-guard";
import { listArticles } from "@backend/repositories/articles";
import { listMedia } from "@backend/repositories/media";

export const metadata: Metadata = {
  title: "صفحات و محتوا",
  robots: { index: false, follow: false },
};

export default async function ContentPage() {
  await requireAdminPage("/admin/content");
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const articles = listArticles();
  const media = listMedia().map((asset) => ({ url: asset.url, name: asset.name }));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-black">مدیریت صفحات و محتوا</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          مقالات سایت را بنویسید، پیش‌نویس ذخیره کنید و پس از انتشار در صفحه اصلی و مسیر «/articles» نمایش دهید.
        </p>
      </header>

      <WorkflowStrip current={1} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BookOpen aria-hidden className="size-4" />
            صفحه «درباره ما»
          </CardTitle>
          <CardDescription>
            این صفحه در کد سایت ثابت است؛ برای ویرایش متن آن فایل about را تغییر دهید.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/about" className="text-primary text-sm underline underline-offset-4" target="_blank">
            مشاهده صفحه درباره ما
          </Link>
        </CardContent>
      </Card>

      <ArticleManager items={articles} media={media} />
    </div>
  );
}
