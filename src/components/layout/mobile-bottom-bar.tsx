"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Info, SprayCan, Sparkles, type LucideIcon } from "lucide-react";
import { cn } from "cn";

interface BottomBarItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/** چهار مقصد اصلی منوی پایین موبایل */
const items: BottomBarItem[] = [
  { href: "/", label: "خانه", icon: House },
  { href: "/perfumes", label: "عطرها", icon: SprayCan },
  { href: "/notes", label: "نت‌ها", icon: Sparkles },
  { href: "/about", label: "درباره ما", icon: Info },
];

/** نوار ناوبری پایین صفحه — فقط در موبایل، به سبک اپلیکیشنی */
export function MobileBottomBar() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav
      aria-label="منوی پایین موبایل"
      className="bg-background/95 fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-4 pb-[env(safe-area-inset-bottom)]">
        {items.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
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
      </ul>
    </nav>
  );
}
