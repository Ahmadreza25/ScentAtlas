import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import notes from "../../src/data/catalog/notes.json" with { type: "json" };
import { fileOverrides, imageSources } from "./image-sources.mjs";

const ROOT = process.cwd();
const OUT_DIR = join(ROOT, "public", "notes");
const CREDITS_FILE = join(ROOT, "src", "data", "catalog", "note-image-credits.json");
const IVORY = "#f4eee5";
const USER_AGENT = "Mozilla/5.0 (compatible; ScentAtlasBot/1.0; +https://github.com/Ahmadreza25/ScentAtlas)";

const roundMask = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="920" height="920"><rect width="920" height="920" rx="28" fill="#fff"/></svg>`,
);
const shadowSvg = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect x="52" y="62" width="920" height="920" rx="28" fill="#231a12" opacity="0.24"/></svg>`,
);

const familyPalette = {
  citrus: ["#c98a2e", "#e7c06b"],
  floral: ["#b96b7c", "#e2aeb7"],
  aquatic: ["#4f849d", "#9fc4d3"],
  woody: ["#7d5d3f", "#b9956b"],
  oriental: ["#a06a36", "#d6a45f"],
  gourmand: ["#a96f4a", "#d8a078"],
  spicy: ["#aa4e3b", "#d68a6d"],
  fougere: ["#607d4e", "#a3bd85"],
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function stripHtml(value) {
  return String(value ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchWithRetry(url, options = {}, attempt = 0) {
  try {
    const res = await fetch(url, { ...options, signal: AbortSignal.timeout(120000) });
    if (res.status === 429 && attempt < 3) {
      await delay(1500 * (attempt + 1));
      return fetchWithRetry(url, options, attempt + 1);
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
    return res;
  } catch (error) {
    if (attempt < 2) {
      await delay(1000 * (attempt + 1));
      return fetchWithRetry(url, options, attempt + 1);
    }
    throw error;
  }
}

async function fetchJson(url) {
  const res = await fetchWithRetry(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
  });
  return res.json();
}

async function downloadImage(url) {
  const res = await fetchWithRetry(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "image/*" },
  });
  const type = res.headers.get("content-type") ?? "";
  if (!type.startsWith("image/")) throw new Error(`Not an image: ${type} (${url})`);
  return Buffer.from(await res.arrayBuffer());
}

async function lookupWikipedia(page) {
  const params = new URLSearchParams({
    action: "query",
    titles: page,
    prop: "pageimages",
    piprop: "pageimage|thumbnail",
    pithumbsize: "1280",
    pilicense: "any",
    redirects: "1",
    format: "json",
    origin: "*",
  });
  const data = await fetchJson(`https://en.wikipedia.org/w/api.php?${params}`);
  const result = Object.values(data.query?.pages ?? {})[0];
  if (!result || result.missing !== undefined || !result.thumbnail?.source) return null;
  return {
    imageUrl: result.thumbnail.source,
    fileTitle: result.pageimage ? `File:${result.pageimage}` : null,
    pageTitle: result.title,
  };
}

async function lookupCommonsFile(fileTitle) {
  const params = new URLSearchParams({
    action: "query",
    titles: `File:${fileTitle}`,
    prop: "imageinfo",
    iiprop: "url|size",
    iiurlwidth: "1280",
    format: "json",
    origin: "*",
  });
  const data = await fetchJson(`https://commons.wikimedia.org/w/api.php?${params}`);
  const page = Object.values(data.query?.pages ?? {})[0];
  const info = page?.imageinfo?.[0];
  if (!info) throw new Error(`Commons file not found: ${fileTitle}`);
  return {
    imageUrl: info.thumburl || info.url,
    fallbackUrl: info.url,
    fileTitle: `File:${fileTitle}`,
    descriptionUrl: info.descriptionurl,
  };
}

function scoreCommonsFile(page, query) {
  const title = String(page.title ?? "").toLowerCase();
  if (
    /(\bmap\b|diagram|formula|structure|logo|icon|chart|graph|drawing|illustration|poster|cover)/.test(title)
  ) {
    return -Infinity;
  }
  const info = page.imageinfo?.[0];
  if (!info || info.width < 800 || info.height < 600) return -Infinity;
  const ratio = info.width / info.height;
  if (ratio < 0.55 || ratio > 1.8) return -Infinity;

  let score = 0;
  for (const word of query.toLowerCase().split(/\s+/)) {
    if (word.length > 2 && title.includes(word)) score += 2;
  }
  if (/white background|isolated|studio/.test(title)) score += 6;
  if (/closeup|close-up|macro|detail/.test(title)) score += 2;
  if (/fruit|flower|wood|resin|spice|powder|texture|slice|whole|dried|fresh/.test(title)) score += 1;
  return score;
}

async function searchCommons(query) {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: `${query} filetype:bitmap`,
    gsrnamespace: "6",
    gsrlimit: "20",
    prop: "imageinfo",
    iiprop: "url|size|extmetadata",
    iiurlwidth: "1280",
    format: "json",
    origin: "*",
  });
  const data = await fetchJson(`https://commons.wikimedia.org/w/api.php?${params}`);
  const pages = Object.values(data.query?.pages ?? {});
  if (pages.length === 0) return null;

  const ranked = pages
    .map((page) => ({ page, score: scoreCommonsFile(page, query) }))
    .filter((item) => Number.isFinite(item.score))
    .sort((a, b) => b.score - a.score);

  if (ranked.length === 0) return null;
  const { page } = ranked[0];
  const info = page.imageinfo[0];
  return {
    imageUrl: info.thumburl || info.url,
    fallbackUrl: info.url,
    fileTitle: page.title,
    descriptionUrl: info.descriptionurl,
  };
}

