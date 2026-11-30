import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import credits from "@/data/catalog/note-image-credits.json";
import { getNotes } from "@/modules/notes/lib/queries";
import { getAllPerfumes, getPerfumesByNote, normalizeNoteName } from "@/modules/perfumes/lib/queries";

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

  it("every note has a local WebP image", () => {
    for (const note of getNotes()) {
      expect(note.image, note.slug).toBe(`/notes/${note.slug}.webp`);
      expect(existsSync(join(process.cwd(), "public", note.image ?? "")), note.slug).toBe(true);
    }
  });

  it("every photo has a Wikimedia credit and graphics are marked as ours", () => {
    const creditMap = credits as Record<string, { source: string; license: string }>;
    for (const note of getNotes()) {
      const credit = creditMap[note.slug];
      expect(credit, note.slug).toBeDefined();
      if (credit.source) {
        expect(credit.license, note.slug).not.toBe("See source");
      } else {
        expect(credit.license, note.slug).toBe("Scent Atlas template");
      }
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

  it("every note used by any perfume resolves at least one result (spelling-independent) (#33)", () => {
    const usedNames = new Set(
      getAllPerfumes().flatMap((perfume) => [
        ...perfume.topNotes,
        ...perfume.heartNotes,
        ...perfume.baseNotes,
      ]),
    );

    for (const note of getNotes()) {
      // نت‌هایی که در هیچ عطری استفاده نشده‌اند (مثل «آلو بخارا») مجازند صفر بدهند؛
      // بقیه باید بدون توجه به املا نتیجه برگردانند.
      const usedByAnySpelling = [...usedNames].some(
        (used) => normalizeNoteName(used) === normalizeNoteName(note.name),
      );
      if (!usedByAnySpelling) continue;

      const perfumes = getPerfumesByNote(note.name);
      expect(perfumes.length, `نت «${note.name}» (${note.slug})`).toBeGreaterThan(0);
    }
  });

  it("matches notes regardless of ZWNJ and spelling (#33)", () => {
    // نیم‌فاصله/فاصله نباید در تطبیق تأثیر بگذارد
    expect(getPerfumesByNote("گریپ‌فروت").length).toBeGreaterThan(0);
    expect(getPerfumesByNote("گریپ فروت").length).toBeGreaterThan(0);
    expect(getPerfumesByNote("گریپ‌فروت")).toEqual(getPerfumesByNote("گریپ فروت"));
    // املاهای متفاوت رایج باید با نام مستعار یکی شوند
    expect(getPerfumesByNote("وتیور").length).toBeGreaterThan(0);
    expect(getPerfumesByNote("وت‌ایور")).toEqual(getPerfumesByNote("وتیور"));
  });

  it("normalizeNoteName unifies Persian characters", () => {
    expect(normalizeNoteName("گریپ‌فروت")).toBe(normalizeNoteName("گریپ فروت"));
    expect(normalizeNoteName("کيار")).toBe(normalizeNoteName("کیار"));
    expect(normalizeNoteName("آب و آینه")).toBe(normalizeNoteName("ابواینه"));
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
