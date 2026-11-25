import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminSkeleton } from "@/modules/admin/components/admin-skeleton";
import { PerfumeEditor } from "@/modules/admin/components/perfume-editor";
import { WorkflowStrip } from "@/modules/admin/components/workflow-strip";
import { requireAdminPage } from "@/modules/admin/lib/page-guard";
import type { PerfumeFormInput } from "@/modules/admin/lib/schemas";
import { listMedia } from "@backend/repositories/media";

export const metadata: Metadata = {
  title: "افزودن عطر",
  robots: { index: false, follow: false },
};

const emptyPerfume: PerfumeFormInput = {
  slug: "",
  name: "",
  englishName: "",
  brand: "",
  englishBrand: "",
  familyId: "floral",
  gender: "unisex",
  concentration: "edp",
  year: new Date().getFullYear(),
  description: "",
  topNotes: "",
  heartNotes: "",
  baseNotes: "",
  volumes: "",
  occasions: "",
  tags: "",
  seasons: ["spring"],
  longevity: 6,
  sillage: 6,
  perfumer: "",
  image: "",
  seoTitle: "",
  seoDescription: "",
  status: "draft",
  featured: false,
};

export default async function NewPerfumePage() {
  await requireAdminPage("/admin/perfumes/new");
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const media = listMedia().map((asset) => ({ url: asset.url, name: asset.name }));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-black">افزودن عطر</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          اطلاعات عطر را کامل کنید؛ با «ذخیره پیش‌نویس» فقط در پنل می‌ماند و با «انتشار» روی سایت می‌رود.
        </p>
      </header>

      <WorkflowStrip current={1} />
      <PerfumeEditor mode="create" initial={emptyPerfume} media={media} />
    </div>
  );
}
