/**
 * حذف پس‌زمینهٔ عکس عطر و ساخت cutout شفاف با استاندارد کاتالوگ: بوم مربع، بطری در مرکز
 * و حدود ۸۲٪ بزرگ‌ترین ضلع بوم (مثل بقیهٔ عکس‌های `public/perfumes`).
 *
 *   node scripts/perfumes/cut-background.mjs photo.jpg --out public/perfumes/<slug>.webp
 *   node scripts/perfumes/cut-background.mjs a.jpg b.png --out-dir public/perfumes
 *
 * روش‌ها (`--mode`):
 *  - `ai` (پیش‌فرض): مدل IS-Net فقط خودِ بطری را جدا می‌کند؛ برای زمینهٔ واقعی، بطریِ هم‌رنگ
 *    زمینه و عکس‌های دارای اشیای اضافه (روبان، مُهر، جعبه) بهترین نتیجه را می‌دهد.
 *    به بستهٔ اختیاری `onnxruntime-node` نیاز دارد (`pnpm add -D onnxruntime-node`)؛ فایل مدل
 *    بار اول خودکار در `node_modules/.cache` دانلود می‌شود یا با `SCENT_ATLAS_ISNET_MODEL`
 *    مسیر دیگری بدهید.
 *  - `flood`: بدون مدل؛ پیکسل‌های هم‌رنگِ متصل به لبهٔ عکس را پس‌زمینه می‌داند. فقط برای
 *    زمینهٔ ساده و یکدست مناسب است و اشیای اضافه را حذف نمی‌کند.
 */
import { createRequire } from "node:module";
import { createWriteStream, existsSync } from "node:fs";
import { mkdir, rename } from "node:fs/promises";
import { basename, dirname, extname, join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import sharp from "sharp";

const require = createRequire(import.meta.url);

const MODEL_URL = "https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx";
const MODEL_FILE =
  process.env.SCENT_ATLAS_ISNET_MODEL ??
  join("node_modules", ".cache", "scent-atlas", "isnet-general-use.onnx");
/** عکس برای مدل مربع می‌شود و ماسک بعداً به ابعاد اصلی برمی‌گردد */
const INPUT_SIZE = 1024;

const USAGE = `استفاده:
  node scripts/perfumes/cut-background.mjs <عکس...> [--out <فایل>] [--out-dir <پوشه>]
      --mode ai|flood   روش حذف پس‌زمینه (پیش‌فرض ai)
      --size <عدد>      ضلع بوم مربع خروجی (پیش‌فرض 600)
      --fill <۰ تا ۱>   سهم بزرگ‌ترین ضلع بطری از ضلع بوم (پیش‌فرض 0.82)
      --tolerance <عدد> آستانهٔ فاصلهٔ رنگ از پس‌زمینه در روش flood (پیش‌فرض 40)
      --quality <عدد>   کیفیت WebP (پیش‌فرض 90)`;

function parseArgs(argv) {
  const options = {
    sources: [],
    mode: "ai",
    size: 600,
    fill: 0.82,
    tolerance: 40,
    quality: 90,
    outDir: "public/perfumes",
  };
  const take = (name) => {
    const value = argv[++index];
    if (value === undefined) throw new Error(`مقدار ${name} مشخص نیست`);
    return value;
  };
  let index = 0;
  for (; index < argv.length; index++) {
    const arg = argv[index];
    if (arg === "--mode") options.mode = take(arg);
    else if (arg === "--size") options.size = Number(take(arg));
    else if (arg === "--fill") options.fill = Number(take(arg));
    else if (arg === "--tolerance") options.tolerance = Number(take(arg));
    else if (arg === "--quality") options.quality = Number(take(arg));
    else if (arg === "--out") options.out = take(arg);
    else if (arg === "--out-dir") options.outDir = take(arg);
    else if (arg === "--help" || arg === "-h") options.help = true;
    else if (arg.startsWith("--")) throw new Error(`گزینهٔ ناشناخته: ${arg}`);
    else options.sources.push(arg);
  }
  return options;
}

/** خواندن عکس منبع به‌صورت RGBA در ابعاد اصلی */
async function readRgba(source) {
  const { data, info } = await sharp(source).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/** میانگین رنگ حاشیهٔ سه‌پیکسلی عکس — تقریبی از رنگ پس‌زمینه */
function backgroundColour({ data, width, height }) {
  const sums = [0, 0, 0];
  let count = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x >= 3 && y >= 3 && x < width - 3 && y < height - 3) continue;
      const offset = (y * width + x) * 4;
      for (let channel = 0; channel < 3; channel++) sums[channel] += data[offset + channel];
      count++;
    }
  }
  return sums.map((sum) => sum / count);
}

