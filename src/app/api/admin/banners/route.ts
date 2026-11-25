import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { apiError, created, forbidden, noContent, notFound, ok } from "@backend/http/responses";
import { requireAdmin } from "@backend/http/guards";
import { isSameOrigin, readJson } from "@backend/http/validation";
import { createBanner, deleteBanner, listBanners, updateBanner } from "@backend/repositories/banners";
import { bannerSchema } from "@/modules/admin/lib/schemas";

/** بنرها در چند صفحه دیده می‌شوند؛ با هر تغییر همه مسیرهای اثرپذیر تازه می‌شوند */
function revalidateBannerSurfaces() {
  revalidatePath("/");
  revalidatePath("/perfumes");
  revalidatePath("/perfumes/[slug]", "page");
  revalidatePath("/articles");
  revalidatePath("/articles/[slug]", "page");
}

export async function GET() {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  return ok({ items: listBanners() });
}

/** ساخت بنر تبلیغاتی جدید */
export async function POST(request: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  if (!isSameOrigin(request)) return forbidden("درخواست از منبع نامعتبر رد شد");

  const parsed = await readJson(request, bannerSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const banner = createBanner(parsed.data);
    revalidateBannerSurfaces();
    return created({ banner });
  } catch (error) {
    console.error("POST /api/admin/banners failed", error);
    return apiError(500, "ذخیره بنر انجام نشد؛ دوباره تلاش کنید");
  }
}

/** ویرایش یا فعال/غیرفعال‌کردن بنر */
export async function PATCH(request: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  if (!isSameOrigin(request)) return forbidden("درخواست از منبع نامعتبر رد شد");

  const body: unknown = await request.json().catch(() => null);
  if (body === null || typeof body !== "object") return apiError(400, "بدنه درخواست معتبر نیست");

  const { id, ...rest } = body as { id?: unknown } & Record<string, unknown>;
  const idNumber = Number(id);
  if (!Number.isInteger(idNumber) || idNumber <= 0) return apiError(422, "شناسه بنر معتبر نیست");

  const parsed = bannerSchema.partial().safeParse(rest);
  if (!parsed.success) {
    const issues: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      issues[issue.path.map(String).join(".") || "form"] ??= issue.message;
    }
    return apiError(422, "اطلاعات بنر معتبر نیست", issues);
  }

  const banner = updateBanner(idNumber, parsed.data);
  if (!banner) return notFound("بنر پیدا نشد");
  revalidateBannerSurfaces();
  return ok({ banner });
}

export async function DELETE(request: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  if (!isSameOrigin(request)) return forbidden("درخواست از منبع نامعتبر رد شد");

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) return apiError(422, "شناسه بنر معتبر نیست");
  if (!deleteBanner(id)) return notFound("بنر پیدا نشد");

  revalidateBannerSurfaces();
  return noContent();
}
