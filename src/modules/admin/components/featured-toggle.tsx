"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiError, apiRequest } from "@/lib/api-client";

/** تغییر وضعیت «شاخص» یک عطر از پنل مدیریت */
export function FeaturedToggle({ slug, featured }: { slug: string; featured: boolean }) {
  const router = useRouter();
  const [checked, setChecked] = useState(featured);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = async () => {
    const next = !checked;
    setPending(true);
    setError(null);
    try {
      await apiRequest(`/api/perfumes/${slug}`, { method: "PATCH", body: { featured: next } });
      setChecked(next);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "تغییر وضعیت انجام نشد");
    } finally {
      setPending(false);
    }
  };

  return (
    <span className="flex items-center gap-2">
      <Button
        type="button"
        size="sm"
        variant={checked ? "secondary" : "outline"}
        aria-pressed={checked}
        disabled={pending}
        onClick={toggle}
      >
        <Star aria-hidden className={checked ? "fill-current" : undefined} />
        {checked ? "شاخص" : "عادی"}
      </Button>
      {error ? (
        <span role="alert" className="text-destructive text-xs">
          {error}
        </span>
      ) : null}
    </span>
  );
}
