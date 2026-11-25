"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { ContentStatus } from "@backend/repositories/admin-perfumes";

/** انتشار یا بازگرداندن عطر به پیش‌نویس از صفحه پیش‌نمایش */
export function PublishButton({ slug, status }: { slug: string; status: ContentStatus }) {
  const router = useRouter();
  const [current, setCurrent] = useState<ContentStatus>(status);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = async () => {
    setPending(true);
    setError(null);
    const next: ContentStatus = current === "published" ? "draft" : "published";
    try {
      await apiRequest(`/api/admin/perfumes/${slug}`, { method: "PATCH", body: { status: next } });
      setCurrent(next);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "تغییر وضعیت انجام نشد");
    } finally {
      setPending(false);
    }
  };

  return (
    <span className="flex flex-wrap items-center gap-2">
      <Button type="button" disabled={pending} onClick={() => void toggle()}>
        {current === "published" ? <Undo2 aria-hidden /> : <Send aria-hidden />}
        {pending ? "در حال ذخیره…" : current === "published" ? "بازگرداندن به پیش‌نویس" : "انتشار در سایت"}
      </Button>
      {error ? (
        <span role="alert" className="text-destructive text-xs">
          {error}
        </span>
      ) : null}
    </span>
  );
}
