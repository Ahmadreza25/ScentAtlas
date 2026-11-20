import type { FragranceFamilyId } from "@/modules/notes/types";
import type { Concentration, PerfumeGender, Season } from "@/types/common";

export interface Perfume {
  slug: string;
  /** نام شناخته‌شده فارسی */
  name: string;
  englishName: string;
  brand: string;
  englishBrand: string;
  familyId: FragranceFamilyId;
  gender: PerfumeGender;
  concentration: Concentration;
  /** سال عرضه (میلادی) */
  year: number;
  description: string;
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  seasons: Season[];
  /** ماندگاری از ۱ تا ۱۰ */
  longevity: number;
  /** پراکندگی رایحه از ۱ تا ۱۰ */
  sillage: number;
  /** نمایش در بخش عطرهای شاخص صفحه اصلی */
  featured?: boolean;
}
