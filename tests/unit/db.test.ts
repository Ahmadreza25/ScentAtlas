import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { DatabaseSync } from "node:sqlite";
import { openDatabase } from "@backend/db";
import { migrate } from "@backend/db/migrations";
import { seedIfNeeded } from "@backend/db/seed";
import familiesCatalog from "@/data/catalog/families.json";
import notesCatalog from "@/data/catalog/notes.json";
import perfumesCatalog from "@/data/catalog/perfumes.json";

let db: DatabaseSync;

/** شمارش ساده برای بررسی محتوای جداول */
function count(sql: string): number {
  return Number((db.prepare(sql).get() as { c: number }).c);
}

beforeAll(() => {
  db = openDatabase(":memory:");
});

afterAll(() => {
  db.close();
});

describe("catalog database schema", () => {
  it("creates every table the app relies on", () => {
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
      .all()
      .map((row) => String(row.name));

    for (const table of [
      "articles",
      "banners",
      "brands",
      "families",
      "media_assets",
      "feedback_messages",
      "meta",
      "newsletter_subscribers",
      "note_families",
      "notes",
      "perfume_likes",
      "perfume_notes",
      "perfume_saves",
      "perfume_seasons",
      "perfume_submissions",
      "perfumes",
      "reviews",
      "schema_migrations",
      "sessions",
      "site_pages",
      "users",
    ]) {
      expect(tables).toContain(table);
    }
  });

  it("applies migrations once and records their versions", () => {
    const versions = db
      .prepare("SELECT version FROM schema_migrations ORDER BY version")
      .all()
      .map((row) => Number(row.version));
    expect(versions).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);

    // اجرای دوباره مهاجرت‌ها نباید خطا بدهد یا نسخه تکراری بسازد
    migrate(db);
    expect(count("SELECT COUNT(*) AS c FROM schema_migrations")).toBe(versions.length);
  });

  it("keeps foreign keys valid", () => {
    expect(db.prepare("PRAGMA foreign_key_check").all()).toHaveLength(0);
  });
});

describe("catalog seed", () => {
  it("imports the whole JSON catalog", () => {
    expect(count("SELECT COUNT(*) AS c FROM perfumes")).toBe(perfumesCatalog.length);
    expect(count("SELECT COUNT(*) AS c FROM families")).toBe(familiesCatalog.length);
    expect(count("SELECT COUNT(*) AS c FROM notes WHERE slug IS NOT NULL")).toBe(notesCatalog.length);
    expect(count("SELECT COUNT(*) AS c FROM brands")).toBeGreaterThan(0);
  });

  it("stores the image path for every editorial note", () => {
    const rows = db.prepare("SELECT slug, image_url FROM notes WHERE slug IS NOT NULL").all();
    expect(rows).toHaveLength(notesCatalog.length);
    for (const row of rows) {
      expect(row.image_url, String(row.slug)).toBe(`/notes/${row.slug}.webp`);
    }
  });

  it("stores image urls for perfumes that have one", () => {
    const rows = db.prepare("SELECT slug, image_url FROM perfumes WHERE image_url IS NOT NULL").all();
    expect(rows).toHaveLength(perfumesCatalog.filter((perfume) => perfume.image).length);
    const fahrenheit = db.prepare("SELECT image_url FROM perfumes WHERE slug = 'dior-fahrenheit'").get() as {
      image_url: string;
    };
    expect(fahrenheit.image_url).toBe("/perfumes/dior-fahrenheit.webp");
  });

  it("stores every perfume layer and season", () => {
    expect(count("SELECT COUNT(*) AS c FROM perfume_notes WHERE position = 'top'")).toBeGreaterThan(0);
    expect(count("SELECT COUNT(*) AS c FROM perfume_notes WHERE position = 'heart'")).toBeGreaterThan(0);
    expect(count("SELECT COUNT(*) AS c FROM perfume_notes WHERE position = 'base'")).toBeGreaterThan(0);

    const layers = db
      .prepare(
        `SELECT p.slug,
                COUNT(DISTINCT pn.position) AS layers,
                (SELECT COUNT(*) FROM perfume_seasons ps WHERE ps.perfume_id = p.id) AS seasons
         FROM perfumes p
         JOIN perfume_notes pn ON pn.perfume_id = p.id
         GROUP BY p.id`,
      )
      .all();
    for (const row of layers) {
      expect(Number(row.layers), `هر سه لایه برای ${row.slug}`).toBe(3);
      expect(Number(row.seasons), `فصل‌ها برای ${row.slug}`).toBeGreaterThan(0);
    }
  });

  it("keeps Persian display order consistent with the JSON file", () => {
    const slugs = db
      .prepare("SELECT slug FROM perfumes ORDER BY sort_order")
      .all()
      .map((row) => String(row.slug));
    expect(slugs).toEqual(perfumesCatalog.map((perfume) => perfume.slug));
  });

  it("links editorial notes to real families", () => {
    const editorialNotes = count("SELECT COUNT(*) AS c FROM notes WHERE slug IS NOT NULL");
    const linkedNotes = count("SELECT COUNT(DISTINCT note_id) AS c FROM note_families");
    expect(linkedNotes).toBe(editorialNotes);
    expect(
      count(
        `SELECT COUNT(*) AS c FROM note_families nf
         LEFT JOIN families f ON f.id = nf.family_id
         WHERE f.id IS NULL`,
      ),
    ).toBe(0);
  });

  it("is idempotent — re-seeding does not duplicate rows", () => {
    const before = {
      perfumes: count("SELECT COUNT(*) AS c FROM perfumes"),
      notes: count("SELECT COUNT(*) AS c FROM notes"),
      perfumeNotes: count("SELECT COUNT(*) AS c FROM perfume_notes"),
      seasons: count("SELECT COUNT(*) AS c FROM perfume_seasons"),
      brands: count("SELECT COUNT(*) AS c FROM brands"),
    };

    seedIfNeeded(db);

    expect({
      perfumes: count("SELECT COUNT(*) AS c FROM perfumes"),
      notes: count("SELECT COUNT(*) AS c FROM notes"),
      perfumeNotes: count("SELECT COUNT(*) AS c FROM perfume_notes"),
      seasons: count("SELECT COUNT(*) AS c FROM perfume_seasons"),
      brands: count("SELECT COUNT(*) AS c FROM brands"),
    }).toEqual(before);
  });
});
