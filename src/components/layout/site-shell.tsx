"use client";

import { useState } from "react";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { SiteSidebar } from "./site-sidebar";

/**
 * پوسته صفحات سایت: سایدبار ناوبری + هدر + محتوا.
 * سایدبار در سمت راست (start در RTL) همیشه به‌صورت ریل آیکونی بسته است
 * و با دکمه سه‌خط هدر به حالت باز (آیکون + متن) تغییر می‌کند.
 */
interface SiteShellProps {
  children: React.ReactNode;
  /** سال جاری شمسی — از سرور با "use cache" محاسبه و به فوتر پاس داده می‌شود */
  faYear: string;
}

export function SiteShell({ children, faYear }: SiteShellProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <>
      <SiteSidebar isOpen={isMenuOpen} onNavigate={() => setIsMenuOpen(false)} />
      <div className="flex min-h-svh flex-col ps-16">
        <SiteHeader isMenuOpen={isMenuOpen} onMenuToggle={() => setIsMenuOpen((open) => !open)} />
        <main className="flex-1">{children}</main>
        <SiteFooter faYear={faYear} />
      </div>
    </>
  );
}
