import type { ZodType } from "zod";
import { apiError } from "./responses";

type ParseResult<T> = { ok: true; data: T } | { ok: false; response: Response };

/**
 * خواندن بدنه JSON و اعتبارسنجی با Zod.
 * خطاهای هر فیلد به شکل `issues` برمی‌گردند تا فرم بتواند کنار همان فیلد نشان دهد.
 */
export async function readJson<T>(request: Request, schema: ZodType<T>): Promise<ParseResult<T>> {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return { ok: false, response: apiError(400, "بدنه درخواست باید JSON معتبر باشد") };
  }

  return validate(schema, payload);
}

/** اعتبارسنجی یک شیء از پیش خوانده‌شده (مثلاً فیلد payload در multipart) */
export function validate<T>(schema: ZodType<T>, payload: unknown): ParseResult<T> {
  const result = schema.safeParse(payload);
  if (!result.success) {
    const issues: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const field = issue.path.map(String).join(".") || "form";
      issues[field] ??= issue.message;
    }
    return {
      ok: false,
      response: apiError(422, "اطلاعات ارسالی معتبر نیست", issues),
    };
  }

  return { ok: true, data: result.data };
}

/** جلوگیری از درخواست‌های cross-site برای عملیات حساس با کوکی */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // درخواست‌های server-to-server بدون Origin مجازند
  return origin === new URL(request.url).origin;
}
