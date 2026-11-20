import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { concentrationLabels, genderLabels, toFaDigits } from "@/lib/format";
import { FamilyVisual } from "@/modules/notes/components/family-visual";
import type { Perfume } from "../types";

/** کارت خلاصه عطر — در صفحه اصلی، لیست عطرها و عطرهای مشابه استفاده می‌شود */
export function PerfumeCard({ perfume }: { perfume: Perfume }) {
  return (
    <Link
      href={`/perfumes/${perfume.slug}`}
      className="group focus-visible:ring-ring block h-full rounded-2xl outline-none focus-visible:ring-2"
    >
      <Card className="h-full overflow-hidden transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
        <FamilyVisual familyId={perfume.familyId} englishName={perfume.englishName} className="h-40" />
        <CardContent className="space-y-3 p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="leading-7 font-bold">{perfume.name}</h3>
              <p dir="ltr" className="text-muted-foreground text-xs">
                {perfume.englishName}
              </p>
            </div>
            <Badge variant="secondary">{genderLabels[perfume.gender]}</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            {perfume.brand} · {concentrationLabels[perfume.concentration]} · {toFaDigits(perfume.year)}
          </p>
          <div className="flex flex-wrap gap-1.5">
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
