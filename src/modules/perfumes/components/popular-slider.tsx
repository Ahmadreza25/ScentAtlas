"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Autoplay from "embla-carousel-autoplay";
import { type CarouselApi, Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { cn } from "cn";
import { PerfumeCard } from "./perfume-card";
import type { Perfume } from "../types";

const AUTOPLAY_DELAY_MS = 5000;

/** اسلایدر چرخشی «محبوب‌ترین‌ها» — هر ۵ ثانیه به عطر بعدی می‌رود و بی‌نهایت می‌چرخد */
export function PopularSlider({ perfumes }: { perfumes: Perfume[] }) {
  const [api, setApi] = useState<CarouselApi>(undefined);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const plugins = useMemo(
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

  // ردیابی اسلاید انتخاب‌شده برای نقطه‌های ناوبری
  useEffect(() => {
    if (!api) return;
    const onSelect = () => setSelectedIndex(api.selectedScrollSnap());
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  const scrollTo = useCallback(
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
    >
      <CarouselContent className="-ms-4">
        {perfumes.map((perfume) => (
          <CarouselItem key={perfume.slug} className="basis-4/5 ps-4 sm:basis-1/2 lg:basis-1/3">
            <PerfumeCard perfume={perfume} />
          </CarouselItem>
        ))}
      </CarouselContent>

      {/* نقطه‌های ناوبری */}
      <div className="mt-6 flex items-center justify-center gap-2">
        {perfumes.map((perfume, index) => (
          <button
            key={perfume.slug}
            type="button"
            onClick={() => scrollTo(index)}
            aria-label={`رفتن به اسلاید ${index + 1}: ${perfume.name}`}
            className={cn(
              "size-2.5 rounded-full transition-all",
              index === selectedIndex ? "bg-primary w-6" : "bg-border hover:bg-muted-foreground/50",
            )}
          />
        ))}
      </div>
    </Carousel>
  );
}
