import type { NextRequest } from "next/server";
import { requireUser } from "@backend/http/guards";
import { apiError, forbidden, ok } from "@backend/http/responses";
import { isSameOrigin, readJson } from "@backend/http/validation";
import { AuthError, updateProfileName } from "@backend/services/auth";
import { profileSchema } from "@/modules/auth/lib/schema";
import type { MeResponse } from "@/types/auth";

/** ویرایش نام نمایشی کاربر واردشده */
export async function PATCH(request: NextRequest) {
  if (!isSameOrigin(request)) return forbidden("درخواست معتبر نیست");

  const guard = await requireUser();
  if (!guard.ok) return guard.response;

  const parsed = await readJson(request, profileSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const user = updateProfileName(guard.user.id, parsed.data.name);
    return ok<MeResponse>({ user });
  } catch (error) {
    if (error instanceof AuthError && error.code === "USER_NOT_FOUND") {
      return forbidden("حساب کاربری پیدا نشد");
    }
    console.error("PATCH /api/auth/profile failed", error);
    return apiError(500, "ذخیره تغییرات انجام نشد؛ دوباره تلاش کنید");
  }
}
