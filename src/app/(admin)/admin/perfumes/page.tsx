import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminSkeleton } from "@/modules/admin/components/admin-skeleton";
import { PerfumesTable } from "@/modules/admin/components/perfumes-table";
import { WorkflowStrip } from "@/modules/admin/components/workflow-strip";
import { requireAdminPage } from "@/modules/admin/lib/page-guard";
import { listAdminPerfumes } from "@backend/repositories/admin-perfumes";

export const metadata: Metadata = {
  title: "مدیریت عطرها",
  robots: { index: false, follow: false },
};

export default async function AdminPerfumesPage() {
  await requireAdminPage("/admin/perfumes");
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const items = listAdminPerfumes();
  const drafts = items.filter((item) => item.status === "draft").length;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">مدیریت عطرها</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {items.length} عطر در کاتالوگ، {drafts} پیش‌نویس. هر تغییر پس از انتشار در سایت دیده می‌شود.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/perfumes/new">
            <Plus aria-hidden />
            افزودن عطر
          </Link>
        </Button>
      </header>

      <WorkflowStrip current={1} />
      <PerfumesTable items={items} />
    </div>
  );
}
