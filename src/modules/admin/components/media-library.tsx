"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Copy, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toFaDigits } from "@/lib/format";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { MediaAsset } from "@backend/repositories/media";

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} بایت`;
  return `${toFaDigits(Math.round(bytes / 1024))} کیلوبایت`;
}

/** آپلود و مدیریت تصاویر کتابخانه رسانه */
export function MediaLibrary({ items }: { items: MediaAsset[] }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const upload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const file = inputRef.current?.files?.[0];
    if (!file) {
      setError("اول یک فایل انتخاب کنید");
      return;
    }

    setPending(true);
    setError(null);
    setMessage(null);
    try {
      const form = new FormData();
      form.append("file", file);
      await apiRequest("/api/admin/media", { method: "POST", body: form });
      setMessage("تصویر آپلود شد و در کتابخانه قرار گرفت.");
      if (inputRef.current) inputRef.current.value = "";
      router.refresh();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "آپلود تصویر انجام نشد");
    } finally {
      setPending(false);
    }
  };

  const remove = async (asset: MediaAsset) => {
    if (!window.confirm(`فایل «${asset.name}» از کتابخانه حذف شود؟`)) return;
    setError(null);
    setMessage(null);
    try {
      await apiRequest(`/api/admin/media?id=${asset.id}`, { method: "DELETE" });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "حذف فایل انجام نشد");
    }
  };

  const copy = async (asset: MediaAsset) => {
    try {
      await navigator.clipboard.writeText(asset.url);
      setMessage(`آدرس ${asset.name} کپی شد.`);
    } catch {
      setError("کپی آدرس در این مرورگر ممکن نشد؛ آدرس را دستی انتخاب کنید.");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">آپلود تصویر</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={upload} className="flex flex-wrap items-end gap-3">
            <div className="min-w-56 flex-1 space-y-1.5">
              <label htmlFor="media-file" className="text-sm font-medium">
                فایل تصویر
              </label>
              <Input
                id="media-file"
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
              />
              <p className="text-muted-foreground text-xs">JPG، PNG، WebP یا AVIF — حداکثر ۵ مگابایت</p>
            </div>
            <Button type="submit" disabled={pending}>
              <Upload aria-hidden />
              {pending ? "در حال آپلود…" : "آپلود"}
            </Button>
          </form>

          {error ? (
            <p role="alert" className="text-destructive mt-3 text-sm">
              {error}
            </p>
          ) : null}
          {message ? (
            <p role="status" className="text-success mt-3 text-sm">
              {message}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">فایل‌های کتابخانه ({items.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-muted-foreground text-sm">هنوز فایلی آپلود نشده است.</p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((asset) => (
                <li key={asset.id} className="overflow-hidden rounded-xl border">
                  <div className="bg-muted relative aspect-video">
                    <Image
                      src={asset.url}
                      alt={asset.name}
                      fill
                      unoptimized
                      sizes="320px"
                      className="object-cover"
                    />
                  </div>
                  <div className="space-y-2 p-3">
                    <p dir="ltr" className="truncate text-start text-xs font-medium">
                      {asset.name}
                    </p>
                    <p className="text-muted-foreground text-[11px]">{formatSize(asset.size)}</p>
                    <div className="flex items-center gap-1.5">
                      <Button size="xs" variant="outline" onClick={() => void copy(asset)}>
                        <Copy aria-hidden />
                        کپی آدرس
                      </Button>
                      <Button
                        size="icon-xs"
                        variant="destructive"
                        aria-label={`حذف ${asset.name}`}
                        onClick={() => void remove(asset)}
                      >
                        <Trash2 aria-hidden />
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
