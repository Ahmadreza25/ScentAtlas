import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BookOpen } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminSkeleton } from "@/modules/admin/components/admin-skeleton";
import { BrandManager } from "@/modules/admin/components/brand-manager";
import { WorkflowStrip } from "@/modules/admin/components/workflow-strip";
import { requireAdminPage } from "@/modules/admin/lib/page-guard";
import { listBrandsWithCounts } from "@backend/repositories/taxonomy";

export const metadata: Metadata = {
  title: "برندها",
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
  const brands = listBrandsWithCounts();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-black">مدیریت برندها</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          برند تازه بسازید، نام برندها را ویرایش کنید و صفحه هر برند را در «/brands» ببینید. هر برند یک صفحه
          عمومی با فهرست عطرهای منتشرشده‌اش دارد.
        </p>
      </header>

      <WorkflowStrip current={1} />

      <BrandManager brands={brands} />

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
    </div>
  );
}
