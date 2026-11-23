import { rm } from "node:fs/promises";
import { join } from "node:path";

/**
 * حذف دیتابیس SQLite کاتالوگ. در اولین اجرای بعدی (dev/build/test) دیتابیس
 * از روی src/data/catalog دوباره ساخته و seed می‌شود.
 */
const base = process.env.SCENT_ATLAS_DB ?? join(process.cwd(), "data", "scent-atlas.db");
await Promise.all(["", "-wal", "-shm"].map((suffix) => rm(`${base}${suffix}`, { force: true })));
console.log(`دیتابیس حذف شد: ${base}`);
