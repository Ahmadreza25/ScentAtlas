import type { SessionUser } from "@/types/auth";
import { getSessionUser } from "./session";
import { forbidden, unauthorized } from "./responses";
import { isEmailAdmin } from "../services/auth";

type GuardResult = { ok: true; user: SessionUser } | { ok: false; response: Response };

/** فقط کاربر واردشده */
export async function requireUser(): Promise<GuardResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, response: unauthorized() };
  return { ok: true, user };
}

/** فقط مدیر — نقش از ADMIN_EMAILS به‌صورت زنده محاسبه می‌شود (منبع حقیقت متغیر محیطی است) */
export async function requireAdmin(): Promise<GuardResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, response: unauthorized() };
  if (!isEmailAdmin(user.email)) return { ok: false, response: forbidden("این بخش فقط برای مدیران است") };
  return { ok: true, user };
}
