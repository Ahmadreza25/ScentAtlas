"use client";

import * as React from "react";
import { cn } from "cn";

/** سرعت حرکت نوار (پیکسل بر ثانیه) */
const MARQUEE_SPEED_PX_PER_SEC = 60;

export interface MarqueeItem {
  key: string;
  node: React.ReactNode;
}

interface MarqueeProps {
  items: MarqueeItem[];
  /** کلاس عرض هر آیتم — نسبت به عرض خود نوار (container query) */
  itemClassName?: string;
  ariaLabel?: string;
}

/**
 * نوار متحرک پیوسته: آیتم‌ها بدون پرش و با سرعت ثابت به سمت راست حرکت می‌کنند
 * و بی‌نهایت تکرار می‌شوند. با hover یا فوکوس صفحه‌کلید متوقف می‌شود.
 */
export function Marquee({ items, itemClassName, ariaLabel = "نوار متحرک" }: MarqueeProps) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const copyRef = React.useRef<HTMLDivElement>(null);

  // مدت هر دور از عرض واقعی یک کپی محاسبه می‌شود تا سرعت در همه عرض‌ها یکسان باشد
  React.useEffect(() => {
    const track = trackRef.current;
    const copy = copyRef.current;
    if (!track || !copy) return;

    const updateDuration = () => {
      const seconds = copy.getBoundingClientRect().width / MARQUEE_SPEED_PX_PER_SEC;
      track.style.setProperty("--marquee-duration", `${seconds}s`);
    };

    updateDuration();
    const observer = new ResizeObserver(updateDuration);
    observer.observe(copy);
    return () => observer.disconnect();
  }, []);

  const renderCopy = (hidden: boolean) => (
    <div ref={hidden ? undefined : copyRef} className="flex shrink-0" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <div key={item.key} className={cn("shrink-0", itemClassName)}>
          {item.node}
        </div>
      ))}
    </div>
  );

  return (
    <div className="marquee @container w-full" role="region" aria-label={ariaLabel}>
      <div className="marquee-viewport w-full overflow-x-clip motion-reduce:overflow-x-auto">
        <div ref={trackRef} className="marquee-track flex w-max">
          {renderCopy(false)}
          {renderCopy(true)}
        </div>
      </div>
    </div>
  );
}
