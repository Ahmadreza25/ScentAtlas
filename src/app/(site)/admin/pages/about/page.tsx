import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminSkeleton } from "@/modules/admin/components/admin-skeleton";
import { AboutPageEditor } from "@/modules/admin/components/about-page-editor";
import { requireAdminPage } from "@/modules/admin/lib/page-guard";
import { formatDateTime } from "@/lib/format";
import { getAboutContent, getAboutUpdatedAt } from "@backend/repositories/site-pages";

export const metadata: Metadata = {
  title: "صفحه درباره ما",
  robots: { index: false, follow: false },
};

export default async function AboutAdminPage() {
  await requireAdminPage("/admin/pages/about");
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const content = getAboutContent();
  const updatedAt = getAboutUpdatedAt();

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-black">
            <FileText aria-hidden className="size-5" />
            صفحه درباره ما
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            متن معرفی، نقشه راه، فناوری‌ها، بخش نظرات و تنظیمات سئوی صفحه /about را از این‌جا ویرایش کنید.
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            {updatedAt
              ? `آخرین ویرایش: ${formatDateTime(updatedAt)}`
              : "این صفحه هنوز از پنل ویرایش نشده است."}
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/about" target="_blank">
            مشاهده صفحه
            <ExternalLink aria-hidden />
          </Link>
        </Button>
      </header>

      <AboutPageEditor content={content} />
    </div>
  );
}
