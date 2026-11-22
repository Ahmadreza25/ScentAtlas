"use client";

import { SprayCan } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { concentrationLabels, genderLabels, toFaDigits } from "@/lib/format";
import { getFamilyById } from "@/modules/notes/data/families";
import type { PerfumeSubmissionInput } from "../lib/schema";

interface SubmissionPreviewProps {
  values: Partial<PerfumeSubmissionInput>;
  /** آدرس موقت عکس انتخاب‌شده (blob URL) */
  photoUrl?: string | null;
}

/**
 * پیش‌نمایش زنده معرفی عطر — همان زبان بصری کارت‌های عطر سایت،
 * تا کاربر قبل از ثبت ببیند معرفی‌اش چطور دیده می‌شود.
 */
export function SubmissionPreview({ values, photoUrl }: SubmissionPreviewProps) {
  const family = values.familyId ? getFamilyById(values.familyId) : undefined;
  const year = values.year && /^\d{4}$/.test(values.year) ? values.year : undefined;
  const name = values.name?.trim();
  const brand = values.brand?.trim();
  const description = values.description?.trim();
  const experience = values.experience?.trim();
  const authorName = values.authorName?.trim();

  return (
    <Card className="overflow-hidden">
      <div className="relative h-44">
        {photoUrl ? (
          <div
            role="img"
            aria-label="پیش‌نمایش عکس عطر"
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url("${photoUrl}")` }}
          />
        ) : (
          <div className="from-visual-from to-visual-to flex h-full items-center justify-center bg-linear-to-br">
            <SprayCan className="text-visual-icon size-12" aria-hidden />
          </div>
        )}
        <Badge variant="secondary" className="absolute start-3 top-3">
          پیش‌نمایش
        </Badge>
      </div>

      <CardContent className="space-y-3 p-5">
        <div>
          <h3 className="text-lg leading-7 font-bold">{name || "نام عطر"}</h3>
          <p className="text-muted-foreground text-xs">{brand || "برند عطر"}</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {family ? <Badge variant="secondary">{family.name}</Badge> : null}
          {values.gender ? <Badge variant="outline">{genderLabels[values.gender]}</Badge> : null}
          {values.concentration ? (
            <Badge variant="outline">{concentrationLabels[values.concentration]}</Badge>
          ) : null}
          {year ? <Badge variant="outline">{toFaDigits(year)}</Badge> : null}
        </div>

        <p className="text-muted-foreground line-clamp-4 text-sm leading-6">
          {description || "توضیحات کوتاه شما درباره این عطر اینجا نمایش داده می‌شود."}
        </p>

        <Separator />

        <div className="space-y-1">
          <p className="text-xs font-medium">تجربه شخصی</p>
          <p className="text-muted-foreground line-clamp-3 text-xs leading-5">
            {experience || "تجربه‌تان از بو، ماندگاری و حال‌وهوای این عطر را بنویسید."}
          </p>
        </div>

        <p className="text-muted-foreground text-xs">به اشتراک‌گذاشته توسط {authorName || "یک عاشق عطر"}</p>
      </CardContent>
    </Card>
  );
}
