"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  Images,
  LayoutDashboard,
  Megaphone,
  SearchCheck,
  Shapes,
  SprayCan,
  Store,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";

interface NavItem {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const adminSections: NavItem[] = [
  { href: "/admin", label: "داشبورد", description: "نمای کلی سایت", icon: LayoutDashboard },
  { href: "/admin/perfumes", label: "مدیریت عطرها", description: "افزودن، ویرایش، حذف", icon: SprayCan },
  {
    href: "/admin/taxonomy",
    label: "دسته‌ها و ویژگی‌ها",
    description: "برند، خانواده، فصل، تگ",
    icon: Shapes,
  },
  { href: "/admin/banners", label: "تبلیغات و بنرها", description: "جایگاه و بازه نمایش", icon: Megaphone },
  { href: "/admin/media", label: "کتابخانه رسانه", description: "آپلود و مدیریت تصویر", icon: Images },
  { href: "/admin/content", label: "برندها", description: "ساخت، ویرایش، صفحه برند", icon: Store },
  { href: "/admin/pages/about", label: "صفحه درباره ما", description: "متن، نقشه راه و سئو", icon: FileText },
  { href: "/admin/users", label: "کاربران و دسترسی‌ها", description: "نقش‌ها و مدیران", icon: Users },
  { href: "/admin/seo", label: "تنظیمات سئو", description: "عنوان، توضیحات، تصویر", icon: SearchCheck },
];

export function AdminNav({ draftCount }: { draftCount: number }) {
  const pathname = usePathname();

  return (
    <nav aria-label="بخش‌های مدیریت" className="bg-card h-fit rounded-2xl border p-2">
      <ul className="space-y-1">
        {adminSections.map((item) => {
          const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-start gap-2.5 rounded-xl px-2.5 py-2 text-sm transition-colors",
                  active ? "bg-primary text-primary-foreground" : "hover:bg-muted",
                )}
              >
                <item.icon className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span className="min-w-0">
                  <span className="block font-medium">{item.label}</span>
                  <span
                    className={cn(
                      "block text-[11px]",
                      active ? "text-primary-foreground/80" : "text-muted-foreground",
                    )}
                  >
                    {item.description}
                  </span>
                </span>
                {item.href === "/admin/perfumes" && draftCount > 0 ? (
                  <span
                    className={cn(
                      "ms-auto rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                      active
                        ? "bg-primary-foreground/20"
                        : "bg-amber-500/15 text-amber-700 dark:text-amber-400",
                    )}
                    aria-label={`${draftCount} پیش‌نویس`}
                  >
                    {draftCount}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
