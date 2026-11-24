import { createHash } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import familiesCatalog from "@/data/catalog/families.json";
import notesCatalog from "@/data/catalog/notes.json";
import perfumesCatalog from "@/data/catalog/perfumes.json";
import type { FragranceFamily } from "@/modules/notes/types";
import type { Note } from "@/modules/notes/data/notes";
import type { Perfume } from "@/modules/perfumes/types";

const catalog = {
  families: familiesCatalog as unknown as FragranceFamily[],
  notes: notesCatalog as unknown as Note[],
  perfumes: perfumesCatalog as unknown as Perfume[],
};

/** با هر تغییر در منطق/ترتیب seed این عدد را بالا ببرید تا دیتابیس‌های موجود همگام شوند */
const SEED_VERSION = 2;

/** هش محتوای کاتالوگ؛ با تغییر JSONها، دیتابیس در اولین اجرا خودکار همگام می‌شود */
const catalogHash = createHash("sha256")
  .update(String(SEED_VERSION))
  .update(JSON.stringify([catalog.families, catalog.notes, catalog.perfumes]))
  .digest("hex");

/** اسلاگ انگلیسی برند برای کلید یکتا؛ در نبود حروف لاتین از نام فارسی استفاده می‌شود */
function brandSlug(englishName: string, name: string, index: number) {
  const slug = englishName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || `brand-${index + 1}-${name.replace(/\s+/g, "-")}`;
}

/**
 * همگام‌سازی کاتالوگ JSON با دیتابیس.
 * فقط وقتی اجرا می‌شود که هش کاتالوگ با مقدار ذخیره‌شده فرق کند؛ کل عملیات
 * در یک تراکنش انجام می‌شود تا در اجرای هم‌زمان چند پروسه (build) امن بماند.
 */
