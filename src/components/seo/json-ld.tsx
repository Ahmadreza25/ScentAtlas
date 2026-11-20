/** تزریق داده‌های ساختاریافته Schema.org برای موتورهای جست‌وجو */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
