import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { seasonLabels, toFaDigits } from "@/lib/format";
import { FamilyIconTile } from "./family-visual";
import type { FragranceFamily } from "../types";

/** کارت معرفی یک خانواده رایحه */
export function FamilyCard({ family }: { family: FragranceFamily }) {
  return (
    <Card id={`family-${family.id}`} className="border-category-border bg-category-card scroll-mt-24">
      <CardHeader className="flex items-center gap-3">
        <FamilyIconTile familyId={family.id} />
        <div>
          <h3 className="font-bold">{family.name}</h3>
          <p dir="ltr" className="text-muted-foreground text-xs">
            {family.englishName}
          </p>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-muted-foreground text-sm leading-6">{family.description}</p>
        <div className="flex flex-wrap gap-1.5">
          {family.commonNotes.map((note) => (
            <Badge key={note} variant="outline" className="font-normal">
              {note}
            </Badge>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <div className="flex flex-wrap gap-1">
            {family.bestSeasons.map((season) => (
              <Badge key={season} variant="secondary">
                {seasonLabels[season]}
              </Badge>
            ))}
          </div>
          <div
            className="flex items-center gap-1"
            title={`شدت رایحه: ${toFaDigits(family.intensity)} از ۵`}
            aria-label={`شدت رایحه: ${toFaDigits(family.intensity)} از ۵`}
          >
            {Array.from({ length: 5 }, (_, index) => (
              <span
                key={index}
                className={`size-2 rounded-full ${index < family.intensity ? "bg-gold" : "bg-border"}`}
              />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
