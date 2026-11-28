"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";

/**
 * بارگذاری تنبل صحنه سه‌بعدی — کد three فقط در مرورگر و فقط برای هیرو دانلود می‌شود
 * تا از باندل اولیه صفحه خارج بماند.
 */
const BottleScene = dynamic(() => import("./bottle-scene"), {
  ssr: false,
  loading: () => (
    <div className="bg-card/40 absolute inset-0 flex items-center justify-center" aria-hidden>
      <div className="from-brand-from to-brand-to size-24 animate-pulse rounded-full bg-linear-to-br opacity-40 blur-xl" />
    </div>
  ),
});

/** شیشه سه‌بعدی هیرو — با احترام به prefers-reduced-motion */
export function BottleHero() {
  const reducedMotion = useMemo(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  return (
    <div className="relative h-full w-full" role="img" aria-label="شیشه عطر سه‌بعدی تعاملی با غبار طلایی">
      <BottleScene reducedMotion={reducedMotion} />
    </div>
  );
}