/** پیکسل‌هایی که از لبهٔ عکس از مسیر پیکسل‌های هم‌رنگ پس‌زمینه به آن‌ها می‌رسد حذف می‌شوند؛ ۲۵۵ = بطری */
function floodMask(image, tolerance) {
  const { data, width, height } = image;
  const [red, green, blue] = backgroundColour(image);
  const limit = tolerance * tolerance;
  const isBackground = (pixel) => {
    const offset = pixel * 4;
    return (
      (data[offset] - red) ** 2 + (data[offset + 1] - green) ** 2 + (data[offset + 2] - blue) ** 2 <= limit
    );
  };

  const mask = new Uint8Array(width * height).fill(255);
  const queue = new Int32Array(mask.length);
  let head = 0;
  let tail = 0;
  const visit = (pixel) => {
    if (mask[pixel] && isBackground(pixel)) {
      mask[pixel] = 0;
      queue[tail++] = pixel;
    }
  };
  for (let x = 0; x < width; x++) {
    visit(x);
    visit((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    visit(y * width);
    visit(y * width + width - 1);
  }
  for (; head < tail; head++) {
    const pixel = queue[head];
    const x = pixel % width;
    if (x > 0) visit(pixel - 1);
    if (x < width - 1) visit(pixel + 1);
    if (pixel >= width) visit(pixel - width);
    if (pixel < width * (height - 1)) visit(pixel + width);
  }
  return mask;
}

let modelPromise;

/** مدل IS-Net را یک‌بار برای همهٔ عکس‌ها بار می‌کند؛ در صورت نبود، دانلود می‌کند */
function getModel() {
  modelPromise ??= openModel().catch((error) => {
    modelPromise = undefined;
    throw error;
  });
  return modelPromise;
}

async function openModel() {
  let ort;
  try {
    ort = require("onnxruntime-node");
  } catch {
    throw new Error(
      "بستهٔ onnxruntime-node نصب نیست: `pnpm add -D onnxruntime-node` یا از `--mode flood` استفاده کنید",
    );
  }

  if (!existsSync(MODEL_FILE)) {
    console.log(`دانلود مدل IS-Net (۱۷۰ مگابایت) به ${MODEL_FILE} …`);
    const response = await fetch(MODEL_URL);
    if (!response.ok) throw new Error(`دانلود مدل ناموفق بود: HTTP ${response.status}`);
    await mkdir(dirname(MODEL_FILE), { recursive: true });
    const part = `${MODEL_FILE}.part`;
    await pipeline(Readable.fromWeb(response.body), createWriteStream(part));
    await rename(part, MODEL_FILE);
  }

  const session = await ort.InferenceSession.create(MODEL_FILE);
  return { session, Tensor: ort.Tensor };
}

/** ماسک نرم بطری با مدل IS-Net، برگردانده به ابعاد عکس اصلی؛ ۲۵۵ = بطری */
async function aiMask(image) {
  const { session, Tensor } = await getModel();
  const pixels = INPUT_SIZE * INPUT_SIZE;

  const rgb = await sharp(image.data, {
    raw: { width: image.width, height: image.height, channels: 4 },
  })
    .flatten({ background: "#ffffff" })
    .resize(INPUT_SIZE, INPUT_SIZE, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer();

  const tensor = new Float32Array(3 * pixels);
  for (let channel = 0; channel < 3; channel++) {
    for (let i = 0; i < pixels; i++) tensor[channel * pixels + i] = rgb[i * 3 + channel] / 255 - 0.5;
  }
  const output = await session.run({
    [session.inputNames[0]]: new Tensor("float32", tensor, [1, 3, INPUT_SIZE, INPUT_SIZE]),
  });
  const probabilities = output[session.outputNames[0]].data;
  const mask = Buffer.alloc(pixels);
  for (let i = 0; i < pixels; i++) mask[i] = Math.round(probabilities[i] * 255);

  return sharp(mask, { raw: { width: INPUT_SIZE, height: INPUT_SIZE, channels: 1 } })
    .resize(image.width, image.height, { fit: "fill" })
    .toColourspace("b-w")
    .raw()
    .toBuffer();
}

/**
 * فقط بزرگ‌ترین تکهٔ متصل ماسک (خود بطری و هر چیزی که به آن چسبیده) نگه داشته می‌شود؛
 * اشیای جدا از بطری — مُهر، مکعب یخ، جعبهٔ کناری — حذف می‌شوند.
 */
function keepLargestPiece(mask, { width }) {
  const labels = new Int32Array(mask.length).fill(-1);
  let largestLabel = -1;
  let largestSize = 0;
  let nextLabel = 0;
  const queue = new Int32Array(mask.length);
  for (let seed = 0; seed < mask.length; seed++) {
    if (mask[seed] < 128 || labels[seed] !== -1) continue;
    let head = 0;
    let tail = 0;
    labels[seed] = nextLabel;
    queue[tail++] = seed;
    let size = 0;
    for (; head < tail; head++) {
      const pixel = queue[head];
      size++;
      const x = pixel % width;
      const neighbours = [
        x > 0 ? pixel - 1 : -1,
        x < width - 1 ? pixel + 1 : -1,
        pixel >= width ? pixel - width : -1,
        pixel < mask.length - width ? pixel + width : -1,
      ];
      for (const neighbour of neighbours) {
        if (neighbour >= 0 && labels[neighbour] === -1 && mask[neighbour] >= 128) {
          labels[neighbour] = nextLabel;
          queue[tail++] = neighbour;
        }
      }
    }
    if (size > largestSize) {
      largestSize = size;
      largestLabel = nextLabel;
    }
    nextLabel++;
  }

  let removed = 0;
  for (let pixel = 0; pixel < mask.length; pixel++) {
    if (mask[pixel] >= 128 && labels[pixel] !== largestLabel) {
      mask[pixel] = 0;
      removed++;
    }
  }
  if (removed > 0) console.log(`حذف ${removed} پیکسل متعلق به اشیای جدا از بطری`);
}

/**
 * جمع‌کردن لبهٔ ماسک تا هالهٔ رنگ پس‌زمینه روی کارت‌های تیره دیده نشود:
 * در روش `ai` مقادیر میانی سخت‌تر می‌شوند و در روش `flood` یک پیکسل از بطری کنده می‌شود.
 */
function softenMask(mask, image, mode) {
  const steps = sharp(mask, {
    raw: { width: image.width, height: image.height, channels: 1 },
  });
  // معادل float نسخهٔ rembg (2a - 0.7) روی مقادیر ۸ بیتی
  if (mode === "ai") steps.linear(2, -178.5);
  else steps.erode();
  return steps.blur(0.6).toColourspace("b-w").raw().toBuffer();
}

/** کوچک‌ترین کادر بطری؛ سطرها و ستون‌هایی با چند پیکسل پرشمار محسوب نمی‌شوند */
function contentBox(mask, width, height) {
  const rows = new Uint32Array(height);
  const columns = new Uint32Array(width);
  for (let pixel = 0; pixel < mask.length; pixel++) {
    if (mask[pixel] < 128) continue;
    rows[(pixel / width) | 0]++;
    columns[pixel % width]++;
  }
  const at = (counts, from, step) => {
    for (let i = from; i >= 0 && i < counts.length; i += step) if (counts[i] >= 3) return i;
    return -1;
  };
  const top = at(rows, 0, 1);
  const bottom = at(rows, height - 1, -1);
  const left = at(columns, 0, 1);
  const right = at(columns, width - 1, -1);
  return top < 0 ? null : { left, top, width: right - left + 1, height: bottom - top + 1 };
}

/** برش بطری، نشاندن آن در مرکز بوم مربع و ذخیرهٔ WebP شفاف */
async function writeCutout(image, mask, out, { size, fill, quality }) {
  const box = contentBox(mask, image.width, image.height);
  if (!box) throw new Error("بطری در عکس پیدا نشد");

  const scale = (size * fill) / Math.max(box.width, box.height);
  const width = Math.max(1, Math.round(box.width * scale));
  const height = Math.max(1, Math.round(box.height * scale));
  const padding = (inner) => Math.floor((size - inner) / 2);

  const rgba = Buffer.from(image.data);
  for (let i = 0; i < mask.length; i++) rgba[i * 4 + 3] = mask[i];

  await mkdir(dirname(out), { recursive: true });
  await sharp(rgba, { raw: { width: image.width, height: image.height, channels: 4 } })
    .extract(box)
    .resize(width, height, { fit: "fill" })
    .extend({
      top: padding(height),
      bottom: size - height - padding(height),
      left: padding(width),
      right: size - width - padding(width),
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .webp({ quality, alphaQuality: 100, effort: 6 })
    .toFile(out);
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log(USAGE);
    return 0;
  }
  if (options.sources.length === 0) {
    console.error(USAGE);
    return 1;
  }
  if (!["ai", "flood"].includes(options.mode)) throw new Error(`روش نامعتبر: ${options.mode}`);
  if (options.sources.length > 1 && options.out) {
    throw new Error("برای چند عکس منبع به‌جای --out از --out-dir استفاده کنید");
  }

  for (const source of options.sources) {
    const out = options.out ?? join(options.outDir, `${basename(source, extname(source))}.webp`);
    const image = await readRgba(source);
    const mask = options.mode === "ai" ? await aiMask(image) : floodMask(image, options.tolerance);
    if (options.mode === "ai") keepLargestPiece(mask, image);
    await writeCutout(image, await softenMask(mask, image, options.mode), out, options);
    console.log(`${source} -> ${out}`);
  }
  return 0;
}

main()
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
