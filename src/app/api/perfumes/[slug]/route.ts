import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isSameOrigin, readJson } from "@backend/http/validation";
import { forbidden, notFound, ok } from "@backend/http/responses";
import { requireAdmin } from "@backend/http/guards";
import { getPerfumeBySlug, setPerfumeFeatured } from "@backend/repositories/perfumes";

const patchSchema = z.object({ featured: z.boolean() });

/** جزئیات یک عطر */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const perfume = getPerfumeBySlug(slug);
  if (!perfume) return notFound("عطری با این شناسه پیدا نشد");
  return ok({ perfume });
}

/** تغییر وضعیت «شاخص» — فقط ادمین */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  if (!isSameOrigin(request)) return forbidden("درخواست از منبع نامعتبر رد شد");

  const parsed = await readJson(request, patchSchema);
  if (!parsed.ok) return parsed.response;

  const { slug } = await params;
  if (!setPerfumeFeatured(slug, parsed.data.featured)) {
    return notFound("عطری با این شناسه پیدا نشد");
  }

  revalidatePath("/");
  revalidatePath("/perfumes");
  revalidatePath(`/perfumes/${slug}`);

  const perfume = getPerfumeBySlug(slug);
  return ok({ perfume });
}
