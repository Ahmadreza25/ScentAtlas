"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { apiRequest } from "@/lib/api-client";
import type { MeResponse, SessionUser } from "@/types/auth";

/**
 * منوی کاربر در هدر.
 * وضعیت نشست از `/api/auth/me` خوانده می‌شود تا صفحات سایت همچنان استاتیک بمانند.
 */
export function UserMenu() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<SessionUser | null | undefined>(undefined);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest<MeResponse>("/api/auth/me")
      .then((response) => {
        if (active) {
          setUser(response.user);
          setIsAdmin(response.isAdmin);
        }
      })
      .catch(() => {
        if (active) setUser(null);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  const logout = useCallback(async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      router.refresh();
    }
  }, [router]);

  if (user === undefined) {
    return (
      <Button variant="ghost" size="icon" aria-label="در حال بررسی وضعیت ورود" disabled>
        <UserRound className="size-5" />
      </Button>
    );
  }

  if (!user) {
    return (
      <Button variant="ghost" size="sm" asChild>
        <Link href="/login">
          <UserRound aria-hidden />
          <span className="hidden sm:inline">ورود</span>
        </Link>
      </Button>
    );
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" aria-label={`حساب کاربری ${user.name}`}>
          <UserRound aria-hidden />
          <span className="hidden max-w-24 truncate sm:inline">{user.name}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-60 space-y-3">
        <div className="space-y-1">
          <p className="truncate text-sm font-medium">{user.name}</p>
          <p dir="ltr" className="text-muted-foreground truncate text-start text-xs">
            {user.email}
          </p>
          {isAdmin ? (
            <Badge variant="secondary" className="mt-1">
              مدیر
            </Badge>
          ) : null}
        </div>

        {isAdmin ? (
          <Button variant="outline" size="sm" className="w-full justify-start" asChild>
            <Link href="/admin">
              <LayoutDashboard aria-hidden />
              پنل مدیریت
            </Link>
          </Button>
        ) : (
          <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
            <Link href="/account">
              <UserRound aria-hidden />
              حساب کاربری
            </Link>
          </Button>
        )}

        <Button variant="ghost" size="sm" className="w-full justify-start" onClick={logout}>
          <LogOut aria-hidden />
          خروج از حساب
        </Button>
      </PopoverContent>
    </Popover>
  );
}
