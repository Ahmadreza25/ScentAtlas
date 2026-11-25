import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { apiError, conflict, created, forbidden, noContent, notFound, ok } from "@backend/http/responses";
import { requireAdmin } from "@backend/http/guards";
import { isSameOrigin, readJson } from "@backend/http/validation";
import {
  createArticle,
  deleteArticle,
  listArticles,
  setArticleStatus,
  updateArticle,
} from "@backend/repositories/articles";
import { articleSchema } from "@/modules/admin/lib/schemas";
import { z } from "zod";

const statusSchema = z.object({ status: z.enum(["draft", "published"]) });

export async function GET() {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  return ok({ items: listArticles() });
}

/** ساخت مقاله جدید */
export async function POST(request: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  if (!isSameOrigin(request)) return forbidden("درخواست از منبع نامعتبر رد شد");

  const parsed = await readJson(request, articleSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const article = createArticle({
      ...parsed.data,
      coverImage: parsed.data.coverImage || null,
    });
    revalidatePath("/articles");
    revalidatePath("/");
    return created({ article });
  } catch (error) {
    if (error instanceof Error && String(error.message).includes("UNIQUE")) {
      return conflict("این اسلاگ قبلاً برای مقاله دیگری استفاده شده است");
    }
    console.error("POST /api/admin/articles failed", error);
    return apiError(500, "ذخیره مقاله انجام نشد؛ دوباره تلاش کنید");
  }
}

/** ویرایش مقاله یا تغییر وضعیت انتشار */
export async function PATCH(request: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  if (!isSameOrigin(request)) return forbidden("درخواست از منبع نامعتبر رد شد");

  const body: unknown = await request.json().catch(() => null);
  if (body === null || typeof body !== "object") return apiError(400, "بدنه درخواست معتبر نیست");

  const { id, ...rest } = body as { id?: unknown } & Record<string, unknown>;
  const idNumber = Number(id);
  if (!Number.isInteger(idNumber) || idNumber <= 0) return apiError(422, "شناسه مقاله معتبر نیست");

  const statusOnly = statusSchema.safeParse(rest);
  if (statusOnly.success && Object.keys(rest).length === 1) {
    if (!setArticleStatus(idNumber, statusOnly.data.status)) return notFound("مقاله پیدا نشد");
    revalidatePath("/articles");
    revalidatePath("/");
    return ok({ ok: true });
  }

  const parsed = articleSchema.safeParse(rest);
  if (!parsed.success) {
    const issues: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      issues[issue.path.map(String).join(".") || "form"] ??= issue.message;
    }
    return apiError(422, "اطلاعات مقاله معتبر نیست", issues);
  }

  try {
    const article = updateArticle(idNumber, {
      ...parsed.data,
      coverImage: parsed.data.coverImage || null,
    });
    if (!article) return notFound("مقاله پیدا نشد");
    revalidatePath("/articles");
    revalidatePath(`/articles/${article.slug}`);
    revalidatePath("/");
    return ok({ article });
  } catch (error) {
    if (error instanceof Error && error.message === "SLUG_TAKEN") {
      return conflict("این اسلاگ قبلاً برای مقاله دیگری استفاده شده است");
    }
    console.error("PATCH /api/admin/articles failed", error);
    return apiError(500, "ذخیره مقاله انجام نشد؛ دوباره تلاش کنید");
  }
}

export async function DELETE(request: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  if (!isSameOrigin(request)) return forbidden("درخواست از منبع نامعتبر رد شد");

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) return apiError(422, "شناسه مقاله معتبر نیست");
  if (!deleteArticle(id)) return notFound("مقاله پیدا نشد");

  revalidatePath("/articles");
  revalidatePath("/");
  return noContent();
}
