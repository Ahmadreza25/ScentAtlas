"use client";

import { useId, useRef, useState, type DragEvent } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Images, Upload, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, apiRequest } from "@/lib/api-client";

export interface MediaOption {
  url: string;
  name: string;
}

interface MediaPickerProps {
  media: MediaOption[];
  onPick: (url: string) => void;
  /** inline: فشرده برای فرم‌های معمولی؛ dropzone: کادر بزرگ کشیدن‌ورهاکردن برای بنر */
  variant?: "inline" | "dropzone";
  /** راهنمای کوتاه زیر عنوان کادر آپلود */
  hint?: string;
}

/**
 * انتخاب تصویر از کتابخانه رسانه یا آپلود مستقیم فایل.
 * آپلود به `/api/admin/media` می‌رود و آدرس فایل بلافاصله در فیلد تصویر قرار می‌گیرد.
 */
export function MediaPicker({ media, onPick, variant = "inline", hint }: MediaPickerProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const fileId = useId();
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploaded, setUploaded] = useState<MediaOption[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // فایل‌های تازه‌آپلودشده تا پیش از رفرش سرور هم در همین فهرست دیده می‌شوند
  const items = [...uploaded.filter((item) => !media.some((asset) => asset.url === item.url)), ...media];

  const chooseFile = (selected: File | null) => {
    setFile(selected);
    setError(null);
    setMessage(null);
  };

  const upload = async () => {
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
      chooseFile(null);
      if (inputRef.current) inputRef.current.value = "";
      setMessage("تصویر آپلود شد و در فیلد تصویر قرار گرفت.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "آپلود تصویر انجام نشد");
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const dropped = event.dataTransfer.files?.[0];
    if (dropped) chooseFile(dropped);
  };

  const fileInput = (
    <input
      id={fileId}
      ref={inputRef}
      type="file"
      accept="image/jpeg,image/png,image/webp,image/avif"
      className="sr-only"
      onChange={(event) => chooseFile(event.target.files?.[0] ?? null)}
    />
  );

  const feedback = (
    <>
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
    </>
  );

  const library = (
    <>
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
    </>
  );

  if (variant === "dropzone") {
    return (
      <div className="space-y-2">
        {fileInput}
        <div
          onDragOver={(event) => event.preventDefault()}
          onDrop={onDrop}
          className="hover:border-primary/50 hover:bg-muted/30 rounded-2xl border-2 border-dashed p-4 transition-colors"
        >
          <div className="flex items-start gap-3">
            <span className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl">
              <UploadCloud className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">تصویر تبلیغ را اینجا رها کنید</p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                {hint ?? "JPG، PNG، WebP یا AVIF — حداکثر ۵ مگابایت"}
              </p>
              <p className="text-muted-foreground mt-1 truncate text-[11px]" dir="ltr">
                {file?.name ?? "هنوز فایلی انتخاب نشده است"}
              </p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
              <ImagePlus aria-hidden />
              انتخاب فایل
            </Button>
            <Button type="button" size="sm" disabled={!file || uploading} onClick={() => void upload()}>
              <Upload aria-hidden />
              {uploading ? "در حال آپلود…" : "آپلود تصویر"}
            </Button>
            {items.length > 0 ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => setOpen((value) => !value)}>
                <Images aria-hidden />
                {open ? "بستن کتابخانه" : `انتخاب از کتابخانه (${items.length})`}
              </Button>
            ) : null}
          </div>
        </div>
        {feedback}
        {library}
      </div>
    );
  }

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
            onChange={(event) => chooseFile(event.target.files?.[0] ?? null)}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!file || uploading}
          onClick={() => void upload()}
        >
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

      {feedback}
      {library}
    </div>
  );
}
