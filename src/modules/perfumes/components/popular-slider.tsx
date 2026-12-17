import { AutoSlider } from "@/components/auto-slider";
import { PerfumeCardActions } from "./perfume-card-actions";
import type { Perfume } from "../types";

/** اسلایدر «محبوب‌ترین‌ها» — کارت‌های عطر با پهنای ثابت ۳۲۰ پیکسل و چرخش راست‌به‌چپ */
export function PopularSlider({ perfumes }: { perfumes: Perfume[] }) {
  return (
    <AutoSlider
      ariaLabel="اسلایدر محبوب‌ترین‌ها"
      itemBasis="basis-[336px]"
      items={perfumes.map((perfume) => ({
        key: perfume.slug,
        node: <PerfumeCardActions perfume={perfume} />,
      }))}
    />
  );
}
