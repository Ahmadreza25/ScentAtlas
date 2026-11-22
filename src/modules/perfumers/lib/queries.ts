import { perfumers } from "../data/perfumers";
import type { Perfumer } from "../data/perfumers";
import { getPerfumeBySlug } from "@/modules/perfumes/lib/queries";
import type { Perfume } from "@/modules/perfumes/types";

export function getPerfumers(): Perfumer[] {
  return perfumers;
}

export function getPerfumerBySlug(slug: string): Perfumer | undefined {
  return perfumers.find((perfumer) => perfumer.slug === slug);
}

/** عطرهای کاتالوگ اطلس رایحه که این عطرساز در ساخت‌شان نقش داشته است */
export function getCatalogPerfumesByPerfumer(slug: string): Perfume[] {
  const perfumer = getPerfumerBySlug(slug);
  if (!perfumer) return [];
  return perfumer.catalogSlugs
    .map((catalogSlug) => getPerfumeBySlug(catalogSlug))
    .filter((perfume): perfume is Perfume => Boolean(perfume));
}
