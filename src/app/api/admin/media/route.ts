import type { NextRequest } from "next/server";
import { apiError, created, forbidden, noContent, notFound, ok } from "@backend/http/responses";
import { requireAdmin } from "@backend/http/guards";
import { isSameOrigin } from "@backend/http/validation";
import { createMediaAsset, deleteMediaAsset, listMedia } from "@backend/repositories/media";
import { saveMediaUpload, UploadError } from "@backend/services/uploads";

export async function GET() {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  return ok({ items: listMedia() });
}

/** آپلود تصویر به کتابخانه رسانه */
export async function POST(request: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  if (!isSameOrigin(request)) return forbidden("درخواست از منبع نامعتبر رد شد");

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return apiError(400, "بدنه درخواست معتبر نیست");
  }

  const file = form.get("file");
  if (!(file instanceof File)) return apiError(422, "فایلی برای آپلود انتخاب نشده است", { file: "فایل را انتخاب کنید" });

  try {
    const saved = await saveMediaUpload(file);
    const asset = createMediaAsset(saved);
    return created({ asset });
  } catch (error) {
    if (error instanceof UploadError) return apiError(422, error.message, { file: error.message });
    console.error("POST /api/admin/media failed", error);
    return apiError(500, "آپلود تصویر انجام نشد؛ دوباره تلاش کنید");
  }
}

export async function DELETE(request: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  if (!isSameOrigin(request)) return forbidden("درخواست از منبع نامعتبر رد شد");

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) return apiError(422, "شناسه فایل معتبر نیست");
  if (!deleteMediaAsset(id)) return notFound("فایل پیدا نشد");
  return noContent();
}
