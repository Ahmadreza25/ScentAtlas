"use client";

import { useState } from "react";
import type { SearchItem } from "@/modules/search/lib/search";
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
  /** آیتم‌های ایندکس جست‌وجو — از سرور (دیتابیس) ساخته و به هدر پاس می‌شود */
  searchItems: SearchItem[];
}

export function SiteShell({ children, faYear, searchItems }: SiteShellProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <>
      <SiteSidebar isOpen={isMenuOpen} onNavigate={() => setIsMenuOpen(false)} />
      {/* پرده تیره پشت کشوی منو — فقط در موبایل که سایدبار اورلی است */}
      {isMenuOpen ? (
        <div
          className="bg-black/50 fixed inset-0 z-30 md:hidden"
          aria-hidden
          onClick={() => setIsMenuOpen(false)}
        />
      ) : null}
      <div className="flex min-h-svh flex-col">
        <SiteHeader
          isMenuOpen={isMenuOpen}
          onMenuToggle={() => setIsMenuOpen((open) => !open)}
          searchItems={searchItems}
        />
        <div className="flex flex-1 flex-col md:ps-16">
          <main className="flex-1">{children}</main>
          <SiteFooter faYear={faYear} />
        </div>
      </div>
    </>
  );
}
