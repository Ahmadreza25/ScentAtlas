import { describe, expect, it } from "vitest";
import { getNotes } from "@/modules/notes/lib/queries";
import { getAllPerfumes, getPerfumesByNote } from "@/modules/perfumes/lib/queries";

describe("notes data", () => {
  it("contains the full note library", () => {
    expect(getNotes().length).toBeGreaterThanOrEqual(200);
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

  it("covers every note used in the perfume catalog", () => {
    const noteNames = new Set(getNotes().map((note) => note.name));
    for (const perfume of getAllPerfumes()) {
      for (const name of [...perfume.topNotes, ...perfume.heartNotes, ...perfume.baseNotes]) {
        expect(noteNames.has(name), `نت «${name}» در ${perfume.slug}`).toBe(true);
      }
    }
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
