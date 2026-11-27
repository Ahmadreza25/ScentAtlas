import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSessionUser } from "@backend/http/session";
import { isEmailAdmin } from "@backend/services/auth";
import type { SessionUser } from "@/types/auth";

/** هر صفحه پنل مدیریت پشت این گارد رندر می‌شود؛ خواندن کوکی آن را داینامیک می‌کند */
export async function requireAdminPage(nextPath = "/admin"): Promise<SessionUser> {
  await connection();

  const user = await getSessionUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  // دسترسی ادمین از ADMIN_EMAILS محاسبه می‌شود؛ نقش ذخیره‌شده منبع حقیقت نیست
  if (!isEmailAdmin(user.email)) redirect("/");

  return user;
}
