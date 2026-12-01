import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { concentrationLabels, genderLabels, toFaDigits } from "@/lib/format";
import { PerfumeVisual } from "./perfume-visual";
import type { Perfume } from "../types";

/** کارت خلاصه عطر — پهنای ثابت ۳۲۰ پیکسل؛ در صفحه اصلی، لیست عطرها و عطرهای مشابه استفاده می‌شود */
export function PerfumeCard({ perfume }: { perfume: Perfume }) {
  // نام کاتالوگ برند را هم داخل خودش دارد (مثل «تامفورد عود وود»)؛
  // برند یک بار به‌صورت سربرگ کوچک نمایش داده می‌شود تا تکرار نشود.
  const nameWithoutBrand = perfume.name.startsWith(perfume.brand)
    ? perfume.name.slice(perfume.brand.length).trim()
    : perfume.name;

  return (
    <Link
      href={`/perfumes/${perfume.slug}`}
      className="group focus-visible:ring-ring mx-auto block h-full w-full max-w-[320px] rounded-2xl outline-none focus-visible:ring-2"
    >
      <Card className="h-full overflow-hidden transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
        <PerfumeVisual
          perfume={perfume}
          className="h-40"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        <CardContent className="space-y-3 px-5 py-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-primary text-xs font-medium">{perfume.brand}</p>
              <h3 className="leading-7 font-bold">{nameWithoutBrand || perfume.name}</h3>
              <p dir="ltr" className="text-muted-foreground truncate text-xs">
                {perfume.englishName}
              </p>
            </div>
            <Badge variant="secondary">{genderLabels[perfume.gender]}</Badge>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="outline" className="text-muted-foreground font-normal">
              {concentrationLabels[perfume.concentration]}
            </Badge>
            <Badge variant="outline" className="text-muted-foreground font-normal tabular-nums">
              {toFaDigits(perfume.year)}
            </Badge>
            {perfume.topNotes.slice(0, 3).map((note) => (
              <Badge key={note} variant="outline" className="text-muted-foreground font-normal">
                {note}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
