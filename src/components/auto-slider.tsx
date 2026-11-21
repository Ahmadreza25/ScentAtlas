"use client";

import * as React from "react";
import { type CarouselApi, Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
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

/** اسلایدر چرخشی خودکار — هر ۵ ثانیه یک اسلاید جلو می‌رود و بی‌نهایت می‌چرخد */
export function AutoSlider({
  items,
  itemBasis = "basis-4/5 sm:basis-1/2 lg:basis-1/3",
  ariaLabel = "اسلایدر",
}: AutoSliderProps) {
  const [api, setApi] = React.useState<CarouselApi>(undefined);
  const [selectedIndex, setSelectedIndex] = React.useState(0);

  const plugins = React.useMemo(
    () => [
      Autoplay({
        delay: AUTOPLAY_DELAY_MS,
        stopOnInteraction: false,
        stopOnMouseEnter: false,
        playOnInit: true,
      }),
    ],
    [],
  );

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
    >
      <CarouselContent className="-ms-4">
        {items.map((item) => (
          <CarouselItem key={item.key} className={cn("ps-4", itemBasis)}>
            {item.node}
          </CarouselItem>
        ))}
      </CarouselContent>

      {/* نقطه‌های ناوبری */}
      <div className="mt-6 flex items-center justify-center gap-2">
        {items.map((item, index) => (
          <button
            key={item.key}
            type="button"
            onClick={() => scrollTo(index)}
            aria-label={`رفتن به اسلاید ${index + 1}`}
            className={cn(
              "rounded-full transition-all",
              index === selectedIndex ? "bg-primary w-6" : "bg-border hover:bg-muted-foreground/50 size-2.5",
            )}
          />
        ))}
      </div>
    </Carousel>
  );
}
