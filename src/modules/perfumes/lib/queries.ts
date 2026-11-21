import { fragranceFamilies } from "@/modules/notes/data/families";
import { notes } from "@/modules/notes/data/notes";
import type { Note } from "@/modules/notes/data/notes";
import type { FragranceFamilyId } from "@/modules/notes/types";
import { perfumes } from "../data/perfumes";
import type { Perfume } from "../types";

export function getAllPerfumes(): Perfume[] {
  return perfumes;
}

export function getNoteBySlug(slug: string): Note | undefined {
  return notes.find((note) => note.slug === slug);
}

/** عطرهایی که این نت در هرم رایحه آن‌ها (آغازین، میانی یا پایه) وجود دارد */
export function getPerfumesByNote(noteName: string): Perfume[] {
  return perfumes.filter((perfume) =>
    [...perfume.topNotes, ...perfume.heartNotes, ...perfume.baseNotes].some((note) =>
      note.includes(noteName),
    ),
  );
}

export function getFeaturedPerfumes(limit = 6): Perfume[] {
  return perfumes.filter((perfume) => perfume.featured).slice(0, limit);
}

export function getPerfumeBySlug(slug: string): Perfume | undefined {
  return perfumes.find((perfume) => perfume.slug === slug);
}

/** اسلاگ‌های ده عطر محبوب کاتالوگ — برای اسلایدر «محبوب‌ترین‌ها» */
const POPULAR_SLUGS = [
  "dior-sauvage",
  "tom-ford-oud-wood",
  "ysl-black-opium",
  "versace-eros",
  "lancome-la-vie-est-belle",
  "rabanne-one-million",
  "ysl-la-nuit-de-lhomme",
  "creed-aventus-10th-anniversary",
  "versace-crystal-noir",
  "giorgio-armani-acqua-di-gio",
];

export function getPopularPerfumes(): Perfume[] {
  return POPULAR_SLUGS.map((slug) => getPerfumeBySlug(slug)).filter((perfume): perfume is Perfume =>
    Boolean(perfume),
  );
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
