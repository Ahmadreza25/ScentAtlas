import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminSkeleton } from "@/modules/admin/components/admin-skeleton";
import { UserRoleTable } from "@/modules/admin/components/user-role-table";
import { requireAdminPage } from "@/modules/admin/lib/page-guard";
import { listUsers } from "@backend/repositories/users";

export const metadata: Metadata = {
  title: "کاربران و دسترسی‌ها",
  robots: { index: false, follow: false },
};

export default async function UsersPage() {
  await requireAdminPage("/admin/users");
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const admin = await requireAdminPage("/admin/users");
  const users = listUsers(50);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-black">کاربران و دسترسی‌ها</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          نقش کاربران را بین «کاربر» و «مدیر» تغییر دهید. نقش حساب خودتان قابل تغییر نیست.
        </p>
      </header>

      <UserRoleTable users={users} currentUserId={admin.id} />
    </div>
  );
}