async function getCredits(fileTitle, fallbackSource) {
  if (!fileTitle) {
    return {
      author: "Wikimedia Commons",
      license: "See source",
      licenseUrl: "",
      source: fallbackSource ?? "",
    };
  }

  for (const host of ["commons.wikimedia.org", "en.wikipedia.org"]) {
    try {
      const params = new URLSearchParams({
        action: "query",
        titles: fileTitle,
        prop: "imageinfo",
        iiprop: "extmetadata|url",
        format: "json",
        origin: "*",
      });
      const data = await fetchJson(`https://${host}/w/api.php?${params}`);
      const page = Object.values(data.query?.pages ?? {})[0];
      const info = page?.imageinfo?.[0];
      if (!info) continue;
      const meta = info.extmetadata ?? {};
      return {
        author: stripHtml(meta.Artist?.value) || stripHtml(meta.Credit?.value) || "Wikimedia Commons",
        license: stripHtml(meta.LicenseShortName?.value) || "See source",
        licenseUrl: meta.LicenseUrl?.value ?? "",
        source: info.descriptionurl ?? fallbackSource ?? "",
      };
    } catch {
      // try the other host
    }
  }

  return { author: "Wikimedia Commons", license: "See source", licenseUrl: "", source: fallbackSource ?? "" };
}

async function renderPhoto(buffer, slug) {
  const shadow = await sharp(shadowSvg).blur(16).png().toBuffer();
  const photo = await sharp(buffer)
    .rotate()
    .resize(920, 920, { fit: "cover", position: sharp.strategy.attention })
    .ensureAlpha()
    .composite([{ input: roundMask, blend: "dest-in" }])
    .png()
    .toBuffer();

  await sharp({
    create: { width: 1024, height: 1024, channels: 4, background: IVORY },
  })
    .composite([
      { input: shadow, top: 0, left: 0 },
      { input: photo, top: 52, left: 52 },
    ])
    .webp({ quality: 82, effort: 5 })
    .toFile(join(OUT_DIR, `${slug}.webp`));
}

