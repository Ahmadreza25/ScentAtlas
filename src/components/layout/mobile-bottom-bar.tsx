"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  House,
  Menu,
  PenLine,
  SprayCan,
  Sparkles,
  Star,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";
import { UserMenu } from "@/modules/auth/components/user-menu";
import { ThemeToggle } from "./theme-toggle";

interface BottomBarItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/** سه مقصد اصلی نوار پایین؛ مقصد چهارم دکمه «منو» است که پنل dropdown را باز می‌کند */
const items: BottomBarItem[] = [
  { href: "/", label: "خانه", icon: House },
  { href: "/perfumes", label: "عطرها", icon: SprayCan },
  { href: "/notes", label: "نت‌ها", icon: Sparkles },
];

/** لینک‌های ثانویه داخل پنل «منو» */
const menuLinks = [
  { href: "/about", label: "درباره ما", icon: House },
  { href: "/brands", label: "برندها", icon: Sparkles },
  { href: "/perfumes/share", label: "معرفی عطر", icon: PenLine },
  { href: "/articles", label: "مقالات", icon: Star },
];

/** نوار ناوبری پایین صفحه — فقط در موبایل، به سبک اپلیکیشنی؛ آخرین دکمه «منو» است */
export function MobileBottomBar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      {/* پنل منو — بالای نوار، فقط موبایل */}
      {menuOpen ? (
        <div
          id="mobile-menu-panel"
          className="bg-background/95 fixed inset-x-0 bottom-14 z-40 border-t shadow-[0_-8px_24px_rgba(0,0,0,0.15)] backdrop-blur md:hidden"
        >
          <nav aria-label="منوی موبایل" className="py-2">
            <div className="flex items-center justify-between px-4 py-1">
              <span className="text-xs font-medium text-muted-foreground">منو</span>
              <button
                type="button"
                aria-label="بستن منو"
                className="text-muted-foreground hover:text-foreground rounded-lg p-1.5 transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
            {menuLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "hover:bg-muted flex items-center gap-3 px-4 py-3 text-sm transition-colors",
                  isActive(href) && "text-primary font-medium",
                )}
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
            <div className="flex items-center justify-between px-4 pb-2 pt-1">
              <span className="text-sm font-medium">تغییر تم</span>
              <ThemeToggle />
            </div>
          </nav>
        </div>
      ) : null}

      <nav
        aria-label="منوی پایین موبایل"
        className="bg-background/95 fixed inset-x-0 bottom-0 z-50 border-t backdrop-blur md:hidden"
      >
        <ul className="grid grid-cols-4 pb-[env(safe-area-inset-bottom)]">
          {items.map(({ href, label, icon: Icon }) => {
            const active = isActive(href) && !menuOpen;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors",
                    active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                  {label}
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu-panel"
              onClick={() => setMenuOpen((open) => !open)}
              className={cn(
                "flex w-full flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors",
                menuOpen ? "text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {menuOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
              منو
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
