import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { PHOTO_MANIFEST, getApprovedPhoto } from "../lib/photo-manifest";

describe("Slice C14e: Photo Intake & Governance Manifest", () => {
  it("docs/photo-log.csv exists and contains exactly 13 photo entries", () => {
    const csvPath = path.resolve(__dirname, "../../../docs/photo-log.csv");
    expect(fs.existsSync(csvPath)).toBe(true);
    const content = fs.readFileSync(csvPath, "utf-8").trim().split("\n");
    expect(content.length).toBe(14); // Header + 13 files
  });

  it("only approved photos exist in public/photos/ (zero unknown-provenance JPEGs)", () => {
    const photosDir = path.resolve(__dirname, "../public/photos");
    expect(fs.existsSync(photosDir)).toBe(true);
    const files = fs.readdirSync(photosDir);
    
    // Only stay-twin-room.jpg and manifest.json should exist
    expect(files).toContain("stay-twin-room.jpg");
    expect(files).toContain("manifest.json");

    const jpgFiles = files.filter((f) => f.endsWith(".jpg") || f.endsWith(".jpeg"));
    expect(jpgFiles).toEqual(["stay-twin-room.jpg"]);
  });

  it("manifest.json is valid JSON and matches PHOTO_MANIFEST", () => {
    const manifestPath = path.resolve(__dirname, "../public/photos/manifest.json");
    expect(fs.existsSync(manifestPath)).toBe(true);
    const json = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    expect(json.photos.length).toBe(PHOTO_MANIFEST.length);
  });

  it("getApprovedPhoto returns valid record only for sample-stay-image", () => {
    const stayPhoto = getApprovedPhoto("sample-stay-image");
    expect(stayPhoto).not.toBeNull();
    expect(stayPhoto?.file).toBe("stay-twin-room.jpg");
    expect(stayPhoto?.credit).toBe("Morgan Lane");
    expect(stayPhoto?.licence).toBe("Unsplash License");
    expect(stayPhoto?.caption).toBe("Illustrative photo");

    // All unknown slots must return null
    expect(getApprovedPhoto("munnar-hero")).toBeNull();
    expect(getApprovedPhoto("alappuzha-card")).toBeNull();
    expect(getApprovedPhoto("kovalam-card")).toBeNull();
    expect(getApprovedPhoto("varkala-card")).toBeNull();
    expect(getApprovedPhoto("kumarakom-card")).toBeNull();
    expect(getApprovedPhoto("fort-kochi-card")).toBeNull();
    expect(getApprovedPhoto("wayanad-card")).toBeNull();
    expect(getApprovedPhoto("plain-vehicle")).toBeNull();
    expect(getApprovedPhoto("stay-second-room")).toBeNull();
  });
});
