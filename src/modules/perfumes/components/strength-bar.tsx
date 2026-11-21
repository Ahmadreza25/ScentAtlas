import { toFaDigits } from "@/lib/format";

/** نوار نمایش شدت (ماندگاری یا پراکندگی رایحه) */
export function StrengthBar({ label, value, max = 10 }: { label: string; value: number; max?: number }) {
  const percent = Math.round((value / max) * 100);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span dir="ltr" className="font-medium">
          {toFaDigits(value)}/{toFaDigits(max)}
        </span>
      </div>
      <div className="bg-muted h-2 overflow-hidden rounded-full" role="presentation">
        <div
          className="from-peach-light to-brand-to h-full rounded-full bg-linear-to-r"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
