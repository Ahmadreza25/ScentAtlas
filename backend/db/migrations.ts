import type { DatabaseSync } from "node:sqlite";

/**
 * مهاجرت‌های اسکیمای دیتابیس — هر ورودی یک نسخه است و فقط یک‌بار اجرا می‌شود.
 * برای تغییر ساختار، نسخه جدید را به انتهای آرایه اضافه کنید (نسخه‌های قبلی را تغییر ندهید).
 */
const migrations: { version: number; sql: string }[] = [
  {
    version: 1,
    sql: `
      -- خانواده‌های رایحه (داده مرجع؛ برای کلید خارجی و نمایش)
      CREATE TABLE families (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        english_name TEXT NOT NULL,
        description TEXT NOT NULL,
        intensity INTEGER NOT NULL CHECK (intensity BETWEEN 1 AND 5),
        common_notes TEXT NOT NULL,
        best_seasons TEXT NOT NULL
      );

      -- نت‌ها: هم نت‌های دارای صفحه (slug) و هم نت‌های ساده‌ی کاتالوگ
      CREATE TABLE notes (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        slug TEXT UNIQUE,
        english_name TEXT,
        description TEXT,
        position TEXT CHECK (position IN ('top', 'heart', 'base', 'multi')),
        intensity INTEGER CHECK (intensity BETWEEN 1 AND 10),
        image_url TEXT
      );

      CREATE TABLE note_families (
        note_id INTEGER NOT NULL REFERENCES notes (id) ON DELETE CASCADE,
        family_id TEXT NOT NULL REFERENCES families (id),
        PRIMARY KEY (note_id, family_id)
      );

      CREATE TABLE brands (
        id INTEGER PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        english_name TEXT NOT NULL
      );

      CREATE TABLE perfumes (
        id INTEGER PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        english_name TEXT NOT NULL,
        brand_id INTEGER NOT NULL REFERENCES brands (id),
        family_id TEXT NOT NULL REFERENCES families (id),
        gender TEXT NOT NULL CHECK (gender IN ('men', 'women', 'unisex')),
        concentration TEXT NOT NULL CHECK (concentration IN ('extrait', 'parfum', 'edp', 'edt', 'edc')),
        release_year INTEGER NOT NULL CHECK (release_year BETWEEN 1900 AND 2100),
        description TEXT NOT NULL,
        longevity INTEGER NOT NULL CHECK (longevity BETWEEN 1 AND 10),
        sillage INTEGER NOT NULL CHECK (sillage BETWEEN 1 AND 10),
        perfumer_name TEXT,
        image_url TEXT,
        featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)),
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE INDEX idx_perfumes_family ON perfumes (family_id);
      CREATE INDEX idx_perfumes_brand ON perfumes (brand_id);
      CREATE INDEX idx_perfumes_featured ON perfumes (featured);

      CREATE TABLE perfume_notes (
        perfume_id INTEGER NOT NULL REFERENCES perfumes (id) ON DELETE CASCADE,
        note_id INTEGER NOT NULL REFERENCES notes (id),
        position TEXT NOT NULL CHECK (position IN ('top', 'heart', 'base')),
        sort_order INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (perfume_id, position, note_id)
      );

      CREATE INDEX idx_perfume_notes_note ON perfume_notes (note_id);

      CREATE TABLE perfume_seasons (
        perfume_id INTEGER NOT NULL REFERENCES perfumes (id) ON DELETE CASCADE,
        season TEXT NOT NULL CHECK (season IN ('spring', 'summer', 'fall', 'winter')),
        sort_order INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (perfume_id, season)
      );

      -- وضعیت همگام‌سازی کاتالوگ با فایل‌های JSON
      CREATE TABLE meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `,
  },
  {
    version: 2,
    sql: `
      -- ترتیب نمایش عطرها همان ترتیب فایل کاتالوگ است
      ALTER TABLE perfumes ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0;
      CREATE INDEX idx_perfumes_sort ON perfumes (sort_order);
    `,
  },
  {
    version: 3,
    sql: `
      -- کاربران سایت؛ رمز عبور فقط به شکل هش scrypt ذخیره می‌شود
      CREATE TABLE users (
        id INTEGER PRIMARY KEY,
        email TEXT NOT NULL UNIQUE COLLATE NOCASE,
        name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      -- نشست‌های ورود؛ token_hash = SHA-256 توکن کوکی، خود توکن هرگز ذخیره نمی‌شود
      CREATE TABLE sessions (
        token_hash TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        expires_at INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE INDEX idx_sessions_user ON sessions (user_id);
      CREATE INDEX idx_sessions_expiry ON sessions (expires_at);

      CREATE TABLE reviews (
        id INTEGER PRIMARY KEY,
        perfume_slug TEXT NOT NULL REFERENCES perfumes (slug) ON DELETE CASCADE,
        author_name TEXT NOT NULL,
        rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
        comment TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE INDEX idx_reviews_perfume ON reviews (perfume_slug, created_at DESC);

      CREATE TABLE perfume_submissions (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        brand TEXT NOT NULL,
        family_id TEXT NOT NULL REFERENCES families (id),
        gender TEXT NOT NULL CHECK (gender IN ('men', 'women', 'unisex')),
        concentration TEXT NOT NULL CHECK (concentration IN ('extrait', 'parfum', 'edp', 'edt', 'edc')),
        release_year INTEGER CHECK (release_year BETWEEN 1900 AND 2100),
        description TEXT NOT NULL,
        experience TEXT NOT NULL,
        author_name TEXT,
        photo_url TEXT,
        status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE INDEX idx_submissions_status ON perfume_submissions (status, created_at DESC);

      CREATE TABLE newsletter_subscribers (
        id INTEGER PRIMARY KEY,
        email TEXT NOT NULL UNIQUE COLLATE NOCASE,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE feedback_messages (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        rating INTEGER CHECK (rating BETWEEN 1 AND 5),
        comment TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `,
  },
];

export function migrate(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const applied = new Set(
    db
      .prepare("SELECT version FROM schema_migrations")
      .all()
      .map((row) => Number(row.version)),
  );

  for (const migration of migrations) {
    if (applied.has(migration.version)) continue;

    db.exec("BEGIN IMMEDIATE");
    try {
      db.exec(migration.sql);
      db.prepare("INSERT INTO schema_migrations (version) VALUES (?)").run(migration.version);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
}
