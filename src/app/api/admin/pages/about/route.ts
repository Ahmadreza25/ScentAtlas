import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { forbidden, ok } from "@backend/http/responses";
import { requireAdmin } from "@backend/http/guards";
import { isSameOrigin, readJson } from "@backend/http/validation";
import { getAboutContent, saveAboutContent } from "@backend/repositories/site-pages";
import { aboutContentSchema } from "@/modules/about/lib/content";

export async function GET() {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  return ok({ content: getAboutContent() });
}

/** ذخیره محتوای صفحه درباره ما؛ فقط ادمین و از همان مبدأ */
export async function PATCH(request: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  if (!isSameOrigin(request)) return forbidden("درخواست از منبع نامعتبر رد شد");

  const parsed = await readJson(request, aboutContentSchema);
  if (!parsed.ok) return parsed.response;

  saveAboutContent(parsed.data);
  revalidatePath("/about");
  return ok({ content: parsed.data });
}
