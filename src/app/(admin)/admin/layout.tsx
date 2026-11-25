import { Suspense } from "react";
import { AdminNav } from "@/modules/admin/components/admin-nav";
import { countPerfumesByStatus } from "@backend/repositories/admin-perfumes";

/** پنل مدیریت همیشه وابسته به نشست کاربر است و از پیش‌رندر خارج می‌شود */
export const instant = false;

/** چیدمان پنل مدیریت: نوار بخش‌ها در کنار محتوای هر بخش */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full px-6 py-10">
      <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <Suspense fallback={<div className="bg-muted h-72 animate-pulse rounded-2xl" aria-hidden />}>
          <AdminSidebar />
        </Suspense>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}

async function AdminSidebar() {
  const { draft } = countPerfumesByStatus();
  return <AdminNav draftCount={draft} />;
}
