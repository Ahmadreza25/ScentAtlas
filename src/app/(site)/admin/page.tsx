import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminDashboard } from "@/modules/admin/components/admin-dashboard";

export const metadata: Metadata = {
  title: "پنل مدیریت",
  description: "مدیریت کاتالوگ، کاربران و معرفی‌های اطلس رایحه.",
  robots: { index: false, follow: false },
};

/** اسکلت بارگذاری داشبورد تا پوسته صفحه فوری نمایش داده شود */
function AdminSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-hidden>
      <div className="bg-muted h-8 w-52 rounded-lg" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="bg-muted h-20 rounded-xl" />
        ))}
      </div>
      <div className="bg-muted h-64 rounded-xl" />
    </div>
  );
}

export default function AdminPage() {
  return (
    <div className="w-full px-6 py-12">
      <Suspense fallback={<AdminSkeleton />}>
        <AdminDashboard />
      </Suspense>
    </div>
  );
}
