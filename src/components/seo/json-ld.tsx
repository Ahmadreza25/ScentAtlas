/**
 * تزریق داده‌های ساختاریافته Schema.org برای موتورهای جست‌وجو.
 * خروجی JSON.stringify پیش از قرارگرفتن داخل `dangerouslySetInnerHTML` به‌طور امن escape می‌شود
 * تا محتوای قابل‌ویرایش توسط کاربر (نام عطر، متن درباره ما و…) نتواند اسکریپت درون‌خطی تزریق کند.
 */
const JSON_LD_ESCAPE: Record<string, string> = {
  "<": "\\u003C",
  ">": "\\u003E",
  "&": "\\u0026",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029",
};

/** سریال‌سازی امن JSON برای تزریق درون‌خطی: < > & و جداکننده‌های خط یونیکد escape می‌شوند */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, (character) => JSON_LD_ESCAPE[character]);
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
