"use client";

import { useState } from "react";
import type { SearchItem } from "@/modules/search/lib/search";
import { MobileBottomBar } from "./mobile-bottom-bar";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { SiteSidebar } from "./site-sidebar";

/**
 * پوسته صفحات سایت: سایدبار ناوبری + هدر + محتوا.
 * دسکتاپ: ریل آیکونی همیشگی در سمت راست (start در RTL) که با دکمه سه‌خط هدر
 * به حالت باز (آیکون + متن) تغییر می‌کند.
 * موبایل: ریل و کشو حذف شده‌اند؛ ناوبری با نوار پایین اپلیکیشنی انجام می‌شود.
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
      <div className="flex min-h-svh flex-col">
        <SiteHeader
          isMenuOpen={isMenuOpen}
          onMenuToggle={() => setIsMenuOpen((open) => !open)}
          searchItems={searchItems}
        />
        <div className="flex flex-1 flex-col pb-14 md:pb-0 md:ps-16">
          <main className="flex-1">{children}</main>
          <SiteFooter faYear={faYear} />
        </div>
      </div>
      <MobileBottomBar />
    </>
  );
}
