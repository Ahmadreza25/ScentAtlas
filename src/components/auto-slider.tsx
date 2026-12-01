"use client";

import * as React from "react";
import { type CarouselApi, Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { Pause, Play } from "lucide-react";
import { cn } from "cn";

const AUTOPLAY_DELAY_MS = 5000;

export interface AutoSliderItem {
  key: string;
  node: React.ReactNode;
}

interface AutoSliderProps {
  items: AutoSliderItem[];
  /** کلاس عرض هر آیتم (مثلاً basis-1/2 lg:basis-1/3) */
  itemBasis?: string;
  ariaLabel?: string;
}

/** اسلایدر چرخشی خودکار — با دکمهٔ توقف/ادامه و احترام به prefers-reduced-motion (WCAG 2.2.2) */
export function AutoSlider({
  items,
  itemBasis = "basis-4/5 sm:basis-1/2 lg:basis-1/3",
  ariaLabel = "اسلایدر",
}: AutoSliderProps) {
  const [api, setApi] = React.useState<CarouselApi>(undefined);
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  // قصد کاربر برای پخش؛ توقف خودکار embla (تعامل/هاور) این وضعیت را تغییر نمی‌دهد
  const [userPaused, setUserPaused] = React.useState(false);
  const isPlaying = !userPaused;

  // افزونهٔ پخش خودکار فقط یک بار ساخته می‌شود؛ کاربران reduced-motion اسلایدر ثابت می‌بینند
  const [autoplay] = React.useState(() =>
    Autoplay({
      delay: AUTOPLAY_DELAY_MS,
      // توقف با تعامل کاربر و هاور — پخش خودکار نباید بی‌احتراز ادامه یابد
      stopOnInteraction: true,
      stopOnMouseEnter: true,
      playOnInit:
        typeof window === "undefined" || !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
    }),
  );
  const plugins = React.useMemo(() => [autoplay], [autoplay]);

  React.useEffect(() => {
    if (!api) return;
    const onSelect = () => setSelectedIndex(api.selectedScrollSnap());
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  const togglePlay = React.useCallback(() => {
    if (userPaused) {
      autoplay.play();
      setUserPaused(false);
    } else {
      autoplay.stop();
      setUserPaused(true);
    }
  }, [autoplay, userPaused]);

  const scrollTo = React.useCallback(
    (index: number) => {
      api?.scrollTo(index);
    },
    [api],
  );

  return (
    <Carousel
      setApi={setApi}
      plugins={plugins}
      opts={{ align: "start", direction: "rtl", loop: true, containScroll: false }}
      className="w-full"
      aria-label={ariaLabel}
      aria-roledescription="carousel"
    >
      <CarouselContent className="-ms-4">
        {items.map((item) => (
          <CarouselItem key={item.key} className={cn("ps-4", itemBasis)}>
            {item.node}
          </CarouselItem>
        ))}
      </CarouselContent>

      {/* کنترل توقف/ادامه — محتوای متحرک خودکار باید قابل توقف باشد */}
      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          aria-pressed={userPaused}
          aria-label={isPlaying ? "توقف پخش خودکار" : "ادامه پخش خودکار"}
          className="border-border bg-card text-muted-foreground hover:text-foreground inline-flex size-9 items-center justify-center rounded-full border transition-colors focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-2"
        >
          {isPlaying ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
        </button>

        {/* نقطه‌های ناوبری — ناحیه لمسی ۲۴×۲۴ با اعلام اسلاید فعال */}
        <div className="flex items-center justify-center gap-1.5">
          {items.map((item, index) => (
            <button
              key={item.key}
              type="button"
              onClick={() => scrollTo(index)}
              aria-label={`رفتن به اسلاید ${index + 1}`}
              aria-current={index === selectedIndex}
              className="hover:bg-muted-foreground/30 group flex size-6 items-center justify-center rounded-full focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-2"
            >
              <span
                aria-hidden
                className={cn(
                  "rounded-full transition-all",
                  index === selectedIndex
                    ? "bg-primary h-2.5 w-6"
                    : "bg-border group-hover:bg-muted-foreground/50 size-2.5",
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </Carousel>
  );
}
