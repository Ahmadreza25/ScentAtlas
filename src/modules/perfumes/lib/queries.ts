import { fragranceFamilies } from "@/modules/notes/data/families";
import type { FragranceFamilyId } from "@/modules/notes/types";
import { perfumes } from "../data/perfumes";
import type { Perfume } from "../types";

export function getAllPerfumes(): Perfume[] {
  return perfumes;
}

export function getFeaturedPerfumes(limit = 6): Perfume[] {
  return perfumes.filter((perfume) => perfume.featured).slice(0, limit);
}

export function getPerfumeBySlug(slug: string): Perfume | undefined {
  return perfumes.find((perfume) => perfume.slug === slug);
}

export function getAllPerfumeSlugs(): string[] {
  return perfumes.map((perfume) => perfume.slug);
}

export function getPerfumesByFamily(familyId: FragranceFamilyId): Perfume[] {
  return perfumes.filter((perfume) => perfume.familyId === familyId);
}

/** عطرهای مشابه: اول هم‌خانواده‌ها، سپس بقیه برای تکمیل تعداد */
export function getRelatedPerfumes(slug: string, limit = 3): Perfume[] {
  const current = getPerfumeBySlug(slug);
  if (!current) return [];
  const sameFamily = perfumes.filter(
    (perfume) => perfume.slug !== slug && perfume.familyId === current.familyId,
  );
  const others = perfumes.filter((perfume) => perfume.slug !== slug && perfume.familyId !== current.familyId);
  return [...sameFamily, ...others].slice(0, limit);
}

/** آمار کلی سایت برای صفحه اصلی */
export function getSiteStats(): { perfumes: number; families: number; notes: number } {
  const uniqueNotes = new Set(
    perfumes.flatMap((perfume) => [...perfume.topNotes, ...perfume.heartNotes, ...perfume.baseNotes]),
  );
  return {
    perfumes: perfumes.length,
    families: fragranceFamilies.length,
    notes: uniqueNotes.size,
  };
}
