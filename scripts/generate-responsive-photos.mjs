#!/usr/bin/env node
/**
 * Build-time responsive photo variant generator for apps/web/public/photos/.
 *
 * Generates 640 px (<= 150 KB) and 1280 px (<= 300 KB) wide JPEG variants
 * with EXIF stripped into apps/web/public/photos/_responsive/ so local photos
 * can be served directly via srcSet + unoptimized next/image without cold
 * /_next/image optimization stalls.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const PHOTOS_DIR = path.join(ROOT_DIR, "apps", "web", "public", "photos");
const OUT_DIR = path.join(PHOTOS_DIR, "_responsive");

const TARGET_SPECS = [
  { width: 640, maxBytes: 150 * 1024 },
  { width: 1280, maxBytes: 300 * 1024 }
];

function resolveSharp() {
  const sharpPath = require.resolve("sharp", {
    paths: [
      ROOT_DIR,
      path.join(ROOT_DIR, "apps", "web"),
      path.join(ROOT_DIR, "apps", "admin")
    ]
  });
  return require(sharpPath);
}

async function encodeWithinLimit(sharp, srcPath, targetWidth, maxBytes) {
  let quality = 80;
  let buffer = await sharp(srcPath)
    .rotate()
    .resize({ width: targetWidth, withoutEnlargement: true })
    .jpeg({ quality, mozjpeg: true, progressive: true })
    .toBuffer();

  while (buffer.length > maxBytes && quality > 45) {
    quality -= 5;
    buffer = await sharp(srcPath)
      .rotate()
      .resize({ width: targetWidth, withoutEnlargement: true })
      .jpeg({ quality, mozjpeg: true, progressive: true })
      .toBuffer();
  }

  return buffer;
}

async function main() {
  if (!fs.existsSync(PHOTOS_DIR)) {
    console.warn(`[generate-responsive-photos] Missing directory: ${PHOTOS_DIR}`);
    return;
  }

  const sharp = resolveSharp();
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const sourceFiles = fs
    .readdirSync(PHOTOS_DIR, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() && /\.(jpe?g|png|webp)$/i.test(entry.name)
    )
    .map((entry) => entry.name)
    .sort();

  let generatedCount = 0;
  let skippedCount = 0;

  for (const filename of sourceFiles) {
    const srcPath = path.join(PHOTOS_DIR, filename);
    const srcStat = fs.statSync(srcPath);
    const stem = filename.replace(/\.[^.]+$/, "");

    for (const spec of TARGET_SPECS) {
      const outName = `${stem}-${spec.width}w.jpg`;
      const outPath = path.join(OUT_DIR, outName);

      if (fs.existsSync(outPath)) {
        const outStat = fs.statSync(outPath);
        if (outStat.mtimeMs >= srcStat.mtimeMs && outStat.size <= spec.maxBytes) {
          skippedCount += 1;
          continue;
        }
      }

      const buf = await encodeWithinLimit(sharp, srcPath, spec.width, spec.maxBytes);
      fs.writeFileSync(outPath, buf);
      generatedCount += 1;
    }
  }

  console.log(
    `[generate-responsive-photos] Processed ${sourceFiles.length} photos (${generatedCount} generated, ${skippedCount} cached) -> ${OUT_DIR}`
  );
}

main().catch((err) => {
  console.error("[generate-responsive-photos] Failed:", err);
  process.exit(1);
});
