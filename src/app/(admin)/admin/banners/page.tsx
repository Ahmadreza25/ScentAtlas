import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminSkeleton } from "@/modules/admin/components/admin-skeleton";
import { BannerManager } from "@/modules/admin/components/banner-manager";
import { WorkflowStrip } from "@/modules/admin/components/workflow-strip";
import { requireAdminPage } from "@/modules/admin/lib/page-guard";
import { listBanners } from "@backend/repositories/banners";
import { listMedia } from "@backend/repositories/media";

export const metadata: Metadata = {
  title: "تبلیغات و بنرها",
  robots: { index: false, follow: false },
};

export default async function BannersPage() {
  await requireAdminPage("/admin/banners");
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const items = listBanners();
  const media = listMedia().map((asset) => ({ url: asset.url, name: asset.name }));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-black">مدیریت تبلیغات و بنرها</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          تصویر تبلیغ را مستقیم آپلود کنید و جایگاه آن را از میان صفحه اصلی، فهرست عطرها و مقاله‌ها انتخاب
          کنید؛ بنر فعال و داخل بازه تاریخ در سایت نمایش داده می‌شود.
        </p>
      </header>

      <WorkflowStrip current={1} />
      <BannerManager items={items} media={media} />
    </div>
  );
}
