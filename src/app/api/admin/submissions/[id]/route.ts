import type { NextRequest } from "next/server";
import { z } from "zod";
import { forbidden, notFound, ok } from "@backend/http/responses";
import { requireAdmin } from "@backend/http/guards";
import { isSameOrigin, readJson } from "@backend/http/validation";
import { updateSubmissionStatus } from "@backend/repositories/submissions";

const patchSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]),
});

/** تأیید یا رد معرفی عطر — فقط ادمین */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  if (!isSameOrigin(request)) return forbidden("درخواست از منبع نامعتبر رد شد");

  const parsed = await readJson(request, patchSchema);
  if (!parsed.ok) return parsed.response;

  const { id } = await params;
  const submission = updateSubmissionStatus(Number(id), parsed.data.status);
  if (!submission) return notFound("معرفی موردنظر پیدا نشد");

  return ok({ submission });
}
