"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CirclePlus, House, Info, Rocket, SprayCan, Sparkles, type LucideIcon } from "lucide-react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { siteConfig } from "@/lib/site-config";

interface SiteSidebarProps {
  /** حالت باز (آیکون + متن) یا بسته (فقط آیکون) */
  isOpen: boolean;
  /** بعد از کلیک روی هر لینک، منو بسته می‌شود */
  onNavigate: () => void;
}

const navIcons: Record<string, LucideIcon> = {
  "/": House,
  "/perfumes": SprayCan,
  "/perfumes/share": CirclePlus,
  "/notes": Sparkles,
  "/about": Info,
};

export function SiteSidebar({ isOpen, onNavigate }: SiteSidebarProps) {
  const pathname = usePathname();

  // فقط دقیق‌ترین مسیر فعال است؛ مثلاً در /perfumes/share آیتم «عطرها» فعال نشود
  const activeHref = siteConfig.nav
    .map((item) => item.href)
    .filter((href) =>
      href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`),
    )
    .sort((a, b) => b.length - a.length)[0];

  const isActive = (href: string) => href === activeHref;

  return (
    <aside
      id="site-sidebar"
      aria-label="منوی کناری"
      className={cn(
        "bg-background fixed start-0 top-16 bottom-0 z-40 flex flex-col border-e",
        "transition-[width] duration-300 ease-in-out",
        // موبایل: ریل مخفی و فقط به‌صورت کشوی بازشونده؛ دسکتاپ: ریل آیکونی همیشگی
        isOpen ? "flex w-64 shadow-xl" : "hidden md:flex w-16",
      )}
    >
      <nav className="flex flex-1 flex-col gap-1 overflow-hidden p-2" aria-label="ناوبری اصلی">
        {siteConfig.nav.map((item) => {
          const Icon = navIcons[item.href] ?? Sparkles;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              title={isOpen ? undefined : item.title}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-10 items-center rounded-lg text-sm transition-colors",
                isOpen ? "gap-3 px-2.5" : "justify-center",
                active
                  ? "bg-secondary text-secondary-foreground font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="size-5 shrink-0" aria-hidden />
              <span
                className={cn(
                  "overflow-hidden whitespace-nowrap transition-opacity duration-300",
                  isOpen ? "opacity-100" : "w-0 opacity-0",
                )}
              >
                {item.title}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t p-2">
        {isOpen ? (
          <Badge variant="secondary" className="h-8 w-full justify-center gap-1.5">
            <Rocket className="size-3" aria-hidden />
            فروشگاه به‌زودی
          </Badge>
        ) : (
          <span
            title="فروشگاه به‌زودی"
            className="text-muted-foreground hover:bg-muted flex size-10 items-center justify-center rounded-lg"
          >
            <Rocket className="size-5" aria-hidden />
          </span>
        )}
      </div>
    </aside>
  );
}
