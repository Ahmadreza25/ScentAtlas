import { Candy, Citrus, Flame, Flower2, Gem, Leaf, TreePine, Waves, type LucideIcon } from "lucide-react";
import type { FragranceFamilyId } from "../types";

interface FamilyVisualInfo {
  gradient: string;
  icon: LucideIcon;
}

/** نگاشت هر خانواده رایحه به گرادیان و آیکون اختصاصی */
export const familyVisuals: Record<FragranceFamilyId, FamilyVisualInfo> = {
  citrus: { gradient: "from-yellow-300 to-amber-500", icon: Citrus },
  floral: { gradient: "from-rose-300 to-fuchsia-500", icon: Flower2 },
  aquatic: { gradient: "from-sky-300 to-blue-500", icon: Waves },
  woody: { gradient: "from-amber-300 to-amber-700", icon: TreePine },
  oriental: { gradient: "from-orange-400 to-rose-600", icon: Gem },
  gourmand: { gradient: "from-orange-300 to-rose-400", icon: Candy },
  spicy: { gradient: "from-red-400 to-orange-600", icon: Flame },
  fougere: { gradient: "from-emerald-300 to-teal-600", icon: Leaf },
};

/** کاشی آیکون کوچک خانواده رایحه */
export function FamilyIconTile({ familyId, className }: { familyId: FragranceFamilyId; className?: string }) {
  const { gradient, icon: Icon } = familyVisuals[familyId];
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-linear-to-br ${gradient} text-white ${
        className ?? "size-10"
      }`}
    >
      <Icon className="size-5" aria-hidden />
    </span>
  );
}

/** بلوک تصویری جایگزین عکس (تا زمان اتصال منابع تصویر واقعی) */
export function FamilyVisual({
  familyId,
  englishName,
  className,
}: {
  familyId: FragranceFamilyId;
  englishName?: string;
  className?: string;
}) {
  const { gradient, icon: Icon } = familyVisuals[familyId];
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-linear-to-br ${gradient} ${
        className ?? ""
      }`}
    >
      <Icon className="size-16 text-white/70" strokeWidth={1.25} aria-hidden />
      {englishName ? (
        <span dir="ltr" className="absolute end-4 bottom-3 text-sm font-semibold tracking-wide text-white/85">
          {englishName}
        </span>
      ) : null}
    </div>
  );
}
