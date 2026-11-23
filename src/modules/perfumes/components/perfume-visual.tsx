import Image from "next/image";
import { cn } from "cn";
import { FamilyVisual } from "@/modules/notes/components/family-visual";
import type { Perfume } from "../types";

interface PerfumeVisualProps {
  perfume: Perfume;
  className?: string;
}

/**
 * بلوک تصویری محصول: اگر عکس واقعی در داده‌ها موجود باشد روی پس‌زمینه سفید
 * با next/image و object-contain نمایش داده می‌شود (استایل استاندارد فروشگاهی)؛
 * در غیر این صورت بلوک گرادیانی جایگزین رندر می‌شود.
 */
export function PerfumeVisual({ perfume, className }: PerfumeVisualProps) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden",
        perfume.image ? "bg-white" : "from-visual-from to-visual-to bg-linear-to-br",
        className,
      )}
    >
      {perfume.image ? (
        <Image
          src={perfume.image}
          alt={`شیشه عطر ${perfume.name}`}
          fill
          sizes="(max-width: 768px) 100vw, 600px"
          className="object-contain p-4"
        />
      ) : (
        <FamilyVisual familyId={perfume.familyId} className="absolute inset-0" />
      )}
    </div>
  );
}
