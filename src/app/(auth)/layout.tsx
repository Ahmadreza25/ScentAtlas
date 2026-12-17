import type { ReactNode } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { AuthHero } from "@/modules/auth/components/auth-hero";

/** چیدمان صفحات ورود و ثبت‌نام — دو ستونه در دسکتاپ (شیشه 3D + فرم) */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="bg-muted/30 flex min-h-svh flex-col items-center justify-center gap-6 p-4 sm:p-6 lg:p-8" dir="rtl">
      <Link href="/" className="mb-2 flex items-center gap-2.5" aria-label={`${siteConfig.name} - خانه`}>
        <span className="from-brand-from to-brand-to flex size-10 items-center justify-center rounded-xl bg-linear-to-br text-white">
          <Sparkles className="size-5" aria-hidden />
        </span>
        <span className="leading-tight">
          <span className="block font-bold">{siteConfig.name}</span>
          <span dir="ltr" className="text-muted-foreground block text-[10px] font-medium">
            {siteConfig.englishName}
          </span>
        </span>
      </Link>

      <div className="grid w-full max-w-4xl items-center gap-8 lg:grid-cols-2">
        {/* ستون تصویری فقط در دسکتاپ */}
        <div className="hidden lg:block">
          <AuthHero />
        </div>

        {/* ستون فرم */}
        <div className="mx-auto flex w-full max-w-md flex-col justify-center">
          <div className="bg-card/80 rounded-2xl border p-6 shadow-xl backdrop-blur-sm sm:p-8">
            {children}
          </div>

          <p className="text-muted-foreground mt-6 text-center text-xs">
            برای آشنایی بیشتر با {siteConfig.name}{" "}
            <Link href="/about" className="underline hover:text-foreground">
              دربارهٔ ما
            </Link>{" "}
            را ببینید.
          </p>
        </div>
      </div>

      <Link href="/" className="text-muted-foreground hover:text-foreground text-sm transition-colors">
        بازگشت به سایت
      </Link>
    </main>
  );
}
