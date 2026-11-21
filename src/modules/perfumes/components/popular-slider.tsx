import { AutoSlider } from "@/components/auto-slider";
import { PerfumeCard } from "./perfume-card";
import type { Perfume } from "../types";

/** اسلایدر «محبوب‌ترین‌ها» — نمایش کارت عطرها با چرخش راست‌به‌چپ */
export function PopularSlider({ perfumes }: { perfumes: Perfume[] }) {
  return (
    <AutoSlider
      ariaLabel="اسلایدر محبوب‌ترین‌ها"
      itemBasis="basis-4/5 sm:basis-1/2 lg:basis-1/3"
      items={perfumes.map((perfume) => ({
        key: perfume.slug,
        node: <PerfumeCard perfume={perfume} />,
      }))}
    />
  );
}
