import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { PHOTO_MANIFEST, getApprovedPhoto, getApprovedPhotoByPath, getPhotoAttribution } from "../lib/photo-manifest";
import { SAMPLE_PACKAGE_CARDS, DEMO_STAYS_CATALOG } from "@letgetgo/db";

describe("Slice C14e / C14f / C14h: Photo Intake & Governance Manifest", () => {
  it("docs/photo-log.csv exists and logs every public photo with verified Unsplash/Wikimedia/Pexels provenance", () => {
    const csvPath = path.resolve(__dirname, "../../../docs/photo-log.csv");
    expect(fs.existsSync(csvPath)).toBe(true);
    const lines = fs.readFileSync(csvPath, "utf-8").trim().split(/\r?\n/);
    expect(lines.length).toBeGreaterThanOrEqual(40);

    const photosDir = path.resolve(__dirname, "../public/photos");
    const jpgFiles = fs.readdirSync(photosDir).filter((f) => f.endsWith(".jpg") || f.endsWith(".jpeg"));

    for (const file of jpgFiles) {
      const matchingRow = lines.find((line) => line.startsWith(`${file},`));
      expect(matchingRow, `Missing photo-log.csv row for ${file}`).toBeDefined();
      expect(
        matchingRow?.includes("https://unsplash.com/photos/") ||
          matchingRow?.includes("https://commons.wikimedia.org/wiki/") ||
          matchingRow?.includes("https://www.pexels.com/photo/")
      ).toBe(true);
      expect(
        /Unsplash License|CC0|CC BY-SA 3\.0|CC BY-SA 4\.0|CC BY 3\.0|CC BY 4\.0|Public domain|Pexels License/.test(
          matchingRow || ""
        )
      ).toBe(true);
      expect(matchingRow?.toLowerCase()).not.toContain(",unknown,");
    }
  });

  it("only approved verified photos exist in public/photos/ (zero unknown-provenance JPEGs)", () => {
    const photosDir = path.resolve(__dirname, "../public/photos");
    expect(fs.existsSync(photosDir)).toBe(true);
    const files = fs.readdirSync(photosDir);

    expect(files).toContain("manifest.json");
    expect(files).not.toContain("coast-viewpoint-unverified-place.jpg");
    expect(files).not.toContain("alappuzha-houseboat-canoe.jpg");
    expect(files).not.toContain("wayanad-misty-ghat-road.jpg");

    const jpgFiles = files.filter((f) => f.endsWith(".jpg") || f.endsWith(".jpeg")).sort();
    expect(jpgFiles.length).toBe(39);

    const manifestFiles = PHOTO_MANIFEST.map((p) => p.file).sort();
    expect(jpgFiles).toEqual(manifestFiles);
  });

  it("manifest.json contains zero unknown or unapproved placeholder entries and meets category minimums", () => {
    const manifestPath = path.resolve(__dirname, "../public/photos/manifest.json");
    expect(fs.existsSync(manifestPath)).toBe(true);
    const json = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    expect(json.photos.length).toBe(PHOTO_MANIFEST.length);
    expect(PHOTO_MANIFEST.every((p) => p.is_approved && Boolean(p.file) && Boolean(p.path))).toBe(true);

    // Verify category quotas
    const files = PHOTO_MANIFEST.map((p) => p.file || "");
    expect(files.filter((f) => f.startsWith("alappuzha-")).length).toBeGreaterThanOrEqual(2);
    expect(files.filter((f) => f.startsWith("kumarakom-")).length).toBeGreaterThanOrEqual(4);
    expect(files.filter((f) => f.includes("kochi")).length).toBeGreaterThanOrEqual(4);
    expect(files.filter((f) => f.startsWith("varkala-")).length).toBeGreaterThanOrEqual(4);
    expect(files.filter((f) => f.startsWith("wayanad-")).length).toBeGreaterThanOrEqual(4);
    expect(files.filter((f) => f.startsWith("munnar-")).length).toBeGreaterThanOrEqual(4);
    expect(files.filter((f) => f.startsWith("kovalam-")).length).toBeGreaterThanOrEqual(3);
    expect(files.filter((f) => f.startsWith("stay-")).length).toBeGreaterThanOrEqual(8);
    expect(files.filter((f) => f.startsWith("car-")).length).toBeGreaterThanOrEqual(4);
    expect(files.filter((f) => f.startsWith("houseboat-")).length).toBeGreaterThanOrEqual(2);
  });

  it("getApprovedPhoto and getApprovedPhotoByPath resolve verified records cleanly", () => {
    expect(getApprovedPhoto("sample-stay-image")?.file).toBe("stay-twin-room.jpg");
    expect(getApprovedPhoto("munnar-card")?.file).toBe("munnar-tea-stream.jpg");
    expect(getApprovedPhoto("kovalam-card")?.file).toBe("kovalam-lighthouse-bay.jpg");
    expect(getApprovedPhoto("alappuzha-card")?.file).toBe("alappuzha-palm-canal.jpg");
    expect(getApprovedPhoto("kumarakom-card")?.file).toBe("kumarakom-lake-houseboat.jpg");
    expect(getApprovedPhoto("kochi-card")?.file).toBe("kochi-fishing-nets.jpg");
    expect(getApprovedPhoto("fort-kochi-card")?.file).toBe("fort-kochi-church.jpg");
    expect(getApprovedPhoto("varkala-card")?.file).toBe("varkala-beach-waves.jpg");
    expect(getApprovedPhoto("wayanad-card")?.file).toBe("wayanad-mist-forest.jpg");
    expect(getApprovedPhoto("car-sedan")?.file).toBe("car-winding-road.jpg");
    expect(getApprovedPhoto("houseboat-package")?.file).toBe("houseboat-sunset-silhouette.jpg");

    expect(getApprovedPhotoByPath("/photos/stay-villa-pool.jpg")?.credit).toBe("Pepita Martasya");
    expect(getApprovedPhoto("coast-viewpoint-unverified")).toBeNull();
  });

  it("D6b: every manifest entry and every demo seed photo path (packages, stays, transfers) exists on disk cleanly", () => {
    const publicDir = path.resolve(__dirname, "../public");

    for (const entry of PHOTO_MANIFEST) {
      expect(entry.path, `Missing path for manifest slot ${entry.slot}`).toBeTruthy();
      const diskPath = path.join(publicDir, entry.path!.replace(/^\//, ""));
      expect(fs.existsSync(diskPath), `Missing manifest photo file on disk: ${entry.path}`).toBe(true);
      const sizeBytes = fs.statSync(diskPath).size;
      expect(sizeBytes, `Empty manifest photo file: ${entry.path}`).toBeGreaterThan(1024);
      expect(sizeBytes, `Photo >= 300 KB: ${entry.path}`).toBeLessThan(300 * 1024);
      expect(entry.dimensions?.width ?? 0, `Width > 1600px: ${entry.path}`).toBeLessThanOrEqual(1600);

      // Verify JPEG header and zero EXIF APP1 markers (0xFFE1 + "Exif")
      const buf = fs.readFileSync(diskPath);
      expect(buf[0]).toBe(0xff);
      expect(buf[1]).toBe(0xd8);
      expect(buf.includes(Buffer.from("Exif\0\0")), `EXIF metadata found in ${entry.path}`).toBe(false);

      if (entry.licence && /^cc\s*by/i.test(entry.licence)) {
        const attr = getPhotoAttribution(entry);
        expect(attr, `Missing CC attribution for ${entry.file}`).toContain(entry.credit || "");
        expect(attr).toContain(entry.licence);
      }
    }

    // Check imported seed arrays directly
    for (const pkg of SAMPLE_PACKAGE_CARDS) {
      expect(pkg.imageUrl, `Missing imageUrl for package ${pkg.id}`).toBeTruthy();
      const diskPath = path.join(publicDir, pkg.imageUrl!.replace(/^\//, ""));
      expect(fs.existsSync(diskPath), `Missing package photo on disk: ${pkg.imageUrl}`).toBe(true);
      expect(getApprovedPhotoByPath(pkg.imageUrl), `Package photo not approved in manifest: ${pkg.imageUrl}`).not.toBeNull();
    }

    for (const stay of DEMO_STAYS_CATALOG) {
      const heroDisk = path.join(publicDir, stay.heroImage.replace(/^\//, ""));
      expect(fs.existsSync(heroDisk), `Missing stay heroImage on disk: ${stay.heroImage}`).toBe(true);
      if (stay.heroImage.startsWith("/photos/")) {
        expect(getApprovedPhotoByPath(stay.heroImage), `Stay heroImage not approved: ${stay.heroImage}`).not.toBeNull();
      }
      for (const m of stay.media) {
        const mediaDisk = path.join(publicDir, m.url.replace(/^\//, ""));
        expect(fs.existsSync(mediaDisk), `Missing stay media on disk: ${m.url}`).toBe(true);
      }
    }

    // Scan raw demo seed source files (packages.ts, stays.ts, transfers.ts) for any /photos/ or /images/ references
    const seedFiles = [
      path.resolve(__dirname, "../../../packages/db/src/seed/demo/packages.ts"),
      path.resolve(__dirname, "../../../packages/db/src/seed/demo/stays.ts"),
      path.resolve(__dirname, "../../../packages/db/src/seed/demo/transfers.ts")
    ];
    for (const seedFile of seedFiles) {
      expect(fs.existsSync(seedFile)).toBe(true);
      const source = fs.readFileSync(seedFile, "utf-8");
      const assetRefs = source.match(/\/(?:photos|images)\/[a-z0-9\-_/.]+\.(?:jpg|jpeg|png|webp|svg)/gi) || [];
      for (const ref of assetRefs) {
        const refDisk = path.join(publicDir, ref.replace(/^\//, ""));
        expect(fs.existsSync(refDisk), `Missing asset referenced in ${path.basename(seedFile)}: ${ref}`).toBe(true);
        if (ref.startsWith("/photos/")) {
          expect(getApprovedPhotoByPath(ref), `Seed asset not approved in manifest: ${ref}`).not.toBeNull();
        }
      }
    }
  });
});
