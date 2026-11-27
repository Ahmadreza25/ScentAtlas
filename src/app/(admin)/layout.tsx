import type { ReactNode } from "react";
import Link from "next/link";
import { LayoutDashboard, LogOut, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

/** چیدمان اختصاصی پنل مدیریت — جدا از پوسته عمومی سایت */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background flex min-h-svh flex-col">
      <header className="bg-card sticky top-0 z-40 border-b">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-2.5">
            <span className="from-brand-from to-brand-to flex size-8 items-center justify-center rounded-lg bg-linear-to-br text-white">
              <ShieldCheck className="size-4" aria-hidden />
            </span>
            <span className="font-bold">پنل مدیریت {siteConfig.name}</span>
            <span className="bg-secondary text-secondary-foreground rounded-full px-2 py-0.5 text-[10px] font-medium">
              فقط مدیران
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Link
              href="/"
              className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition-colors"
            >
              <LogOut className="size-4 rotate-180" aria-hidden />
              بازگشت به سایت
            </Link>
            <Link
              href="/admin"
              className="text-foreground bg-primary/10 flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium"
            >
              <LayoutDashboard className="size-4" aria-hidden />
              داشبورد
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10">{children}</main>

      <footer className="text-muted-foreground border-t px-6 py-4 text-center text-xs">
        پنل مدیریت {siteConfig.name} — دسترسی محدود به مدیران
      </footer>
    </div>
  );
}
