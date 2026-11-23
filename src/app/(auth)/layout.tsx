import type { ReactNode } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

/** چیدمان صفحات ورود و ثبت‌نام — بدون سایدبار و هدر سایت */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="bg-muted/30 flex min-h-svh flex-col items-center justify-center gap-6 p-6">
      <Link href="/" className="flex items-center gap-2.5">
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

      <div className="bg-background w-full max-w-sm rounded-2xl border p-6 shadow-sm">{children}</div>

      <Link href="/" className="text-muted-foreground hover:text-foreground text-sm transition-colors">
        بازگشت به سایت
      </Link>
    </main>
  );
}
