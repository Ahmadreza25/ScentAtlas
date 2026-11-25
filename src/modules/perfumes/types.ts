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
  /** عطرساز */
  perfumer?: string;
  /** مسیر عکس واقعی شیشه عطر در public/perfumes —
   *  اختیاری؛ در نبود آن بلوک گرادیانی جایگزین نمایش داده می‌شود.
   *  برای افزودن عکس: فایل را در public/perfumes/<slug>.jpg قرار دهید
   *  و این فیلد را به "/perfumes/<slug>.jpg" ست کنید. */
  image?: string;
  /** نمایش در بخش عطرهای شاخص صفحه اصلی */
  featured?: boolean;
  /** عنوان سئوی اختصاصی (پنل مدیریت) */
  seoTitle?: string;
  /** توضیحات متای اختصاصی (پنل مدیریت) */
  seoDescription?: string;
  /** حجم‌های موجود؛ مثلاً ۵۰ و ۱۰۰ میلی‌لیتر */
  volumes: string[];
  /** مناسبت‌های پیشنهادی استفاده */
  occasions: string[];
  /** تگ‌های محتوایی برای جست‌وجو */
  tags: string[];
}
