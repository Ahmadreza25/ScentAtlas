"use client";

import { Heart, Bookmark, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import { usePerfumeActions } from "../hooks/use-perfume-actions";
import type { Perfume } from "../types";

interface PerfumeHeaderActionsProps {
  perfume: Perfume;
}

/** دکمه‌های لایک و ذخیره برای هدر صفحه جزئیات عطر */
export function PerfumeHeaderActions({ perfume }: PerfumeHeaderActionsProps) {
  const { liked, saved, likeCount, saveCount, loading, toggleLike, toggleSave } = usePerfumeActions(perfume.slug);

  return (
    <div className="flex items-center gap-3">
      <Button
        variant={liked ? "default" : "outline"}
        size="lg"
        className={cn(
          "gap-2 h-11 px-4 transition-colors",
          liked ? "bg-red-500/10 text-red-500 border-red-500/30" : "text-muted-foreground hover:text-red-500"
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
        <span className="font-medium">{liked ? "لایک شده" : "لایک"}</span>
        <Badge variant={liked ? "default" : "secondary"} className="text-xs">
          {likeCount}
        </Badge>
      </Button>

      <Button
        variant={saved ? "default" : "outline"}
        size="lg"
        className={cn(
          "gap-2 h-11 px-4 transition-colors",
          saved ? "bg-gold/10 text-gold border-gold/30" : "text-muted-foreground hover:text-gold"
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
        <span className="font-medium">{saved ? "ذخیره شده" : "ذخیره"}</span>
        <Badge variant={saved ? "default" : "secondary"} className="text-xs">
          {saveCount}
        </Badge>
      </Button>
    </div>
  );
}