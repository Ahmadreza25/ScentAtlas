import { NextResponse } from "next/server";
import { getSessionUser } from "@backend/http/session";
import { isEmailAdmin } from "@backend/services/auth";
import type { MeResponse } from "@/types/auth";

/** کاربر جاری بر اساس کوکی نشست؛ برای منوی هدر */
export async function GET() {
  const user = await getSessionUser();
  // نقش ادمین از ADMIN_EMAILS محاسبه می‌شود تا تغییر متغیر محیطی بلافاصله اعمال شود
  return NextResponse.json<MeResponse>({ user, isAdmin: user ? isEmailAdmin(user.email) : false });
}
