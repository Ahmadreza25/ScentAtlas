import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { created, apiError, conflict, forbidden, ok } from "@backend/http/responses";
import { requireAdmin } from "@backend/http/guards";
import { isSameOrigin, readJson } from "@backend/http/validation";
import { createPerfume, listAdminPerfumes } from "@backend/repositories/admin-perfumes";
import { toPerfumeValues } from "@/modules/admin/lib/form-values";
import { perfumeFormSchema } from "@/modules/admin/lib/schemas";

/** فهرست کامل عطرها (شامل پیش‌نویس) برای جدول مدیریت */
export async function GET() {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  return ok({ items: listAdminPerfumes() });
}

/** ساخت عطر جدید — از پیش‌نویس تا انتشار */
export async function POST(request: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  if (!isSameOrigin(request)) return forbidden("درخواست از منبع نامعتبر رد شد");

  const parsed = await readJson(request, perfumeFormSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const perfume = createPerfume(toPerfumeValues(parsed.data));
    revalidatePath("/");
    revalidatePath("/perfumes");
    revalidatePath(`/perfumes/${perfume.slug}`);
    return created({ perfume });
  } catch (error) {
    if (error instanceof Error && error.message === "SLUG_TAKEN") {
      return conflict("این اسلاگ قبلاً برای عطر دیگری ثبت شده است");
    }
    console.error("POST /api/admin/perfumes failed", error);
    return apiError(500, "ذخیره عطر انجام نشد؛ دوباره تلاش کنید");
  }
}
