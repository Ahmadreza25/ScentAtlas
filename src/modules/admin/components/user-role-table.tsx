"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDateTime } from "@/lib/format";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { SessionUser, UserRole } from "@/types/auth";

function UserRow({ user, isSelf }: { user: SessionUser; isSelf: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const change = async (role: UserRole) => {
    setPending(true);
    setError(null);
    try {
      await apiRequest(`/api/admin/users/${user.id}`, { method: "PATCH", body: { role } });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "تغییر نقش انجام نشد");
    } finally {
      setPending(false);
    }
  };

  return (
    <tr className="border-b align-middle last:border-0">
      <td className="py-3 pe-3">
        <p className="text-sm font-medium">{user.name}</p>
        <p dir="ltr" className="text-muted-foreground text-start text-xs">
          {user.email}
        </p>
        {error ? (
          <p role="alert" className="text-destructive mt-1 text-[11px]">
            {error}
          </p>
        ) : null}
      </td>
      <td className="text-muted-foreground px-2 py-3 text-xs">{formatDateTime(user.createdAt)}</td>
      <td className="px-2 py-3">
        {isSelf ? <Badge variant="secondary">حساب شما</Badge> : <Badge variant="outline">{user.role === "admin" ? "مدیر" : "کاربر"}</Badge>}
      </td>
      <td className="py-3 text-end">
        <Select
          value={user.role}
          disabled={isSelf || pending}
          onValueChange={(value) => void change(value as UserRole)}
        >
          <SelectTrigger aria-label={`نقش ${user.name}`} size="sm" className="ms-auto w-28">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="user">کاربر</SelectItem>
            <SelectItem value="admin">مدیر</SelectItem>
          </SelectContent>
        </Select>
      </td>
    </tr>
  );
}

/** تغییر نقش کاربران سایت */
export function UserRoleTable({
  users,
  currentUserId,
}: {
  users: SessionUser[];
  currentUserId: number;
}) {
  if (users.length === 0) {
    return <p className="text-muted-foreground bg-card rounded-2xl border p-6 text-sm">هنوز کاربری ثبت‌نام نکرده است.</p>;
  }

  return (
    <div className="bg-card overflow-x-auto rounded-2xl border p-4">
      <table className="w-full min-w-2xl text-sm">
        <thead>
          <tr className="text-muted-foreground border-b text-start text-xs">
            <th className="py-2 pe-3 text-start font-medium">کاربر</th>
            <th className="px-2 py-2 text-start font-medium">عضویت</th>
            <th className="px-2 py-2 text-start font-medium">نقش فعلی</th>
            <th className="py-2 text-end font-medium">تغییر نقش</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <UserRow key={user.id} user={user} isSelf={user.id === currentUserId} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
