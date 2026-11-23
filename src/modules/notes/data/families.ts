import familiesCatalog from "@/data/catalog/families.json";
import type { FragranceFamily, FragranceFamilyId } from "../types";

/** خانواده‌های اصلی رایحه — منبع مشترک سایت (همین داده در دیتابیس هم seed می‌شود) */
export const fragranceFamilies = familiesCatalog as unknown as FragranceFamily[];

export function getFamilyById(id: FragranceFamilyId) {
  return fragranceFamilies.find((family) => family.id === id);
}
