"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { SubmissionStatus } from "@backend/repositories/submissions";

/** تأیید یا رد یک معرفی عطر از پنل مدیریت */
export function SubmissionActions({ id, status }: { id: number; status: SubmissionStatus }) {
  const router = useRouter();
  const [current, setCurrent] = useState<SubmissionStatus>(status);
  const [pending, setPending] = useState<SubmissionStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const update = async (next: SubmissionStatus) => {
    setPending(next);
    setError(null);
    try {
      await apiRequest(`/api/admin/submissions/${id}`, { method: "PATCH", body: { status: next } });
      setCurrent(next);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "تغییر وضعیت انجام نشد");
    } finally {
      setPending(null);
    }
  };

  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <Button
        type="button"
        size="xs"
        variant={current === "approved" ? "secondary" : "outline"}
        disabled={pending !== null || current === "approved"}
        onClick={() => update("approved")}
      >
        <Check aria-hidden />
        تأیید
      </Button>
      <Button
        type="button"
        size="xs"
        variant={current === "rejected" ? "destructive" : "outline"}
        disabled={pending !== null || current === "rejected"}
        onClick={() => update("rejected")}
      >
        <X aria-hidden />
        رد
      </Button>
      {error ? (
        <span role="alert" className="text-destructive text-xs">
          {error}
        </span>
      ) : null}
    </span>
  );
}