export function seedIfNeeded(db: DatabaseSync) {
  const storedHash = db.prepare("SELECT value FROM meta WHERE key = 'catalog_hash'").get()?.value;
  if (storedHash === catalogHash) return;

  db.exec("BEGIN IMMEDIATE");
  try {
    // اگر پروسه دیگری در همین فاصله seed را انجام داده، دوباره کاری لازم نیست
    const currentHash = db.prepare("SELECT value FROM meta WHERE key = 'catalog_hash'").get()?.value;
    if (currentHash === catalogHash) {
      db.exec("COMMIT");
      return;
    }

    syncFamilies(db);
    syncBrands(db);
    syncPerfumes(db);
    syncNotes(db);
    prune(db);

    db.prepare(
      "INSERT INTO meta (key, value) VALUES ('catalog_hash', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    ).run(catalogHash);

    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

function syncFamilies(db: DatabaseSync) {
  const statement = db.prepare(`
    INSERT INTO families (id, name, english_name, description, intensity, common_notes, best_seasons)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      english_name = excluded.english_name,
      description = excluded.description,
      intensity = excluded.intensity,
      common_notes = excluded.common_notes,
      best_seasons = excluded.best_seasons
  `);

  for (const family of catalog.families) {
    statement.run(
      family.id,
      family.name,
      family.englishName,
      family.description,
      family.intensity,
      JSON.stringify(family.commonNotes),
      JSON.stringify(family.bestSeasons),
    );
  }
}

function syncBrands(db: DatabaseSync) {
  const statement = db.prepare(`
    INSERT INTO brands (slug, name, english_name)
    VALUES (?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      english_name = excluded.english_name
  `);

  for (const [index, perfume] of catalog.perfumes.entries()) {
    statement.run(brandSlug(perfume.englishBrand, perfume.brand, index), perfume.brand, perfume.englishBrand);
  }
}

function syncPerfumes(db: DatabaseSync) {
  const brandIds = new Map(
    db
      .prepare("SELECT id, slug FROM brands")
      .all()
      .map((row) => [String(row.slug), Number(row.id)]),
  );

  const statement = db.prepare(`
    INSERT INTO perfumes (
      slug, name, english_name, brand_id, family_id, gender, concentration, release_year,
      description, longevity, sillage, perfumer_name, image_url, featured, sort_order, updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      english_name = excluded.english_name,
      brand_id = excluded.brand_id,
      family_id = excluded.family_id,
      gender = excluded.gender,
      concentration = excluded.concentration,
      release_year = excluded.release_year,
      description = excluded.description,
      longevity = excluded.longevity,
      sillage = excluded.sillage,
      perfumer_name = excluded.perfumer_name,
      image_url = excluded.image_url,
      featured = excluded.featured,
      sort_order = excluded.sort_order,
      updated_at = datetime('now')
  `);

  for (const [index, perfume] of catalog.perfumes.entries()) {
    const brandId = brandIds.get(brandSlug(perfume.englishBrand, perfume.brand, index));
    if (!brandId) throw new Error(`برند «${perfume.brand}» در دیتابیس پیدا نشد`);

    statement.run(
      perfume.slug,
      perfume.name,
      perfume.englishName,
      brandId,
      perfume.familyId,
      perfume.gender,
      perfume.concentration,
      perfume.year,
      perfume.description,
      perfume.longevity,
      perfume.sillage,
      perfume.perfumer ?? null,
      perfume.image ?? null,
      perfume.featured ? 1 : 0,
      index,
    );
  }
}

function syncNotes(db: DatabaseSync) {
  const insertNote = db.prepare(`
    INSERT INTO notes (name, slug, english_name, description, position, intensity, image_url)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(name) DO UPDATE SET
      slug = excluded.slug,
      english_name = excluded.english_name,
      description = excluded.description,
      position = excluded.position,
      intensity = excluded.intensity,
      image_url = excluded.image_url
  `);
  const updateNoteById = db.prepare(`
    UPDATE notes
    SET name = ?, slug = ?, english_name = ?, description = ?, position = ?, intensity = ?, image_url = ?
    WHERE id = ?
  `);
  const findBySlug = db.prepare("SELECT id, name FROM notes WHERE slug = ?");
  const findByName = db.prepare("SELECT id FROM notes WHERE name = ?");
  const moveLinks = db.prepare("UPDATE OR IGNORE perfume_notes SET note_id = ? WHERE note_id = ?");
  const dropLinks = db.prepare("DELETE FROM perfume_notes WHERE note_id = ?");
  const dropNoteFamilies = db.prepare("DELETE FROM note_families WHERE note_id = ?");
  const dropNote = db.prepare("DELETE FROM notes WHERE id = ?");

  for (const note of catalog.notes) {
    // اگر نام یک نت در کاتالوگ عوض شده باشد (مثلاً اصلاح املای «وتیور»)،
    // رکورد قدیمی با همان slug پیدا و با رکورد جدید ادغام می‌شود تا
    // ارجاع عطرها و خانواده‌ها از دست نرود و محدودیت UNIQUE نشکند.
    const bySlug = findBySlug.get(note.slug) as { id: number; name: string } | undefined;
    const byName = findByName.get(note.name) as { id: number } | undefined;

    if (bySlug && byName && bySlug.id !== byName.id) {
      moveLinks.run(byName.id, bySlug.id);
      dropLinks.run(bySlug.id);
      dropNoteFamilies.run(bySlug.id);
      dropNote.run(bySlug.id);
      updateNoteById.run(
        note.name,
        note.slug,
        note.englishName,
        note.description,
        note.position,
        note.intensity,
        note.image ?? null,
        byName.id,
      );
      continue;
    }

    if (bySlug && !byName) {
      updateNoteById.run(
        note.name,
        note.slug,
        note.englishName,
        note.description,
        note.position,
        note.intensity,
        note.image ?? null,
        bySlug.id,
      );
      continue;
    }

    insertNote.run(
      note.name,
      note.slug,
      note.englishName,
      note.description,
      note.position,
      note.intensity,
      note.image ?? null,
    );
  }

  // نت‌هایی که فقط در هرم عطرها آمده‌اند (بدون صفحه مستقل) هم باید موجود باشند
  const noteNames = new Set(
    catalog.perfumes.flatMap((perfume) => [...perfume.topNotes, ...perfume.heartNotes, ...perfume.baseNotes]),
  );
  const insertBareNote = db.prepare("INSERT OR IGNORE INTO notes (name) VALUES (?)");
  for (const name of noteNames) insertBareNote.run(name);

  const noteIds = new Map(
    db
      .prepare("SELECT id, name FROM notes")
      .all()
      .map((row) => [String(row.name), Number(row.id)]),
  );

  // خانواده‌های هر نت دارای صفحه
  const deleteNoteFamilies = db.prepare("DELETE FROM note_families WHERE note_id = ?");
  const insertNoteFamily = db.prepare(
    "INSERT OR IGNORE INTO note_families (note_id, family_id) VALUES (?, ?)",
  );
  for (const note of catalog.notes) {
    const noteId = noteIds.get(note.name);
    if (!noteId) continue;
    deleteNoteFamilies.run(noteId);
    for (const familyId of note.families) insertNoteFamily.run(noteId, familyId);
  }

  const perfumeIds = new Map(
    db
      .prepare("SELECT id, slug FROM perfumes")
      .all()
      .map((row) => [String(row.slug), Number(row.id)]),
  );

  const deletePerfumeNotes = db.prepare("DELETE FROM perfume_notes WHERE perfume_id = ?");
  const insertPerfumeNote = db.prepare(
    "INSERT INTO perfume_notes (perfume_id, note_id, position, sort_order) VALUES (?, ?, ?, ?)",
  );
  const deleteSeasons = db.prepare("DELETE FROM perfume_seasons WHERE perfume_id = ?");
  const insertSeason = db.prepare(
    "INSERT INTO perfume_seasons (perfume_id, season, sort_order) VALUES (?, ?, ?)",
  );

  for (const perfume of catalog.perfumes) {
    const perfumeId = perfumeIds.get(perfume.slug);
    if (!perfumeId) continue;

    deletePerfumeNotes.run(perfumeId);
    const layers = [
      { position: "top", names: perfume.topNotes },
      { position: "heart", names: perfume.heartNotes },
      { position: "base", names: perfume.baseNotes },
    ] as const;

    for (const layer of layers) {
      layer.names.forEach((name, order) => {
        const noteId = noteIds.get(name);
        if (!noteId) throw new Error(`نت «${name}» در دیتابیس پیدا نشد`);
        insertPerfumeNote.run(perfumeId, noteId, layer.position, order);
      });
    }

    deleteSeasons.run(perfumeId);
    perfume.seasons.forEach((season, order) => insertSeason.run(perfumeId, season, order));
  }
}

/** حذف رکوردهایی که دیگر در کاتالوگ نیستند تا دیتابیس دقیقاً با JSONها یکی بماند */
function prune(db: DatabaseSync) {
  const slugs = catalog.perfumes.map((perfume) => perfume.slug);
  if (slugs.length > 0) {
    const placeholders = slugs.map(() => "?").join(", ");
    db.prepare(`DELETE FROM perfumes WHERE slug NOT IN (${placeholders})`).run(...slugs);
  }

  db.prepare("DELETE FROM brands WHERE id NOT IN (SELECT DISTINCT brand_id FROM perfumes)").run();
  // نت‌های دارای صفحه همیشه می‌مانند؛ نت‌های ساده فقط اگر در هیچ عطری استفاده نشده باشند حذف می‌شوند
  db.prepare("DELETE FROM notes WHERE slug IS NULL AND id NOT IN (SELECT note_id FROM perfume_notes)").run();

  const familyIds = catalog.families.map((family) => family.id);
  if (familyIds.length > 0) {
    const placeholders = familyIds.map(() => "?").join(", ");
    db.prepare(`DELETE FROM note_families WHERE family_id NOT IN (${placeholders})`).run(...familyIds);
    db.prepare(`DELETE FROM families WHERE id NOT IN (${placeholders})`).run(...familyIds);
  }
}
