import { AutoSlider } from "@/components/auto-slider";
import { PerfumeCardActions } from "./perfume-card-actions";
import type { Perfume } from "../types";

/** اسلایدر «جدیدترین‌ها» — کارت‌های عطر با پهنای ثابت ۳۲۰ پیکسل و چرخش راست‌به‌چپ */
export function NewestSlider({ perfumes }: { perfumes: Perfume[] }) {
  return (
    <AutoSlider
      ariaLabel="اسلایدر جدیدترین‌ها"
      itemBasis="basis-[336px]"
      items={perfumes.map((perfume) => ({
        key: perfume.slug,
        node: <PerfumeCardActions perfume={perfume} />,
      }))}
    />
  );
}
