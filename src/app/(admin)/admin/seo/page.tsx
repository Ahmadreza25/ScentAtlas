import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminSkeleton } from "@/modules/admin/components/admin-skeleton";
import { requireAdminPage } from "@/modules/admin/lib/page-guard";
import { listAdminPerfumes } from "@backend/repositories/admin-perfumes";
import { listArticles } from "@backend/repositories/articles";

export const metadata: Metadata = {
  title: "تنظیمات سئو",
  robots: { index: false, follow: false },
};

export default async function SeoPage() {
  await requireAdminPage("/admin/seo");
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {

  const perfumes = listAdminPerfumes();
  const articles = listArticles();

  const incomplete = perfumes.filter((item) => !item.hasSeo || !item.hasImage);
  const incompleteArticles = articles.filter((item) => item.status === "published" && !item.coverImage);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-black">تنظیمات سئو</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          عنوان، توضیحات متا، اسلاگ و تصویر شاخص هر عطر در فرم ویرایش همان عطر تنظیم می‌شود؛ این صفحه وضعیت
          کامل‌بودن آن‌ها را نشان می‌دهد.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <p className="text-muted-foreground text-xs">عطرهای با سئوی کامل</p>
            <p className="mt-1 text-2xl font-black tabular-nums">
              {perfumes.length - incomplete.length}/{perfumes.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-muted-foreground text-xs">بدون تصویر شاخص</p>
            <p className="mt-1 text-2xl font-black tabular-nums">
              {perfumes.filter((item) => !item.hasImage).length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-muted-foreground text-xs">مقالات منتشرشده بدون کاور</p>
            <p className="mt-1 text-2xl font-black tabular-nums">{incompleteArticles.length}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">عطرهایی که به سئو نیاز دارند</CardTitle>
        </CardHeader>
        <CardContent>
          {incomplete.length === 0 ? (
            <p className="text-success flex items-center gap-2 text-sm">
              <CheckCircle2 className="size-4" aria-hidden />
              سئوی همه عطرها کامل است.
            </p>
          ) : (
            <ul className="divide-y">
              {incomplete.slice(0, 20).map((item) => (
                <li key={item.slug} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div>
                    <p className="text-sm font-medium">{item.name}</p>
                    <div className="mt-1 flex gap-1.5">
                      {!item.hasSeo ? (
                        <Badge variant="outline" className="text-amber-700 dark:text-amber-400">
                          <TriangleAlert aria-hidden className="size-3" /> عنوان/توضیحات متا
                        </Badge>
                      ) : null}
                      {!item.hasImage ? <Badge variant="outline">تصویر شاخص</Badge> : null}
                    </div>
                  </div>
                  <Link
                    href={`/admin/perfumes/${item.slug}`}
                    className="text-primary text-xs underline underline-offset-4"
                  >
                    تکمیل در فرم ویرایش
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {incompleteArticles.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">مقالات بدون تصویر کاور</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {incompleteArticles.map((article) => (
                <li key={article.id} className="py-2.5 text-sm">
                  {article.title}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
