import { describe, expect, it } from "vitest";
import {
  getAllPerfumes,
  getAllPerfumeSlugs,
  getFeaturedPerfumes,
  getPerfumeBySlug,
  getRelatedPerfumes,
  getSiteStats,
} from "@/modules/perfumes/lib/queries";

describe("perfume queries", () => {
  it("finds a perfume by slug", () => {
    const perfume = getPerfumeBySlug("dior-sauvage-edp");
    expect(perfume).toBeDefined();
    expect(perfume?.name).toBe("دیور ساواج");
  });

  it("returns undefined for unknown slug", () => {
    expect(getPerfumeBySlug("not-exist")).toBeUndefined();
  });

  it("every slug is unique and resolvable", () => {
    const slugs = getAllPerfumeSlugs();
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(getPerfumeBySlug(slug)).toBeDefined();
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
    const related = getRelatedPerfumes("chanel-bleu-de-chanel-edp", 3);
    expect(related).toHaveLength(3);
    expect(related[0]?.familyId).toBe("woody");
    expect(related.every((perfume) => perfume.slug !== "chanel-bleu-de-chanel-edp")).toBe(true);
  });

  it("site stats are consistent with data", () => {
    const stats = getSiteStats();
    expect(stats.perfumes).toBe(getAllPerfumes().length);
    expect(stats.families).toBe(8);
    expect(stats.notes).toBeGreaterThan(30);
  });
});
