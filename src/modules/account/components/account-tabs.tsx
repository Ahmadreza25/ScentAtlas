"use client";

import type { ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AccountTab } from "../lib/tabs";

interface AccountTabsProps {
  activeTab: AccountTab;
  counts: {
    reviews: number;
    submissions: number;
    liked: number;
    saved: number;
  };
  profile: ReactNode;
  reviews: ReactNode;
  submissions: ReactNode;
  liked: ReactNode;
  saved: ReactNode;
}

/**
 * تب‌های داشبورد حساب کاربری که با پارامتر `tab` در نشانی هماهنگ‌اند.
 * جابه‌جایی تب، صفحه‌بندی قبلی را بازنشانی می‌کند تا رکوردهای صفحه‌بندی‌شده گم نشوند.
 */
export function AccountTabs({
  activeTab,
  counts,
  profile,
  reviews,
  submissions,
  liked,
  saved,
}: AccountTabsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleValueChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "profile") {
      params.delete("tab");
    } else {
      params.set("tab", value);
    }
    params.delete("page");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <Tabs value={activeTab} onValueChange={handleValueChange} className="w-full">
      <TabsList className="grid w-full grid-cols-5">
        <TabsTrigger value="profile">پروفایل</TabsTrigger>
        <TabsTrigger value="reviews">نظرها ({counts.reviews})</TabsTrigger>
        <TabsTrigger value="submissions">معرفی‌ها ({counts.submissions})</TabsTrigger>
        <TabsTrigger value="liked">لایک‌ها ({counts.liked})</TabsTrigger>
        <TabsTrigger value="saved">ذخیره‌ها ({counts.saved})</TabsTrigger>
      </TabsList>

      <TabsContent value="profile" className="mt-4">
        {profile}
      </TabsContent>
      <TabsContent value="reviews" className="mt-4">
        {reviews}
      </TabsContent>
      <TabsContent value="submissions" className="mt-4">
        {submissions}
      </TabsContent>
      <TabsContent value="liked" className="mt-4">
        {liked}
      </TabsContent>
      <TabsContent value="saved" className="mt-4">
        {saved}
      </TabsContent>
    </Tabs>
  );
}
