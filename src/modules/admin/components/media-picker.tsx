"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Images, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, apiRequest } from "@/lib/api-client";

export interface MediaOption {
  url: string;
  name: string;
}

/**
 * انتخاب تصویر از کتابخانه رسانه یا آپلود مستقیم فایل.
 * آپلود به `/api/admin/media` می‌رود و آدرس فایل بلافاصله در فیلد تصویر قرار می‌گیرد.
 */
export function MediaPicker({
  media,
  onPick,
}: {
  media: MediaOption[];
  onPick: (url: string) => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const fileId = useId();
  const [open, setOpen] = useState(false);
  const [uploaded, setUploaded] = useState<MediaOption[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // فایل‌های تازه‌آپلودشده تا پیش از رفرش سرور هم در همین فهرست دیده می‌شوند
  const items = [
    ...uploaded.filter((item) => !media.some((asset) => asset.url === item.url)),
    ...media,
  ];

  const upload = async () => {
    const file = inputRef.current?.files?.[0];
    if (!file) {
      setError("اول یک فایل انتخاب کنید");
      return;
    }

    setUploading(true);
    setError(null);
    setMessage(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const result = await apiRequest<{ asset: MediaOption }>("/api/admin/media", {
        method: "POST",
        body: form,
      });
      setUploaded((current) => [{ url: result.asset.url, name: result.asset.name }, ...current]);
      onPick(result.asset.url);
      if (inputRef.current) inputRef.current.value = "";
      setMessage("تصویر آپلود شد و در فیلد تصویر قرار گرفت.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "آپلود تصویر انجام نشد");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-48 flex-1 space-y-1.5">
          <label htmlFor={fileId} className="text-muted-foreground text-xs">
            آپلود مستقیم تصویر (JPG، PNG، WebP یا AVIF — حداکثر ۵ مگابایت)
          </label>
          <Input
            id={fileId}
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="h-9 py-1.5 text-xs"
          />
        </div>
        <Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => void upload()}>
          <Upload aria-hidden />
          {uploading ? "در حال آپلود…" : "آپلود"}
        </Button>
        {items.length > 0 ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => setOpen((value) => !value)}>
            <Images aria-hidden />
            {open ? "بستن کتابخانه" : `انتخاب از کتابخانه (${items.length})`}
          </Button>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-destructive text-xs">
          {error}
        </p>
      ) : null}
      {message ? (
        <p role="status" className="text-success text-xs">
          {message}
        </p>
      ) : null}

      {open && items.length > 0 ? (
        <ul className="grid max-h-52 grid-cols-4 gap-2 overflow-y-auto rounded-xl border p-2">
          {items.map((item) => (
            <li key={item.url}>
              <button
                type="button"
                onClick={() => {
                  onPick(item.url);
                  setOpen(false);
                }}
                className="hover:border-primary focus-visible:ring-ring block w-full overflow-hidden rounded-lg border outline-none focus-visible:ring-2"
                title={item.name}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.url} alt={item.name} className="h-16 w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
