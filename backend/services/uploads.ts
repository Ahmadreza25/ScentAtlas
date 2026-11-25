import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { MAX_PHOTO_BYTES } from "@/modules/perfume-submissions/lib/schema";

const UPLOAD_DIR = join(process.cwd(), "data", "uploads");

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

const NAME_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|avif)$/;

export class UploadError extends Error {}

/** ذخیره عکس معرفی عطر روی دیسک و برگرداندن مسیر عمومی آن */
export async function savePhotoUpload(file: File): Promise<string> {
  const extension = EXTENSIONS[file.type];
  if (!extension) throw new UploadError("فرمت عکس باید JPG، PNG، WebP یا AVIF باشد");
  if (file.size === 0) throw new UploadError("فایل عکس خالی است");
  if (file.size > MAX_PHOTO_BYTES) throw new UploadError("حجم عکس باید کمتر از ۵ مگابایت باشد");

  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomUUID()}.${extension}`;
  await writeFile(join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));

  return `/api/uploads/${name}`;
}

export interface SavedMedia {
  name: string;
  url: string;
  mimeType: string;
  size: number;
}

/**
 * آپلود تصویر کتابخانه رسانه؛ مسیر خروجی از `/api/media` سرو می‌شود
 * (عمومی و کش‌شده، برخلاف عکس معرفی‌ها که فقط برای ادمین است).
 */
export async function saveMediaUpload(file: File): Promise<SavedMedia> {
  const extension = EXTENSIONS[file.type];
  if (!extension) throw new UploadError("فرمت عکس باید JPG، PNG، WebP یا AVIF باشد");
  if (file.size === 0) throw new UploadError("فایل عکس خالی است");
  if (file.size > MAX_PHOTO_BYTES) throw new UploadError("حجم عکس باید کمتر از ۵ مگابایت باشد");

  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomUUID()}.${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(join(UPLOAD_DIR, name), buffer);

  return { name, url: `/api/media/${name}`, mimeType: file.type, size: buffer.byteLength };
}

/** خواندن عکس برای نمایش در پنل مدیریت؛ نام فایل اعتبارسنجی می‌شود تا path traversal ممکن نباشد */
export async function readPhotoUpload(name: string): Promise<{ data: Buffer; contentType: string } | null> {
  if (!NAME_PATTERN.test(name)) return null;

  const extension = name.split(".").pop() ?? "";
  const contentType = CONTENT_TYPES[extension];
  if (!contentType) return null;

  try {
    return { data: await readFile(join(UPLOAD_DIR, name)), contentType };
  } catch {
    return null;
  }
}
