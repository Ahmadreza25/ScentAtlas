"use client";

import Link from "next/link";
import { Bookmark, Heart, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "cn";
import { concentrationLabels, genderLabels, toFaDigits } from "@/lib/format";
import { PerfumeVisual } from "./perfume-visual";
import { usePerfumeActions } from "../hooks/use-perfume-actions";
import type { Perfume } from "../types";

/**
 * کارت عطر با دکمه‌های لایک و ذخیره.
 * لینک فقط تصویر و متن را می‌پوشاند و دکمه‌ها بیرون از لینک قرار می‌گیرند
 * تا عناصر تعاملی داخل هم قرار نگیرند (اعتبار HTML و دسترس‌پذیری).
 */
export function PerfumeCardActions({ perfume }: { perfume: Perfume }) {
  const { liked, saved, likeCount, saveCount, loading, toggleLike, toggleSave } = usePerfumeActions(
    perfume.slug,
  );

  // نام کاتالوگ برند را هم داخل خودش دارد (مثل «تام‌فورد عود وود»)؛
  // برند یک بار به‌صورت سربرگ کوچک نمایش داده می‌شود تا تکرار نشود.
  const nameWithoutBrand = perfume.name.startsWith(perfume.brand)
    ? perfume.name.slice(perfume.brand.length).trim()
    : perfume.name;

  return (
    <TooltipProvider delayDuration={100}>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="h-full w-full">
            <Card
              data-perfume-card={perfume.slug}
              className="group mx-auto flex h-full w-full max-w-[320px] flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <Link
                href={`/perfumes/${perfume.slug}`}
                className="focus-visible:ring-ring flex flex-1 flex-col outline-none focus-visible:ring-2"
              >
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
              </Link>

              {/* دکمه‌های لایک و ذخیره — بیرون از لینک تا کلیک روی کارت را نشکنند */}
              <div className="border-border/60 mt-auto flex items-center justify-between border-t px-4 py-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "text-muted-foreground h-8 gap-1.5 px-2 transition-colors",
                    liked && "text-red-500 hover:text-red-500",
                  )}
                  onClick={toggleLike}
                  disabled={loading}
                  aria-label={liked ? "لغو لایک" : "لایک"}
                  aria-pressed={liked}
                >
                  {loading ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                  ) : (
                    <Heart className={cn("size-4", liked && "fill-current")} aria-hidden />
                  )}
                  <span className="text-xs tabular-nums">{toFaDigits(likeCount)}</span>
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "text-muted-foreground h-8 gap-1.5 px-2 transition-colors",
                    saved && "text-amber-500 hover:text-amber-500",
                  )}
                  onClick={toggleSave}
                  disabled={loading}
                  aria-label={saved ? "لغو ذخیره" : "ذخیره"}
                  aria-pressed={saved}
                >
                  {loading ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                  ) : (
                    <Bookmark className={cn("size-4", saved && "fill-current")} aria-hidden />
                  )}
                  <span className="text-xs tabular-nums">{toFaDigits(saveCount)}</span>
                </Button>
              </div>
            </Card>
          </div>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          sideOffset={12}
          showArrow={false}
          className="border-border/60 bg-card text-card-foreground pointer-events-none block h-[400px] w-[400px] max-w-none overflow-hidden rounded-xl border p-0 shadow-xl"
        >
          <div dir="rtl" className="flex h-full w-full flex-col">
            <PerfumeVisual perfume={perfume} className="h-48 w-full shrink-0" sizes="400px" />
            <div className="flex min-h-0 flex-1 flex-col gap-1.5 p-4">
              <p className="text-primary text-xs font-medium">{perfume.brand}</p>
              <p className="leading-7 font-bold">{nameWithoutBrand || perfume.name}</p>
              <p dir="ltr" className="text-muted-foreground truncate text-xs">
                {perfume.englishName}
              </p>
              <div className="mt-auto flex flex-wrap gap-1.5">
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
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
