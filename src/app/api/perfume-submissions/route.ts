import type { NextRequest } from "next/server";
import { apiError, created } from "@backend/http/responses";
import { requireUser } from "@backend/http/guards";
import { clientKey, checkRateLimit } from "@backend/http/rate-limit";
import { validate } from "@backend/http/validation";
import { getFamilyById } from "@backend/repositories/families";
import { createSubmission } from "@backend/repositories/submissions";
import type { FragranceFamilyId } from "@/modules/notes/types";
import { perfumeSubmissionSchema, validatePhoto } from "@/modules/perfume-submissions/lib/schema";
import { savePhotoUpload, UploadError } from "@backend/services/uploads";

/**
 * ثبت معرفی عطر توسط کاربر واردشده.
 * بدنه می‌تواند JSON یا multipart باشد؛ در حالت multipart فیلدهای متنی داخل `payload`
 * و عکس اختیاری داخل `photo` قرار می‌گیرد تا اعداد هم مثل فرم رشته بمانند.
 */
export async function POST(request: NextRequest) {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;

  const limit = checkRateLimit(`submission:${clientKey(request)}`, {
    limit: 5,
    windowMs: 30 * 60 * 1000,
  });
  if (!limit.allowed) {
    return apiError(429, "تعداد معرفی‌های ارسالی زیاد است؛ کمی بعد دوباره تلاش کنید");
  }

  const contentType = request.headers.get("content-type") ?? "";
  let rawPayload: unknown;
  let photo: File | null = null;

  if (contentType.includes("multipart/form-data")) {
    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return apiError(400, "بدنه درخواست معتبر نیست");
    }

    const payload = form.get("payload");
    if (typeof payload !== "string") {
      return apiError(422, "اطلاعات فرم پیدا نشد", { form: "اطلاعات فرم پیدا نشد" });
    }

    try {
      rawPayload = JSON.parse(payload) as unknown;
    } catch {
      return apiError(400, "اطلاعات فرم باید JSON معتبر باشد");
    }

    const photoEntry = form.get("photo");
    if (photoEntry instanceof File) {
      const photoError = validatePhoto(photoEntry);
      if (photoError) return apiError(422, photoError, { photo: photoError });
      photo = photoEntry;
    }
  } else {
    try {
      rawPayload = await request.json();
    } catch {
      return apiError(400, "بدنه درخواست باید JSON معتبر باشد");
    }
  }

  const parsed = validate(perfumeSubmissionSchema, rawPayload);
  if (!parsed.ok) return parsed.response;

  const input = parsed.data;
  if (!getFamilyById(input.familyId as FragranceFamilyId)) {
    return apiError(422, "خانواده رایحه انتخاب‌شده معتبر نیست", {
      familyId: "خانواده رایحه انتخاب‌شده معتبر نیست",
    });
  }

  let photoUrl: string | null = null;
  if (photo) {
    try {
      photoUrl = await savePhotoUpload(photo);
    } catch (error) {
      if (error instanceof UploadError) {
        return apiError(422, error.message, { photo: error.message });
      }
      console.error("POST /api/perfume-submissions photo failed", error);
      return apiError(500, "ذخیره عکس انجام نشد؛ دوباره تلاش کنید");
    }
  }

  const submission = createSubmission({
    name: input.name,
    brand: input.brand,
    familyId: input.familyId,
    gender: input.gender,
    concentration: input.concentration,
    releaseYear: input.year ? Number(input.year) : null,
    description: input.description,
    experience: input.experience,
    authorName: input.authorName ?? null,
    photoUrl,
  });

  return created({ submission });
}
