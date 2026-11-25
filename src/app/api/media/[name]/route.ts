import { notFound } from "@backend/http/responses";
import { readPhotoUpload } from "@backend/services/uploads";

/**
 * نمایش تصاویر کتابخانه رسانه (بنر و تصویر عطر).
 * نام فایل با الگوی UUID اعتبارسنجی می‌شود؛ محتوای آپلودی فقط تصویر است.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const file = await readPhotoUpload(name);
  if (!file) return notFound("تصویر پیدا نشد");

  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
