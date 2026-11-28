"use client";

import Link from "next/link";
import { Menu, Sparkles } from "lucide-react";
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

export function SiteHeader({ isMenuOpen, onMenuToggle, searchItems }: SiteHeaderProps) {
  return (
    <header className="bg-background/80 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 w-full border-b backdrop-blur">
      {/* فاصله ابتدای ثابت (ps-4) تا دکمه منو دقیقاً بالای ریل آیکونی سایدبار قرار بگیرد */}
      <div className="flex h-16 w-full items-center gap-4 ps-4 pe-4 sm:pe-6">
        <div className="flex items-center gap-2">
          {/* دکمه سه‌خط فقط دسکتاپ — در موبایل ناوبری با نوار پایین انجام می‌شود */}
          <Button
            variant="ghost"
            size="icon"
            className="hidden md:inline-flex"
            aria-label={isMenuOpen ? "بستن منو" : "باز کردن منو"}
            aria-expanded={isMenuOpen}
            aria-controls="site-sidebar"
            onClick={onMenuToggle}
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
    </header>
  );
}
