import {
  Apple,
  Armchair,
  Candy,
  Citrus,
  Cloud,
  Feather,
  Flame,
  Flower2,
  Gem,
  Leaf,
  LeafyGreen,
  Sparkles,
  Sprout,
  TreeDeciduous,
  TreePine,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";
import type { FragranceFamilyId } from "../types";

/** آیکون اختصاصی هر خانواده رایحه */
export const familyVisuals: Record<FragranceFamilyId, { icon: LucideIcon }> = {
  citrus: { icon: Citrus },
  floral: { icon: Flower2 },
  aquatic: { icon: Waves },
  woody: { icon: TreePine },
  oriental: { icon: Gem },
  gourmand: { icon: Candy },
  spicy: { icon: Flame },
  fougere: { icon: Leaf },
  chypre: { icon: TreeDeciduous },
  leather: { icon: Armchair },
  green: { icon: Sprout },
  fruity: { icon: Apple },
  aldehyde: { icon: Sparkles },
  powdery: { icon: Feather },
  musk: { icon: Cloud },
  aromatic: { icon: LeafyGreen },
};

/** کاشی آیکون کوچک خانواده رایحه با گرادیان برند */
export function FamilyIconTile({ familyId, className }: { familyId: FragranceFamilyId; className?: string }) {
  const { icon: Icon } = familyVisuals[familyId];
  return (
    <span
      className={cn(
        "from-brand-from to-brand-to inline-flex shrink-0 items-center justify-center rounded-xl bg-linear-to-br text-white",
        className ?? "size-10",
      )}
    >
      <Icon className="size-5" aria-hidden />
    </span>
  );
}

/**
 * بلوک تصویری جایگزین عکس — کرم/بژ گرم در تم لایت و زغالی/سرمه‌ای در تم دارک
 * (تا زمان اتصال منابع تصویر واقعی)
 */
export function FamilyVisual({
  familyId,
  englishName,
  className,
}: {
  familyId: FragranceFamilyId;
  englishName?: string;
  className?: string;
}) {
  const { icon: Icon } = familyVisuals[familyId];
  return (
    <div
      className={`from-visual-from to-visual-to relative flex items-center justify-center overflow-hidden bg-linear-to-br ${
        className ?? ""
      }`}
    >
      <Icon className="text-visual-icon/70 size-16" strokeWidth={1.25} aria-hidden />
      {englishName ? (
        <span
          dir="ltr"
          className="text-on-visual/70 absolute end-4 bottom-3 text-sm font-semibold tracking-wide"
        >
          {englishName}
        </span>
      ) : null}
    </div>
  );
}
