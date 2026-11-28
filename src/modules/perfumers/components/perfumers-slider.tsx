import { Marquee } from "@/components/marquee";
import { PerfumerCard } from "./perfumer-card";
import { perfumers } from "../data/perfumers";

/** نوار «سازندگان مطرح» — عرض کارت‌ها با واحد cqi (نسبت به عرض خود نوار، هم‌اندازه اسلایدر نت‌ها) */
export function PerfumersSlider() {
  return (
    <Marquee
      ariaLabel="نوار سازندگان مطرح"
      itemClassName="w-[75cqi] ps-4 sm:w-[50cqi] lg:w-[33.3333cqi] xl:w-[25cqi]"
      items={perfumers.map((perfumer) => ({
        key: perfumer.slug,
        node: <PerfumerCard perfumer={perfumer} />,
      }))}
    />
  );
}
