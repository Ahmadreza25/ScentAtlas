import type { Season } from "@/types/common";

export type FragranceFamilyId =
  | "citrus"
  | "floral"
  | "aquatic"
  | "woody"
  | "oriental"
  | "gourmand"
  | "spicy"
  | "fougere"
  | "chypre"
  | "leather"
  | "green"
  | "fruity"
  | "aldehyde"
  | "powdery"
  | "musk"
  | "aromatic";

export interface FragranceFamily {
  id: FragranceFamilyId;
  /** نام فارسی خانواده */
  name: string;
  englishName: string;
  description: string;
  commonNotes: string[];
  bestSeasons: Season[];
  /** شدت رایحه از ۱ (ملایم) تا ۵ (قوی) */
  intensity: number;
}
