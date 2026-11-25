import type { NextRequest } from "next/server";
import { apiError, forbidden, notFound, ok } from "@backend/http/responses";
import { requireAdmin } from "@backend/http/guards";
import { isSameOrigin, readJson } from "@backend/http/validation";
import { countAdmins, getUserById, setUserRole } from "@backend/repositories/users";
import { userRoleSchema } from "@/modules/admin/lib/schemas";

/** تغییر نقش کاربر در بخش «کاربران و دسترسی‌ها» */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  if (!isSameOrigin(request)) return forbidden("درخواست از منبع نامعتبر رد شد");

  const parsed = await readJson(request, userRoleSchema);
  if (!parsed.ok) return parsed.response;

  const { id } = await params;
  const userId = Number(id);
  if (!Number.isInteger(userId) || userId <= 0) return apiError(422, "شناسه کاربر معتبر نیست");

  const target = getUserById(userId);
  if (!target) return notFound("کاربر پیدا نشد");

  if (userId === guard.user.id && parsed.data.role !== "admin") {
    return apiError(400, "نقش حساب خودتان را نمی‌توانید تغییر دهید");
  }
  if (target.role === "admin" && parsed.data.role === "user" && countAdmins() <= 1) {
    return apiError(409, "حداقل یک مدیر باید در سایت باقی بماند");
  }

  setUserRole(userId, parsed.data.role);
  return ok({ user: { ...target, role: parsed.data.role } });
}
