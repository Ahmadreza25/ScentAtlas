import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { migrate } from "./migrations";
import { seedIfNeeded } from "./seed";

const globalForDb = globalThis as unknown as { scentAtlasDb?: DatabaseSync };

/** مسیر دیتابیس SQLite؛ با متغیر محیطی SCENT_ATLAS_DB قابل تغییر است (مثلاً برای تست) */
export function getDbPath() {
  return process.env.SCENT_ATLAS_DB ?? join(process.cwd(), "data", "scent-atlas.db");
}

/**
 * باز کردن یک اتصال تازه به دیتابیس (اسکیما + seed خودکار).
 * برای تست‌ها با `:memory:` هم قابل استفاده است.
 */
export function openDatabase(path = getDbPath()): DatabaseSync {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });

  const db = new DatabaseSync(path);
  // busy_timeout باید پیش از تغییر journal_mode تنظیم شود؛ چند ورکر build هم‌زمان
  // دیتابیس را باز می‌کنند و بدون timeout، PRAGMA با «database is locked» شکست می‌خورد.
  db.exec("PRAGMA busy_timeout = 5000");
  db.exec("PRAGMA journal_mode = WAL");
  db.exec("PRAGMA foreign_keys = ON");
  migrate(db);
  seedIfNeeded(db);
  return db;
}

/**
 * اتصال مشترک به دیتابیس کاتالوگ.
 * اسکیمای جدید در اولین اجرا ساخته و کاتالوگ JSON در صورت تغییر همگام می‌شود؛
 * در dev بین بارگذاری‌های مجدد ماژول، همان اتصال استفاده می‌شود.
 */
export function getDb(): DatabaseSync {
  if (globalForDb.scentAtlasDb) return globalForDb.scentAtlasDb;

  globalForDb.scentAtlasDb = openDatabase();
  return globalForDb.scentAtlasDb;
}
