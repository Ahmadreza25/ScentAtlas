"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Plus, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { BrandRow } from "@backend/repositories/taxonomy";
import { BrandEditor } from "./brand-editor";

/** تبدیل نام انگلیسی برند به اسلاگ نشانی صفحه */
function toSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** مدیریت برندها: ساخت برند تازه، ویرایش نام‌ها و حذف برند بدون عطر */
export function BrandManager({ brands }: { brands: BrandRow[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [englishName, setEnglishName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const create = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError(null);
    setMessage(null);
    try {
      await apiRequest("/api/admin/taxonomy", {
        method: "POST",
        body: { name, englishName, slug: slug || toSlug(englishName) },
      });
      setMessage(`برند «${name}» ساخته شد؛ صفحه آن در /brands/${slug || toSlug(englishName)} آماده است.`);
      setName("");
      setEnglishName("");
      setSlug("");
      setSlugEdited(false);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "ساخت برند انجام نشد");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Store aria-hidden className="size-4" />
            برند جدید
          </CardTitle>
          <CardDescription>
            هر برند یک صفحه عمومی در /brands/&lt;اسلاگ&gt; دارد که عطرهای منتشرشده‌اش را نشان می‌دهد.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={create} className="space-y-4" noValidate>
            {error ? (
              <p role="alert" className="border-destructive/30 bg-destructive/10 text-destructive rounded-lg border p-3 text-sm">
                {error}
              </p>
            ) : null}
            {message ? (
              <p role="status" className="border-success/30 bg-success/10 text-success rounded-lg border p-3 text-sm">
                {message}
              </p>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label htmlFor="brand-name" className="text-sm font-medium">
                  نام فارسی
                </label>
                <Input
                  id="brand-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="brand-english" className="text-sm font-medium">
                  نام انگلیسی
                </label>
                <Input
                  id="brand-english"
                  dir="ltr"
                  className="text-start"
                  value={englishName}
                  onChange={(event) => {
                    setEnglishName(event.target.value);
                    if (!slugEdited) setSlug(toSlug(event.target.value));
                  }}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="brand-slug" className="text-sm font-medium">
                  اسلاگ نشانی
                </label>
                <Input
                  id="brand-slug"
                  dir="ltr"
                  className="text-start"
                  placeholder="dior"
                  value={slug}
                  onChange={(event) => {
                    setSlugEdited(true);
                    setSlug(toSlug(event.target.value));
                  }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" disabled={pending}>
                <Plus aria-hidden />
                {pending ? "در حال ساخت…" : "ساخت برند"}
              </Button>
              <Button type="button" variant="ghost" asChild>
                <Link href="/brands" target="_blank">
                  <ExternalLink aria-hidden />
                  مشاهده صفحه برندها
                </Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <BrandEditor brands={brands} />
    </div>
  );
}
