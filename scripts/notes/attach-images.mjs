import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT = process.cwd();
const NOTES_FILE = join(ROOT, "src", "data", "catalog", "notes.json");
const IMAGE_DIR = join(ROOT, "public", "notes");

const notes = JSON.parse(await readFile(NOTES_FILE, "utf8"));
const missing = [];

const next = notes.map((note) => {
  const image = `/notes/${note.slug}.webp`;
  if (!existsSync(join(IMAGE_DIR, `${note.slug}.webp`))) missing.push(note.slug);
  return { ...note, image };
});

if (missing.length > 0) {
  console.error(`Missing images for ${missing.length} notes:\n${missing.join("\n")}`);
  process.exit(1);
}

await writeFile(NOTES_FILE, `${JSON.stringify(next, null, 2)}\n`, "utf8");
console.log(`Updated image paths for ${next.length} notes.`);
