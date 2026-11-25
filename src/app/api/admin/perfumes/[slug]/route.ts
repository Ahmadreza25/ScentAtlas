import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { apiError, forbidden, noContent, notFound, ok } from "@backend/http/responses";
import { requireAdmin } from "@backend/http/guards";
import { isSameOrigin } from "@backend/http/validation";
import {
  deletePerfume,
  getAdminPerfume,
  setPerfumeStatus,
  updatePerfume,
} from "@backend/repositories/admin-perfumes";
import { toPerfumeValues } from "@/modules/admin/lib/form-values";
import { perfumeFormSchema } from "@/modules/admin/lib/schemas";
import { z } from "zod";

const statusSchema = z.object({ status: z.enum(["draft", "published"]) });

type Params = { params: Promise<{ slug: string }> };

/** اطلاعات کامل یک عطر برای فرم ویرایش */
export async function GET(_request: Request, { params }: Params) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const { slug } = await params;
  const perfume = getAdminPerfume(slug);
  if (!perfume) return notFound("عطری با این شناسه پیدا نشد");
  return ok({ perfume });
}

/** ذخیره ویرایش کامل، یا تغییر فقط وضعیت (پیش‌نویس/انتشار) */
export async function PATCH(request: NextRequest, { params }: Params) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  if (!isSameOrigin(request)) return forbidden("درخواست از منبع نامعتبر رد شد");

  const { slug } = await params;
  const body: unknown = await request.json().catch(() => null);
  if (body === null) return apiError(400, "بدنه درخواست باید JSON معتبر باشد");

  const statusOnly = statusSchema.safeParse(body);
  if (statusOnly.success) {
    if (!setPerfumeStatus(slug, statusOnly.data.status)) return notFound("عطر پیدا نشد");
    revalidatePath("/");
    revalidatePath("/perfumes");
    revalidatePath(`/perfumes/${slug}`);
    const perfume = getAdminPerfume(slug);
    return ok({ perfume });
  }

  const parsed = perfumeFormSchema.safeParse(body);
  if (!parsed.success) {
    const issues: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      issues[issue.path.map(String).join(".") || "form"] ??= issue.message;
    }
    return apiError(422, "اطلاعات ارسالی معتبر نیست", issues);
  }

  try {
    const perfume = updatePerfume(slug, toPerfumeValues(parsed.data));
    if (!perfume) return notFound("عطری با این شناسه پیدا نشد");
    revalidatePath("/");
    revalidatePath("/perfumes");
    revalidatePath(`/perfumes/${slug}`);
    return ok({ perfume });
  } catch (error) {
    console.error("PATCH /api/admin/perfumes/[slug] failed", error);
    return apiError(500, "ذخیره تغییرات انجام نشد؛ دوباره تلاش کنید");
  }
}

/** حذف کامل عطر از کاتالوگ */
export async function DELETE(request: NextRequest, { params }: Params) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  if (!isSameOrigin(request)) return forbidden("درخواست از منبع نامعتبر رد شد");

  const { slug } = await params;
  if (!deletePerfume(slug)) return notFound("عطری با این شناسه پیدا نشد");

  revalidatePath("/");
  revalidatePath("/perfumes");
  return noContent();
}
