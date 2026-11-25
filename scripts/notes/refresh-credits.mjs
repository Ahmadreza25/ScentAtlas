/**
 * اعتبار و مجوز تصاویر نت‌ها را از ویکی‌مدیا تازه می‌کند.
 *
 * برای هر نت، فایل منبع (مستقیم، جست‌وجوی ویکی‌مدیا یا تصویر صفحه ویکی‌پدیا)
 * را پیدا می‌کند و author / license / source را در
 * `src/data/catalog/note-image-credits.json` می‌نویسد.
 */
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileOverrides, imageSources } from "./image-sources.mjs";

const ROOT = process.cwd();
const NOTES_FILE = join(ROOT, "src", "data", "catalog", "notes.json");
const CREDITS_FILE = join(ROOT, "src", "data", "catalog", "note-image-credits.json");
const USER_AGENT = "Mozilla/5.0 (compatible; ScentAtlasBot/1.0; +https://github.com/Ahmadreza25/ScentAtlas)";
const GRAPHIC_CREDIT = {
  author: "Scent Atlas",
  license: "Scent Atlas template",
  licenseUrl: "",
  source: "",
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function stripHtml(value) {
  return String(value ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#039;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchJson(url) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      signal: AbortSignal.timeout(60000),
    });
    if (res.status === 429) {
      await delay(1500 * (attempt + 1));
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
    return res.json();
  }
  throw new Error(`rate limited: ${url}`);
}

function normalizeTitle(title) {
  return String(title).replace(/_/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
}

function chunk(list, size) {
  const out = [];
  for (let index = 0; index < list.length; index += size) out.push(list.slice(index, index + size));
  return out;
}

async function resolvePageImages(entries) {
  const result = new Map();
  for (const batch of chunk(entries, 40)) {
    if (batch.length === 0) continue;
    const params = new URLSearchParams({
      action: "query",
      titles: batch.map((entry) => entry.page).join("|"),
      prop: "pageimages",
      piprop: "name",
      redirects: "1",
      format: "json",
    });
    const data = await fetchJson(`https://en.wikipedia.org/w/api.php?${params}`);
    const query = data.query ?? {};
    const pages = query.pages ?? {};
    const byTitle = new Map();
    for (const page of Object.values(pages)) byTitle.set(normalizeTitle(page.title), page);
    for (const page of Object.values(pages)) {
      if (page.pageimage) byTitle.set(normalizeTitle(page.pageimage), page);
    }
    for (const entry of batch) {
      const candidates = [
        entry.page,
        ...(query.normalized ?? [])
          .filter((item) => normalizeTitle(item.from) === normalizeTitle(entry.page))
          .map((item) => item.to),
        ...(query.redirects ?? [])
          .filter((item) => normalizeTitle(item.from) === normalizeTitle(entry.page))
          .map((item) => item.to),
      ];
      const page = candidates.map((title) => byTitle.get(normalizeTitle(title))).find(Boolean);
      if (page?.pageimage) result.set(entry.slug, `File:${page.pageimage}`);
    }
    await delay(120);
  }
  return result;
}

async function fetchMetadata(fileTitles) {
  const result = new Map();
  for (const batch of chunk([...new Set(fileTitles)], 40)) {
    if (batch.length === 0) continue;
    const params = new URLSearchParams({
      action: "query",
      titles: batch.map((title) => (title.startsWith("File:") ? title : `File:${title}`)).join("|"),
      prop: "imageinfo",
      iiprop: "extmetadata|url",
      format: "json",
    });
    const data = await fetchJson(`https://commons.wikimedia.org/w/api.php?${params}`);
    const query = data.query ?? {};
    const pages = Object.values(query.pages ?? {});
    for (const page of pages) {
      const info = page.imageinfo?.[0];
      if (!info) continue;
      const meta = info.extmetadata ?? {};
      result.set(normalizeTitle(page.title), {
        author: stripHtml(meta.Artist?.value) || stripHtml(meta.Credit?.value) || "Wikimedia Commons",
        license: stripHtml(meta.LicenseShortName?.value) || "See source",
        licenseUrl: meta.LicenseUrl?.value ?? "",
        source: info.descriptionurl ?? "",
      });
      if (meta.CanonicalTitle?.value) {
        result.set(normalizeTitle(meta.CanonicalTitle.value), result.get(normalizeTitle(page.title)));
      }
    }
    await delay(120);
  }
  return result;
}

const notes = JSON.parse(await readFile(NOTES_FILE, "utf8"));
const previous = JSON.parse(await readFile(CREDITS_FILE, "utf8").catch(() => "{}"));

const pageLookups = [];
const directTitles = new Map();

for (const note of notes) {
  const source = imageSources[note.slug] ?? {};
  if (source.kind === "graphic") continue;
  if (fileOverrides[note.slug]) {
    directTitles.set(note.slug, `File:${fileOverrides[note.slug]}`);
    continue;
  }
  if (source.search) {
    const url = previous[note.slug]?.source ?? "";
    const match = url.match(/\/wiki\/(File:[^?#]+)/);
    if (match) directTitles.set(note.slug, decodeURIComponent(match[1]).replace(/_/g, " "));
    continue;
  }
  pageLookups.push({ slug: note.slug, page: source.page ?? note.englishName });
}

console.log(`resolving ${pageLookups.length} Wikipedia pages and ${directTitles.size} direct files`);

const pageImages = await resolvePageImages(pageLookups);
for (const [slug, fileTitle] of pageImages) directTitles.set(slug, fileTitle);

const metadata = await fetchMetadata([...directTitles.values()]);
const credits = {};

for (const note of notes) {
  const source = imageSources[note.slug] ?? {};
  if (source.kind === "graphic") {
    credits[note.slug] = GRAPHIC_CREDIT;
    continue;
  }
  const fileTitle = directTitles.get(note.slug);
  const credit = fileTitle ? metadata.get(normalizeTitle(fileTitle)) : null;
  credits[note.slug] = credit ?? {
    author: "Wikimedia Commons",
    license: "See source",
    licenseUrl: "",
    source: previous[note.slug]?.source ?? "",
  };
}

const unresolved = Object.entries(credits).filter(
  ([, credit]) => credit.license === "See source" || !credit.source,
);
await writeFile(CREDITS_FILE, `${JSON.stringify(credits, null, 2)}\n`, "utf8");
console.log(`wrote credits for ${Object.keys(credits).length} notes; unresolved=${unresolved.length}`);
if (unresolved.length > 0) console.log(unresolved.map(([slug]) => slug).join(", "));
