import { describe, expect, it } from "vitest";
import { getNotes } from "@/modules/notes/data/notes";

describe("notes data", () => {
  it("contains exactly 10 notes", () => {
    expect(getNotes()).toHaveLength(10);
  });

  it("every note has complete identity", () => {
    for (const note of getNotes()) {
      expect(note.name).toBeTruthy();
      expect(note.englishName).toBeTruthy();
      expect(note.slug).toBeTruthy();
      expect(note.sourceUrl).toContain("yaniperfume.com/notes/");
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
