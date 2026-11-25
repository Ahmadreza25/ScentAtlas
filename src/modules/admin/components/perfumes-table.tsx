"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Pencil, Send, Undo2, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toFaDigits } from "@/lib/format";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { AdminPerfumeListItem } from "@backend/repositories/admin-perfumes";

function Row({ item }: { item: AdminPerfumeListItem }) {
  const router = useRouter();
  const [pending, setPending] = useState<"status" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggleStatus = async () => {
    setPending("status");
    setError(null);
    try {
      await apiRequest(`/api/admin/perfumes/${item.slug}`, {
        method: "PATCH",
        body: { status: item.status === "published" ? "draft" : "published" },
      });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "تغییر وضعیت انجام نشد");
    } finally {
      setPending(null);
    }
  };

  const remove = async () => {
    if (!window.confirm(`عطر «${item.name}» حذف شود؟`)) return;
    setPending("delete");
    setError(null);
    try {
      await apiRequest(`/api/admin/perfumes/${item.slug}`, { method: "DELETE" });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "حذف عطر انجام نشد");
    } finally {
      setPending(null);
    }
  };

  return (
    <tr className="border-b align-top last:border-0">
      <td className="py-3 pe-3">
        <p className="font-medium">{item.name}</p>
        <p dir="ltr" className="text-muted-foreground text-start text-xs">
          {item.englishName}
        </p>
        <p dir="ltr" className="text-muted-foreground text-start text-[11px]">
          /perfumes/{item.slug}
        </p>
      </td>
      <td className="text-muted-foreground px-2 py-3">{item.brand}</td>
      <td className="text-muted-foreground px-2 py-3 tabular-nums">{toFaDigits(item.year)}</td>
      <td className="px-2 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {item.status === "published" ? (
            <Badge variant="secondary">منتشرشده</Badge>
          ) : (
            <Badge variant="outline" className="border-amber-500/50 text-amber-700 dark:text-amber-400">
              پیش‌نویس
            </Badge>
          )}
          {item.featured ? <Badge variant="outline">شاخص</Badge> : null}
          {!item.hasImage ? <Badge variant="outline">بدون تصویر</Badge> : null}
          {!item.hasSeo ? <Badge variant="outline">سئوی ناقص</Badge> : null}
        </div>
        {error ? (
          <p role="alert" className="text-destructive mt-1 text-[11px]">
            {error}
          </p>
        ) : null}
      </td>
      <td className="py-3">
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <Button size="xs" variant="outline" asChild>
            <Link href={`/admin/perfumes/${item.slug}`}>
              <Pencil aria-hidden />
              ویرایش
            </Link>
          </Button>
          <Button size="xs" variant="ghost" asChild>
            <Link href={`/admin/perfumes/${item.slug}/preview`}>
              <Eye aria-hidden />
              پیش‌نمایش
            </Link>
          </Button>
          <Button size="xs" variant="ghost" disabled={pending !== null} onClick={() => void toggleStatus()}>
            {item.status === "published" ? <Undo2 aria-hidden /> : <Send aria-hidden />}
            {item.status === "published" ? "پیش‌نویس" : "انتشار"}
          </Button>
          <Button
            size="icon-xs"
            variant="destructive"
            aria-label={`حذف ${item.name}`}
            disabled={pending !== null}
            onClick={() => void remove()}
          >
            <Trash2 aria-hidden />
          </Button>
        </div>
      </td>
    </tr>
  );
}

/** جدول مدیریت عطرها: ویرایش، پیش‌نمایش، پیش‌نویس/انتشار و حذف */
export function PerfumesTable({ items }: { items: AdminPerfumeListItem[] }) {
  if (items.length === 0) {
    return <p className="text-muted-foreground bg-card rounded-2xl border p-6 text-sm">هنوز عطری ثبت نشده است.</p>;
  }

  return (
    <div className="bg-card overflow-x-auto rounded-2xl border p-4">
      <table className="w-full min-w-3xl text-sm">
        <thead>
          <tr className="text-muted-foreground border-b text-start text-xs">
            <th className="py-2 pe-3 text-start font-medium">عطر</th>
            <th className="px-2 py-2 text-start font-medium">برند</th>
            <th className="px-2 py-2 text-start font-medium">سال</th>
            <th className="px-2 py-2 text-start font-medium">وضعیت</th>
            <th className="py-2 text-end font-medium">اقدام‌ها</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <Row key={item.slug} item={item} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
