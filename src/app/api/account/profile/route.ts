import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { apiError } from "@backend/http/responses";
import { requireUser } from "@backend/http/guards";
import { readJson } from "@backend/http/validation";
import { updateUserProfile } from "@backend/repositories/users";
import { profileSchema } from "@/modules/account/lib/schema";

/** ویرایش پروفایل کاربر واردشده (فعلاً نام نمایشی) */
export async function PATCH(request: NextRequest) {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;

  const parsed = await readJson(request, profileSchema);
  if (!parsed.ok) return parsed.response;

  const user = updateUserProfile(guard.user.id, parsed.data.name);
  if (!user) return apiError(404, "کاربر پیدا نشد");

  return NextResponse.json({ user });
}
