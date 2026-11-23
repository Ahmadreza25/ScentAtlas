import { notFound } from "@backend/http/responses";
import { requireAdmin } from "@backend/http/guards";
import { readPhotoUpload } from "@backend/services/uploads";

/** نمایش عکس معرفی‌های ارسالی — فقط برای ادمین */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const { name } = await params;
  const file = await readPhotoUpload(name);
  if (!file) return notFound("عکس پیدا نشد");

  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.contentType,
      "Cache-Control": "private, no-store",
    },
  });
}
