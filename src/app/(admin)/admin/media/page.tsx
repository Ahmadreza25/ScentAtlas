import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminSkeleton } from "@/modules/admin/components/admin-skeleton";
import { MediaLibrary } from "@/modules/admin/components/media-library";
import { requireAdminPage } from "@/modules/admin/lib/page-guard";
import { listMedia } from "@backend/repositories/media";

export const metadata: Metadata = {
  title: "کتابخانه رسانه",
  robots: { index: false, follow: false },
};

export default async function MediaPage() {
  await requireAdminPage("/admin/media");
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const items = listMedia();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-black">کتابخانه رسانه</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          تصاویر بنر و عطر را اینجا آپلود کنید؛ سپس از فرم هر بخش انتخابشان کنید.
        </p>
      </header>

      <MediaLibrary items={items} />
    </div>
  );
}
