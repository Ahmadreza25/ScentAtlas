"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Settings, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { apiRequest } from "@/lib/api-client";
import type { MeResponse, SessionUser } from "@/types/auth";
import { USER_UPDATED_EVENT } from "../lib/events";

/**
 * منوی کاربر در هدر.
 * وضعیت نشست از `/api/auth/me` خوانده می‌شود تا صفحات سایت همچنان استاتیک بمانند.
 */
export function UserMenu() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<SessionUser | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    const loadUser = () => {
      apiRequest<MeResponse>("/api/auth/me")
        .then((response) => {
          if (active) setUser(response.user);
        })
        .catch(() => {
          if (active) setUser(null);
        });
    };

    loadUser();
    window.addEventListener(USER_UPDATED_EVENT, loadUser);
    return () => {
      active = false;
      window.removeEventListener(USER_UPDATED_EVENT, loadUser);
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
          {user.role === "admin" ? (
            <Badge variant="secondary" className="mt-1">
              مدیر
            </Badge>
          ) : null}
        </div>

        {user.role === "admin" ? (
          <Button variant="outline" size="sm" className="w-full justify-start" asChild>
            <Link href="/admin">
              <LayoutDashboard aria-hidden />
              پنل مدیریت
            </Link>
          </Button>
        ) : null}

        <Button variant="outline" size="sm" className="w-full justify-start" asChild>
          <Link href="/account">
            <Settings aria-hidden />
            حساب کاربری
          </Link>
        </Button>

        <Button variant="ghost" size="sm" className="w-full justify-start" onClick={logout}>
          <LogOut aria-hidden />
          خروج از حساب
        </Button>
      </PopoverContent>
    </Popover>
  );
}
