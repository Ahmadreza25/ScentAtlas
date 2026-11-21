import type { Concentration, PerfumeGender, Season } from "@/types/common";

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"] as const;

/** تبدیل ارقام لاتین به فارسی */
export function toFaDigits(input: number | string): string {
  return String(input).replace(/\d/g, (digit) => FA_DIGITS[Number(digit)]);
}

export const genderLabels: Record<PerfumeGender, string> = {
  men: "مردانه",
  women: "زنانه",
  unisex: "یونیسکس",
};

export const concentrationLabels: Record<Concentration, string> = {
  extrait: "اکستریت د پرفیوم",
  parfum: "پرفیوم",
  edp: "ادو پرفیوم",
  edt: "ادو توالت",
  edc: "ادو کولون",
};

export const seasonLabels: Record<Season, string> = {
  spring: "بهار",
  summer: "تابستان",
  fall: "پاییز",
  winter: "زمستان",
};