function escapeXml(value) {
  return String(value).replace(/[<>&'"]/g, (char) => {
    return { "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[char];
  });
}

async function renderGraphic(note) {
  const family = note.families?.[0] ?? "woody";
  const [from, to] = familyPalette[family] ?? familyPalette.woody;
  const initial = escapeXml((note.englishName ?? note.name).trim().charAt(0).toUpperCase());
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="920" height="920">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${from}"/>
        <stop offset="1" stop-color="${to}"/>
      </linearGradient>
      <radialGradient id="r" cx="0.35" cy="0.28" r="0.75">
        <stop offset="0" stop-color="#ffffff" stop-opacity="0.22"/>
        <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="920" height="920" rx="28" fill="url(#g)"/>
    <rect width="920" height="920" rx="28" fill="url(#r)"/>
    <circle cx="460" cy="460" r="318" fill="none" stroke="#ffffff" stroke-opacity="0.18" stroke-width="2"/>
    <circle cx="460" cy="460" r="246" fill="none" stroke="#ffffff" stroke-opacity="0.12" stroke-width="1.5"/>
    <text x="460" y="566" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif"
      font-size="340" fill="#ffffff" fill-opacity="0.92">${initial}</text>
  </svg>`;

  const card = await sharp(Buffer.from(svg)).png().toBuffer();
  const shadow = await sharp(shadowSvg).blur(16).png().toBuffer();
  await sharp({
    create: { width: 1024, height: 1024, channels: 4, background: IVORY },
  })
    .composite([
      { input: shadow, top: 0, left: 0 },
      { input: card, top: 52, left: 52 },
    ])
    .webp({ quality: 82, effort: 5 })
    .toFile(join(OUT_DIR, `${note.slug}.webp`));
}

async function resolveSource(note) {
  const source = imageSources[note.slug] ?? { page: note.englishName };

  if (source.kind === "graphic") {
    return { kind: "graphic" };
  }

  if (fileOverrides[note.slug]) {
    const found = await lookupCommonsFile(fileOverrides[note.slug]);
    return { kind: "photo", ...found };
  }

  if (source.search) {
    const found = await searchCommons(source.search);
    if (!found) throw new Error(`no Commons result for "${source.search}"`);
    return { kind: "photo", ...found };
  }

  const found = await lookupWikipedia(source.page ?? note.englishName);
  if (!found) {
    const fallback = await searchCommons(source.page ?? note.englishName);
    if (!fallback) throw new Error(`no Wikipedia or Commons image for "${source.page ?? note.englishName}"`);
    return { kind: "photo", ...fallback };
  }

  return {
    kind: "photo",
    imageUrl: found.imageUrl,
    fallbackUrl: null,
    fileTitle: found.fileTitle,
    descriptionUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(found.pageTitle.replace(/ /g, "_"))}`,
  };
}

async function downloadWithFallback(source) {
  try {
    return await downloadImage(source.imageUrl);
  } catch (error) {
    if (!source.fallbackUrl || source.fallbackUrl === source.imageUrl) throw error;
    return downloadImage(source.fallbackUrl);
  }
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const onlyArg = process.argv.find((arg) => arg.startsWith("--only="));
  const only = onlyArg ? new Set(onlyArg.slice("--only=".length).split(",").filter(Boolean)) : null;
  const force = process.argv.includes("--force");

  let credits = {};
  if (existsSync(CREDITS_FILE)) {
    credits = JSON.parse(await readFile(CREDITS_FILE, "utf8"));
  }

  const failures = [];
  let processed = 0;

  for (const [index, note] of notes.entries()) {
    if (only && !only.has(note.slug)) continue;

    const output = join(OUT_DIR, `${note.slug}.webp`);
    if (!force && existsSync(output) && credits[note.slug]) {
      console.log(`[${index + 1}/${notes.length}] skip ${note.slug}`);
      continue;
    }

    try {
      const source = await resolveSource(note);
      if (source.kind === "graphic") {
        await renderGraphic(note);
        credits[note.slug] = {
          author: "Scent Atlas",
          license: "Scent Atlas template",
          licenseUrl: "",
          source: "",
        };
      } else {
        const buffer = await downloadWithFallback(source);
        await renderPhoto(buffer, note.slug);
        credits[note.slug] = await getCredits(source.fileTitle, source.descriptionUrl);
      }
      processed += 1;
      console.log(
        `[${index + 1}/${notes.length}] ${note.slug} <- ${source.kind === "graphic" ? "graphic" : (source.fileTitle ?? source.imageUrl)}`,
      );
    } catch (error) {
      failures.push({ slug: note.slug, message: error.message });
      console.error(`[${index + 1}/${notes.length}] FAILED ${note.slug}: ${error.message}`);
    }

    await delay(180);
  }

  await writeFile(CREDITS_FILE, `${JSON.stringify(credits, null, 2)}\n`, "utf8");
  console.log(
    `\nprocessed=${processed} skipped=${only ? "filtered" : notes.length - processed - failures.length} failures=${failures.length}`,
  );
  if (failures.length > 0) {
    console.log(JSON.stringify(failures, null, 2));
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
