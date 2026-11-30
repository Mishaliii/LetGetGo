import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { PHOTO_MANIFEST, getApprovedPhoto } from "../lib/photo-manifest";

describe("Slice C14e / C14f: Photo Intake & Governance Manifest", () => {
  it("docs/photo-log.csv exists and contains 19 photo entries", () => {
    const csvPath = path.resolve(__dirname, "../../../docs/photo-log.csv");
    expect(fs.existsSync(csvPath)).toBe(true);
    const content = fs.readFileSync(csvPath, "utf-8").trim().split("\n");
    expect(content.length).toBe(20); // Header + 19 files
  });

  it("only approved photos exist in public/photos/ (zero unknown-provenance JPEGs)", () => {
    const photosDir = path.resolve(__dirname, "../public/photos");
    expect(fs.existsSync(photosDir)).toBe(true);
    const files = fs.readdirSync(photosDir);

    expect(files).toContain("stay-twin-room.jpg");
    expect(files).toContain("munnar-tea-stream.jpg");
    expect(files).toContain("kovalam-lighthouse-bay.jpg");
    expect(files).toContain("houseboat-sunset-silhouette.jpg");
    expect(files).toContain("houseboat-palms-canal.jpg");
    expect(files).toContain("manifest.json");

    // Strictly forbidden: non-Kerala unverified place
    expect(files).not.toContain("coast-viewpoint-unverified-place.jpg");

    const jpgFiles = files.filter((f) => f.endsWith(".jpg") || f.endsWith(".jpeg")).sort();
    expect(jpgFiles).toEqual([
      "houseboat-palms-canal.jpg",
      "houseboat-sunset-silhouette.jpg",
      "kovalam-lighthouse-bay.jpg",
      "munnar-tea-stream.jpg",
      "stay-twin-room.jpg"
    ].sort());
  });

  it("manifest.json is valid JSON and matches PHOTO_MANIFEST", () => {
    const manifestPath = path.resolve(__dirname, "../public/photos/manifest.json");
    expect(fs.existsSync(manifestPath)).toBe(true);
    const json = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    expect(json.photos.length).toBe(PHOTO_MANIFEST.length);
  });

  it("getApprovedPhoto returns valid record for approved slots and null for unknown/rejected", () => {
    const stayPhoto = getApprovedPhoto("sample-stay-image");
    expect(stayPhoto).not.toBeNull();
    expect(stayPhoto?.file).toBe("stay-twin-room.jpg");
    expect(stayPhoto?.credit).toBe("Morgan Lane");

    const munnarPhoto = getApprovedPhoto("munnar-card");
    expect(munnarPhoto).not.toBeNull();
    expect(munnarPhoto?.file).toBe("munnar-tea-stream.jpg");
    expect(munnarPhoto?.credit).toBe("Gigin Krishnan");

    const kovalamPhoto = getApprovedPhoto("kovalam-card");
    expect(kovalamPhoto).not.toBeNull();
    expect(kovalamPhoto?.file).toBe("kovalam-lighthouse-bay.jpg");
    expect(kovalamPhoto?.credit).toBe("Dream Holidays");

    const houseboatPkg = getApprovedPhoto("houseboat-package");
    expect(houseboatPkg).not.toBeNull();
    expect(houseboatPkg?.file).toBe("houseboat-sunset-silhouette.jpg");
    expect(houseboatPkg?.credit).toBe("Anil Jose Xavier");

    const kumarakomPhoto = getApprovedPhoto("kumarakom-card");
    expect(kumarakomPhoto).not.toBeNull();
    expect(kumarakomPhoto?.file).toBe("houseboat-palms-canal.jpg");
    expect(kumarakomPhoto?.credit).toBe("Abhishek Prasad");

    // Rejected / forbidden and unknown slots must return null
    expect(getApprovedPhoto("coast-viewpoint-unverified")).toBeNull();
    expect(getApprovedPhoto("munnar-hero")).toBeNull();
    expect(getApprovedPhoto("alappuzha-card")).toBeNull();
    expect(getApprovedPhoto("varkala-card")).toBeNull();
    expect(getApprovedPhoto("fort-kochi-card")).toBeNull();
    expect(getApprovedPhoto("wayanad-card")).toBeNull();
    expect(getApprovedPhoto("plain-vehicle")).toBeNull();
  });
});
