import { Marquee } from "@/components/marquee";
import { PerfumerCard } from "./perfumer-card";
import { perfumers } from "../data/perfumers";

/** نوار «سازندگان مطرح» — چهار کارت در دید با حرکت پیوسته، آهسته و بی‌نهایت */
export function PerfumersSlider() {
  return (
    <Marquee
      ariaLabel="نوار سازندگان مطرح"
      itemClassName="w-3/4 pe-4 @lg:w-1/2 @4xl:w-1/3 @6xl:w-1/4"
      items={perfumers.map((perfumer) => ({
        key: perfumer.slug,
        node: <PerfumerCard perfumer={perfumer} />,
      }))}
    />
  );
}
