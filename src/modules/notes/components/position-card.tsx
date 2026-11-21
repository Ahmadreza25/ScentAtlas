import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export type NotePositionKey = "top" | "heart" | "base";

export interface NotePositionData {
  position: NotePositionKey;
  title: string;
  subtitle: string;
  notes: string[];
  icon: LucideIcon;
  tileClassName: string;
}

/** گرادیان کاشی هر لایه از هرم رایحه — از روشن (سره) تا عمیق (پایه) */
export const notePositionTiles: Record<NotePositionKey, string> = {
  top: "bg-linear-to-br from-peach-light to-brand-from text-cocoa",
  heart: "bg-linear-to-br from-brand-from to-brand-to text-white",
  base: "bg-linear-to-br from-brand-to to-cocoa text-white",
};

/** کارت نمایش یک لایه از هرم رایحه (سره / قلب / پایه) */
export function PositionCard({ title, subtitle, notes, icon: Icon, tileClassName }: NotePositionData) {
  return (
    <Card>
      <CardHeader className="gap-3">
        <div className="flex items-center gap-3">
          <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${tileClassName}`}>
            <Icon className="size-5" aria-hidden />
          </span>
          <div>
            <h3 className="font-bold">{title}</h3>
            <p className="text-muted-foreground text-xs">{subtitle}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-1.5">
          {notes.map((note) => (
            <Badge key={note} variant="outline" className="font-normal">
              {note}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
