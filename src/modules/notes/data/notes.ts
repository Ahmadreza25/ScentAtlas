import type { FragranceFamilyId } from "../types";

/** جای رایج نت در هرم عطر */
export type NotePosition = "top" | "heart" | "base" | "multi";

export const notePositionLabels: Record<NotePosition, string> = {
  top: "نت آغازین",
  heart: "نت میانی (قلب)",
  base: "نت پایه",
  multi: "آغازین تا پایه",
};

export interface Note {
  /** اسلاگ انگلیسی نت */
  slug: string;
  /** نام فارسی */
  name: string;
  englishName: string;
  /** توضیحات کامل نت */
  description: string;
  /** جای رایج نت در هرم عطر */
  position: NotePosition;
  /** شدت رایحه از ۱ تا ۱۰ */
  intensity: number;
  /** خانواده‌های رایحه‌ای که این نت در آن‌ها پرکاربرد است */
  families: FragranceFamilyId[];
  /** مسیر عکس در public/notes — اختیاری؛ در نبود آن حرف اول نام نمایش داده می‌شود */
  image?: string;
}
