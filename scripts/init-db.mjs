#!/usr/bin/env node
// -----------------------------------------------------------
// Database initialization script for production containers
// Runs migrations + seed on first startup
// -----------------------------------------------------------

import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { migrate } from "../backend/db/migrations.js";
import { seedIfNeeded } from "../backend/db/seed.js";

const dbPath = process.env.SCENT_ATLAS_DB ?? join(process.cwd(), "data", "scent-atlas.db");

console.log(`[init-db] Initializing database at: ${dbPath}`);

if (dbPath !== ":memory:") {
  mkdirSync(dirname(dbPath), { recursive: true });
}

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA busy_timeout = 5000");
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");

migrate(db);
seedIfNeeded(db);

console.log("[init-db] Database ready");
db.close();