import { ArrowLeft } from "lucide-react";

const steps = [
  { label: "ورود مدیر", detail: "با نقش admin" },
  { label: "افزودن یا ویرایش محتوا", detail: "عطر، مقاله، بنر" },
  { label: "ذخیره پیش‌نویس", detail: "دیده نمی‌شود" },
  { label: "پیش‌نمایش", detail: "بررسی نهایی" },
  { label: "انتشار", detail: "وضعیت منتشرشده" },
  { label: "نمایش در سایت", detail: "صفحه‌های عمومی" },
];

/** نوار چرخه محتوا — همان رویه‌ای که پنل مدیریت پیاده می‌کند */
export function WorkflowStrip({ current }: { current?: number }) {
  return (
    <section aria-label="چرخه انتشار محتوا" className="bg-card rounded-2xl border p-4">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-2">
        {steps.map((step, index) => {
          const isCurrent = current === index;
          return (
            <li key={step.label} className="flex items-center gap-2">
              <span
                className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${
                  isCurrent
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background"
                }`}
              >
                <span className="font-bold tabular-nums">{index + 1}</span>
                <span className="font-medium">{step.label}</span>
                <span className={isCurrent ? "text-primary-foreground/80" : "text-muted-foreground"}>
                  · {step.detail}
                </span>
              </span>
              {index < steps.length - 1 ? (
                <ArrowLeft className="text-muted-foreground size-3.5 shrink-0" aria-hidden />
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
