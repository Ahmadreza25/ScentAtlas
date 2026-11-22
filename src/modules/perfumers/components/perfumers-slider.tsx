import { AutoSlider } from "@/components/auto-slider";
import { PerfumerCard } from "./perfumer-card";
import { perfumers } from "../data/perfumers";

/** اسلایدر «سازندگان مطرح» — چهار کارت در دید با چرخش خودکار و بی‌نهایت */
export function PerfumersSlider() {
  return (
    <AutoSlider
      ariaLabel="اسلایدر سازندگان مطرح"
      itemBasis="basis-3/4 sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
      items={perfumers.map((perfumer) => ({
        key: perfumer.slug,
        node: <PerfumerCard perfumer={perfumer} />,
      }))}
    />
  );
}
