"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, MonitorSmartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiError, apiRequest } from "@/lib/api-client";
import { toFaDigits } from "@/lib/format";

/** بستن نشست‌های دیگر حساب با حفظ نشست جاری */
export function SessionsPanel({ activeSessions }: { activeSessions: number }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const revokeOthers = async () => {
    setPending(true);
    setMessage(null);
    try {
      const response = await apiRequest<{ message: string }>("/api/auth/sessions", { method: "DELETE" });
      setMessage(response.message);
      router.refresh();
    } catch (cause) {
      setMessage(cause instanceof ApiError ? cause.message : "بستن نشست‌ها انجام نشد؛ دوباره تلاش کنید");
    } finally {
      setPending(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <MonitorSmartphone aria-hidden className="size-4" />
          نشست‌های فعال
        </CardTitle>
        <CardDescription>{toFaDigits(activeSessions)} نشست فعال روی حساب شما ثبت شده است.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button
          type="button"
          variant="outline"
          className="w-full justify-start"
          onClick={revokeOthers}
          disabled={pending || activeSessions <= 1}
        >
          <LogOut aria-hidden />
          {pending ? "در حال بستن…" : "خروج از دستگاه‌های دیگر"}
        </Button>
        {message ? (
          <p role="status" className="text-muted-foreground text-xs leading-5">
            {message}
          </p>
        ) : (
          <p className="text-muted-foreground text-xs leading-5">
            این نشست جاری باز می‌ماند؛ برای بستن آن از «خروج از حساب» در منوی کاربر استفاده کنید.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
