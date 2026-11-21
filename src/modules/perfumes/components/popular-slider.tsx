import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { PerfumeCard } from "./perfume-card";
import type { Perfume } from "../types";

/** اسلایدر «محبوب‌ترین‌ها» — نمایش کارت عطرها با چرخش راست‌به‌چپ */
export function PopularSlider({ perfumes }: { perfumes: Perfume[] }) {
  return (
    <Carousel opts={{ align: "start", direction: "rtl", containScroll: "trimSnaps" }} className="w-full">
      <CarouselContent className="-ms-4">
        {perfumes.map((perfume) => (
          <CarouselItem key={perfume.slug} className="basis-4/5 ps-4 sm:basis-1/2 lg:basis-1/3">
            <PerfumeCard perfume={perfume} />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="-start-3" />
      <CarouselNext className="-end-3" />
    </Carousel>
  );
}
