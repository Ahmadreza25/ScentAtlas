import { describe, expect, it } from "vitest";
import { getNotes } from "@/modules/notes/lib/queries";
import { getPerfumesByNote } from "@/modules/perfumes/lib/queries";

describe("notes data", () => {
  it("contains exactly 10 notes", () => {
    expect(getNotes()).toHaveLength(10);
  });

  it("every note has complete identity", () => {
    for (const note of getNotes()) {
      expect(note.name).toBeTruthy();
      expect(note.englishName).toBeTruthy();
      expect(note.slug).toBeTruthy();
      // اطلاعات کامل داخل سایت خودمان است
    }
  });

  it("notes with images point to public/notes paths", () => {
    const withImage = getNotes().filter((note) => note.image);
    expect(withImage.length).toBeGreaterThan(0);
    for (const note of withImage) {
      expect(note.image?.startsWith("/notes/")).toBe(true);
    }
  });

  it("slugs are unique", () => {
    const slugs = getNotes().map((note) => note.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe("note detail helpers", () => {
  it("getPerfumesByNote finds perfumes containing a note", () => {
    const perfumes = getPerfumesByNote("وانیل");
    expect(perfumes.length).toBeGreaterThan(0);
    expect(perfumes.some((perfume) => perfume.slug === "tom-ford-oud-wood")).toBe(true);
  });

  it("note pages have complete data", () => {
    for (const note of getNotes()) {
      expect(note.position).toMatch(/^(top|heart|base|multi)$/);
      expect(note.intensity).toBeGreaterThanOrEqual(1);
      expect(note.intensity).toBeLessThanOrEqual(10);
      expect(note.families.length).toBeGreaterThan(0);
    }
  });
});
