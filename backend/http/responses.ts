import type { ApiErrorBody } from "@/types/auth";

/** پاسخ موفق با کد ۲۰۰ */
export function ok<T>(data: T, init?: ResponseInit): Response {
  return Response.json(data, init);
}

/** پاسخ ساخت موفق با کد ۲۰۱ */
export function created<T>(data: T): Response {
  return Response.json(data, { status: 201 });
}

/** پاسخ خالی با کد ۲۰۴ */
export function noContent(): Response {
  return new Response(null, { status: 204 });
}

/** خطای استاندارد API با پیام فارسی و کد وضعیت مناسب */
export function apiError(status: number, error: string, issues?: Record<string, string>): Response {
  const body: ApiErrorBody = issues ? { error, issues } : { error };
  return Response.json(body, { status });
}

export const badRequest = (message = "درخواست نامعتبر است") => apiError(400, message);
export const unauthorized = (message = "برای ادامه باید وارد حساب شوید") => apiError(401, message);
export const forbidden = (message = "دسترسی به این بخش مجاز نیست") => apiError(403, message);
export const notFound = (message = "موردی پیدا نشد") => apiError(404, message);
export const conflict = (message = "این مورد قبلاً ثبت شده است") => apiError(409, message);
export const tooManyRequests = (message = "تعداد درخواست‌ها زیاد است؛ کمی بعد تلاش کنید") =>
  apiError(429, message);
export const serverError = (message = "خطایی در سرور رخ داد") => apiError(500, message);
