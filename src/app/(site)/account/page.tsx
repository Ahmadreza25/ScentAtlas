import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountDashboard } from "@/modules/auth/components/account-dashboard";

export const metadata: Metadata = {
  title: "حساب کاربری",
  description: "مدیریت مشخصات، رمز عبور و نشست‌های فعال حساب کاربری در اطلس رایحه.",
  alternates: { canonical: "/account" },
  robots: { index: false, follow: false },
};

/** اسکلت بارگذاری داشبورد تا پوسته صفحه پیش از خواندن نشست نمایش داده شود */
function AccountSkeleton() {
  return (
    <div className="animate-pulse space-y-8" aria-hidden>
      <div className="space-y-3">
        <div className="bg-muted h-6 w-28 rounded-full" />
        <div className="bg-muted h-9 w-64 rounded-lg" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="bg-muted h-56 rounded-2xl lg:col-span-1" />
        <div className="space-y-6 lg:col-span-2">
          <div className="bg-muted h-48 rounded-2xl" />
          <div className="bg-muted h-64 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <div className="w-full px-6 py-12">
      <Suspense fallback={<AccountSkeleton />}>
        <AccountDashboard />
      </Suspense>
    </div>
  );
}
