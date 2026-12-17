import type { NextRequest } from "next/server";
import { ok } from "@backend/http/responses";
import { getSessionUser } from "@backend/http/session";
import { getPerfumeActionStates } from "@backend/repositories/likes";

/** حداکثر تعداد عطر در یک درخواست دسته‌ای کارت‌ها */
const MAX_SLUGS = 100;

/** دریافت دسته‌ای وضعیت لایک/ذخیره و شمارنده‌ها برای چند عطر (برای کارت‌های لیست) */
export async function GET(request: NextRequest) {
  const raw = new URL(request.url).searchParams.get("slugs") ?? "";
  const slugs = [
    ...new Set(
      raw
        .split(",")
        .map((slug) => slug.trim())
        .filter(Boolean),
    ),
  ].slice(0, MAX_SLUGS);

  const user = await getSessionUser();
  return ok(getPerfumeActionStates(slugs, user?.id ?? null));
}
