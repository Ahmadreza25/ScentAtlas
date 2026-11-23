import type { ApiErrorBody } from "@/types/auth";

/** خطای API با پیام فارسی و خطاهای فیلدبه‌فیلد */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly issues: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
}

/** فراخوانی API داخلی سایت؛ پاسخ JSON را برمی‌گرداند و خطاها را به ApiError تبدیل می‌کند */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const isFormData = options.body instanceof FormData;

  const response = await fetch(path, {
    method: options.method ?? "GET",
    headers: options.body === undefined || isFormData ? undefined : { "Content-Type": "application/json" },
    body:
      options.body === undefined
        ? undefined
        : isFormData
          ? (options.body as FormData)
          : JSON.stringify(options.body),
    signal: options.signal,
    cache: "no-store",
  });

  const isJson = response.headers.get("content-type")?.includes("application/json");
  const payload: unknown = isJson ? await response.json() : null;

  if (!response.ok) {
    const body = payload as ApiErrorBody | null;
    throw new ApiError(response.status, body?.error ?? "خطایی رخ داد؛ دوباره تلاش کنید", body?.issues);
  }

  return payload as T;
}
