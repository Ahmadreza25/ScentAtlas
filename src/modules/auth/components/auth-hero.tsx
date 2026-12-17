import { Sparkles } from "lucide-react";

/** هیروی استاتیک ستون تصویری صفحات ورود/ثبت‌نام — بدون بارگذاری صحنهٔ سه‌بعدی */
export function AuthHero() {
  return (
    <div className="from-brand-from/15 to-brand-to/15 relative flex aspect-[4/5] max-h-[520px] w-full items-center justify-center overflow-hidden rounded-3xl border border-primary/10 bg-linear-to-br via-background">
      <div
        aria-hidden
        className="from-brand-from/25 pointer-events-none absolute -top-16 -right-12 size-56 rounded-full bg-linear-to-br to-transparent blur-3xl"
      />
      <div
        aria-hidden
        className="from-brand-to/25 pointer-events-none absolute -bottom-20 -left-10 size-64 rounded-full bg-linear-to-tr to-transparent blur-3xl"
      />

      <svg
        viewBox="0 0 240 360"
        aria-hidden
        className="relative h-[72%] w-auto drop-shadow-2xl"
        fill="none"
      >
        <defs>
          <linearGradient id="auth-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e8cc8a" />
            <stop offset="0.5" stopColor="#c6a15b" />
            <stop offset="1" stopColor="#8a6a2f" />
          </linearGradient>
          <linearGradient id="auth-glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.5" />
            <stop offset="0.45" stopColor="#c6a15b" stopOpacity="0.16" />
            <stop offset="1" stopColor="#174c4b" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id="auth-liquid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c6a15b" stopOpacity="0.85" />
            <stop offset="0.5" stopColor="#b28a3e" stopOpacity="0.75" />
            <stop offset="1" stopColor="#174c4b" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* درب و گردن شیشه */}
        <rect x="86" y="14" width="68" height="40" rx="10" fill="url(#auth-gold)" />
        <rect x="96" y="22" width="48" height="6" rx="3" fill="#ffffff" opacity="0.35" />
        <rect x="102" y="54" width="36" height="32" rx="4" fill="url(#auth-gold)" opacity="0.85" />

        {/* بدنه شیشه */}
        <rect
          x="48"
          y="82"
          width="144"
          height="252"
          rx="30"
          fill="url(#auth-glass)"
          stroke="#c6a15b"
          strokeOpacity="0.55"
          strokeWidth="2.5"
        />
        <rect
          x="60"
          y="96"
          width="18"
          height="200"
          rx="9"
          fill="#ffffff"
          opacity="0.22"
        />

        {/* مایع عطر */}
        <path
          d="M62 206c22-12 46 8 64 0 18-8 36-6 52 2v96a20 20 0 0 1-20 20H82a20 20 0 0 1-20-20v-98Z"
          fill="url(#auth-liquid)"
        />
        <ellipse cx="120" cy="207" rx="58" ry="9" fill="#e8cc8a" opacity="0.45" />

        {/* برچسب شیشه */}
        <rect
          x="78"
          y="238"
          width="84"
          height="62"
          rx="8"
          fill="#0e1b18"
          opacity="0.72"
          stroke="#c6a15b"
          strokeOpacity="0.7"
          strokeWidth="1.5"
        />
        <path d="M120 252l4.2 8.8 9.8 1.2-7.2 6.6 1.8 9.6-8.6-4.8-8.6 4.8 1.8-9.6-7.2-6.6 9.8-1.2L120 252Z" fill="#e8cc8a" />
        <rect x="98" y="284" width="44" height="4" rx="2" fill="#e8cc8a" opacity="0.75" />
      </svg>

      <div className="pointer-events-none absolute inset-x-6 bottom-6 text-center">
        <div className="mb-2 flex items-center justify-center gap-2">
          <Sparkles className="size-5 text-gold" aria-hidden />
          <span className="text-lg font-bold">اطلس رایحه</span>
        </div>
        <p className="text-muted-foreground mx-auto max-w-xs text-sm">
          مرجع فارسی معرفی عطرها، نت‌ها و خانواده‌های رایحه
        </p>
      </div>
    </div>
  );
}
