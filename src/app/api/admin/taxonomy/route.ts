import { revalidatePath } from "next/cache";
import { apiError, conflict, created, forbidden, notFound, ok } from "@backend/http/responses";
import { requireAdmin } from "@backend/http/guards";
import { isSameOrigin, readJson } from "@backend/http/validation";
import { createBrand, deleteBrand, renameBrand } from "@backend/repositories/taxonomy";
import { brandCreateSchema, brandSchema } from "@/modules/admin/lib/schemas";
import type { NextRequest } from "next/server";

/** برندها در صفحه برندها، فهرست عطرها و صفحه اصلی دیده می‌شوند */
function revalidateBrandSurfaces() {
  revalidatePath("/");
  revalidatePath("/perfumes");
  revalidatePath("/brands");
  revalidatePath("/brands/[slug]", "page");
}

/** ساخت برند جدید — بخش «برندها» */
export async function POST(request: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  if (!isSameOrigin(request)) return forbidden("درخواست از منبع نامعتبر رد شد");

  const parsed = await readJson(request, brandCreateSchema);
  if (!parsed.ok) return parsed.response;

  const brand = createBrand(parsed.data);
  if (brand === "taken") return conflict("این اسلاگ قبلاً برای برند دیگری ثبت شده است");

  revalidateBrandSurfaces();
  return created({ brand });
}

/** تغییر نام برند — بخش «دسته‌ها و ویژگی‌ها» */
export async function PATCH(request: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  if (!isSameOrigin(request)) return forbidden("درخواست از منبع نامعتبر رد شد");

  const body: unknown = await request.json().catch(() => null);
  if (body === null || typeof body !== "object") return apiError(400, "بدنه درخواست معتبر نیست");

  const { id, ...rest } = body as { id?: unknown } & Record<string, unknown>;
  const idNumber = Number(id);
  if (!Number.isInteger(idNumber) || idNumber <= 0) return apiError(422, "شناسه برند معتبر نیست");

  const parsed = brandSchema.safeParse(rest);
  if (!parsed.success) {
    const issues: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      issues[issue.path.map(String).join(".") || "form"] ??= issue.message;
    }
    return apiError(422, "اطلاعات برند معتبر نیست", issues);
  }

  if (!renameBrand(idNumber, parsed.data.name, parsed.data.englishName)) {
    return notFound("برند پیدا نشد");
  }
  revalidateBrandSurfaces();
  return ok({ ok: true });
}

/** حذف برند بدون عطر */
export async function DELETE(request: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  if (!isSameOrigin(request)) return forbidden("درخواست از منبع نامعتبر رد شد");

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) return apiError(422, "شناسه برند معتبر نیست");

  const result = deleteBrand(id);
  if (result === "in-use") return apiError(409, "این برند عطر دارد؛ اول عطرهایش را جابه‌جا یا حذف کنید");
  if (result === "missing") return notFound("برند پیدا نشد");
  revalidateBrandSurfaces();
  return ok({ ok: true });
}
