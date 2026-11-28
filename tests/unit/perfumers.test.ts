import { describe, expect, it } from "vitest";
import {
  getCatalogPerfumesByPerfumer,
  getPerfumerBySlug,
  getPerfumers,
} from "@/modules/perfumers/lib/queries";

describe("perfumers data", () => {
  it("contains exactly 50 perfumers with unique slugs", () => {
    const perfumers = getPerfumers();
    expect(perfumers).toHaveLength(50);
    const slugs = perfumers.map((perfumer) => perfumer.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("wires an existing portrait file for every declared image", () => {
    const { existsSync } = require("node:fs");
    const { join } = require("node:path");
    for (const perfumer of getPerfumers()) {
      if (perfumer.image) {
        expect(existsSync(join(process.cwd(), "public", perfumer.image))).toBe(true);
      }
    }
  });

  it("every perfumer has complete identity and biography", () => {
    for (const perfumer of getPerfumers()) {
      expect(perfumer.name).toBeTruthy();
      expect(perfumer.englishName).toBeTruthy();
      expect(perfumer.country).toBeTruthy();
      expect(perfumer.active).toBeTruthy();
      expect(perfumer.biography.length).toBeGreaterThan(100);
      expect(perfumer.signaturePerfumes.length).toBeGreaterThan(0);
    }
  });

  it("catalog slugs resolve to real catalog perfumes", () => {
    const catalogSlugs = getPerfumers().flatMap((perfumer) => perfumer.catalogSlugs);
    expect(catalogSlugs.length).toBeGreaterThan(0);
    expect(catalogSlugs).toContain("dior-sauvage");
    expect(catalogSlugs).toContain("giorgio-armani-acqua-di-gio");
  });

  it("finds a perfumer by slug", () => {
    const perfumer = getPerfumerBySlug("ernest-beaux");
    expect(perfumer?.name).toBe("ارنست بو");
    expect(perfumer?.image).toBe("/perfumers/ernest-beaux.jpg");
  });

  it("returns catalog perfumes for a perfumer", () => {
    const perfumes = getCatalogPerfumesByPerfumer("francois-demachy");
    expect(perfumes.some((perfume) => perfume.slug === "dior-sauvage")).toBe(true);
  });
});
