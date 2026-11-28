import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import perfumeImageCredits from "@/data/catalog/perfume-image-credits.json";
import {
  getAllPerfumes,
  getAllPerfumeSlugs,
  getFeaturedPerfumes,
  getPerfumeBySlug,
  getPopularPerfumes,
  getRelatedPerfumes,
  getSiteStats,
} from "@/modules/perfumes/lib/queries";

describe("perfume queries", () => {
  it("finds a perfume by slug", () => {
    const perfume = getPerfumeBySlug("tom-ford-oud-wood");
    expect(perfume).toBeDefined();
    expect(perfume?.name).toBe("تامفورد عود وود");
    expect(perfume?.englishName).toBe("Oud Wood");
  });

  it("extracted perfumer data is present", () => {
    expect(getPerfumeBySlug("dior-sauvage")?.perfumer).toBe("فرانسوا دماشی");
  });

  it("returns undefined for unknown slug", () => {
    expect(getPerfumeBySlug("not-exist")).toBeUndefined();
  });

  it("every slug is unique and resolvable", () => {
    const slugs = getAllPerfumeSlugs();
    expect(slugs.length).toBe(100);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(getPerfumeBySlug(slug)).toBeDefined();
    }
  });

  it("every perfume carries complete data (notes, seasons, description, optional image)", () => {
    for (const perfume of getAllPerfumes()) {
      expect(perfume.topNotes.length).toBeGreaterThan(0);
      expect(perfume.heartNotes.length).toBeGreaterThan(0);
      expect(perfume.baseNotes.length).toBeGreaterThan(0);
      expect(perfume.seasons.length).toBeGreaterThan(0);
      expect(perfume.description.length).toBeGreaterThan(40);
      // عکس اختیاری است؛ در نبود آن بلوک گرادیانی نمایش داده می‌شود
      if (perfume.image) expect(perfume.image.startsWith("/perfumes/")).toBe(true);
    }
  });

  it("every referenced perfume image exists, is WebP and no asset is orphaned", () => {
    const referenced = new Set<string>();
    for (const perfume of getAllPerfumes()) {
      if (!perfume.image) continue;
      referenced.add(perfume.image);
      expect(perfume.image, perfume.slug).toBe(`/perfumes/${perfume.slug}.webp`);
      expect(existsSync(join(process.cwd(), "public", perfume.image)), perfume.slug).toBe(true);
    }
    for (const file of readdirSync(join(process.cwd(), "public", "perfumes"))) {
      expect(referenced.has(`/perfumes/${file}`), file).toBe(true);
      expect(file.endsWith(".webp"), file).toBe(true);
    }
  });

  it("every perfume image credit points to a catalog perfume", () => {
    for (const [slug, credit] of Object.entries(perfumeImageCredits)) {
      const perfume = getPerfumeBySlug(slug);
      expect(perfume, slug).toBeDefined();
      expect(perfume?.image, slug).toBe(`/perfumes/${slug}.webp`);
      expect(credit.author, slug).toBeTruthy();
      expect(credit.license, slug).toBeTruthy();
      expect(credit.source, slug).toMatch(/^https:\/\//);
    }
  });

  it("featured perfumes have the featured flag", () => {
    const featured = getFeaturedPerfumes(6);
    expect(featured.length).toBeGreaterThan(0);
    expect(featured.length).toBeLessThanOrEqual(6);
    for (const perfume of featured) {
      expect(perfume.featured).toBe(true);
    }
  });

  it("related perfumes exclude the current perfume and lead with same family", () => {
    const related = getRelatedPerfumes("versace-crystal-noir", 3);
    expect(related).toHaveLength(3);
    expect(related[0]?.familyId).toBe("oriental");
    expect(related.every((perfume) => perfume.slug !== "versace-crystal-noir")).toBe(true);
  });

  it("site stats are consistent with data", () => {
    const stats = getSiteStats();
    expect(stats.perfumes).toBe(getAllPerfumes().length);
    expect(stats.families).toBe(16);
    expect(stats.notes).toBeGreaterThan(40);
  });
});

describe("popular perfumes", () => {
  it("popular list contains exactly 10 perfumes", () => {
    const popular = getPopularPerfumes();
    expect(popular).toHaveLength(10);
  });

  it("popular list includes the flagship perfumes", () => {
    const popular = getPopularPerfumes();
    expect(popular.some((perfume) => perfume.slug === "dior-sauvage")).toBe(true);
    expect(popular.some((perfume) => perfume.slug === "tom-ford-oud-wood")).toBe(true);
    expect(popular.every((perfume) => Boolean(perfume.image))).toBe(true);
  });
});
