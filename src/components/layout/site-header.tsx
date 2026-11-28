"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, PenLine, Sparkles, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";
import { GlobalSearch } from "@/modules/search/components/global-search";
import { UserMenu } from "@/modules/auth/components/user-menu";
import type { SearchItem } from "@/modules/search/lib/search";
import { ThemeToggle } from "./theme-toggle";

interface SiteHeaderProps {
  isMenuOpen: boolean;
  onMenuToggle: () => void;
  searchItems: SearchItem[];
}

/** لینک‌های ثانویه که در منوی پایین موبایل جا نشده‌اند و به dropdown همبرگر می‌روند */
const dropdownLinks = [
  { href: "/brands", label: "برندها", icon: Sparkles },
  { href: "/perfumes/share", label: "معرفی عطر", icon: PenLine },
  { href: "/articles", label: "مقالات", icon: Star },
];

export function SiteHeader({ isMenuOpen, onMenuToggle, searchItems }: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const onHamburgerClick = () => {
    // دسکتاپ: تغییر حالت ریل آیکونی؛ موبایل: باز و بسته کردن dropdown
    if (window.matchMedia("(min-width: 768px)").matches) {
      onMenuToggle();
    } else {
      setMobileMenuOpen((open) => !open);
    }
  };

  /** با کلیک روی هر لینک داخل dropdown، منو بسته می‌شود */
  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="bg-background/80 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 w-full border-b backdrop-blur">
      {/* فاصله ابتدای ثابت (ps-4) تا دکمه منو دقیقاً بالای ریل آیکونی سایدبار قرار بگیرد */}
      <div className="flex h-16 w-full items-center gap-4 ps-4 pe-4 sm:pe-6">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label={mobileMenuOpen ? "بستن منو" : "باز کردن منو"}
            aria-expanded={mobileMenuOpen || isMenuOpen}
            aria-controls="site-sidebar"
            onClick={onHamburgerClick}
          >
            <Menu className="size-5" />
          </Button>
          <Link href="/" className="flex items-center gap-2.5">
            <span className="from-brand-from to-brand-to flex size-9 items-center justify-center rounded-xl bg-linear-to-br text-white">
              <Sparkles className="size-5" aria-hidden />
            </span>
            <span className="leading-tight">
              <span className="block font-bold">{siteConfig.name}</span>
              <span dir="ltr" className="text-muted-foreground block text-[10px] font-medium">
                {siteConfig.englishName}
              </span>
            </span>
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-end md:justify-center md:px-4">
          <GlobalSearch items={searchItems} />
        </div>

        <div className="hidden items-center gap-1.5 md:flex">
          <Badge variant="outline" className="hidden lg:inline-flex">
            فروشگاه به‌زودی
          </Badge>
          <UserMenu />
          <ThemeToggle />
        </div>
      </div>

      {/* منوی کشویی همبرگر — فقط موبایل؛ لینک‌های ثانویه، حساب کاربری و تغییر تم */}
      {mobileMenuOpen ? (
        <div
          id="mobile-nav-menu"
          className="bg-background/95 absolute inset-x-0 top-full z-50 border-b shadow-lg backdrop-blur md:hidden"
        >
          <nav aria-label="منوی موبایل" className="py-2">
            {dropdownLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={closeMobileMenu}
                className="hover:bg-muted flex items-center gap-3 px-4 py-3 text-sm transition-colors"
              >
                <Icon className="text-muted-foreground size-4" aria-hidden />
                {label}
              </Link>
            ))}
            <div className="bg-border mx-4 my-1 h-px" aria-hidden />
            <div className="flex items-center justify-between px-4 py-2">
              <span className="text-sm font-medium">حساب کاربری</span>
              <UserMenu />
            </div>
            <div className="flex items-center justify-between px-4 py-2">
              <span className="text-sm font-medium">تغییر تم</span>
              <ThemeToggle />
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
