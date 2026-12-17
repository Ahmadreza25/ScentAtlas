/** مسیر بازگشت فقط داخلی است تا از open redirect جلوگیری شود */
export function safeNextPath(next: string | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return "/";
  }
  return next;
}

/** لینک بین صفحات ورود و ثبت‌نام با حفظ مسیر بازگشت */
export function authHref(path: "/login" | "/register", nextPath: string): string {
  return nextPath === "/" ? path : `${path}?next=${encodeURIComponent(nextPath)}`;
}
