import "server-only";
import sharp from "sharp";

export const MAX_PHOTO_BYTES = 8 * 1024 * 1024; // 8 MB

const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp"]);

export interface SanitizedPhotoResult {
  buffer: Buffer;
  contentType: "image/jpeg" | "image/png" | "image/webp";
  ext: "jpg" | "png" | "webp";
  sizeBytes: number;
  width: number | null;
  height: number | null;
}

/**
 * Validates photo size (<= 8 MB) and format (jpg, png, webp), applies EXIF orientation cleanly,
 * and re-encodes without metadata so all EXIF/GPS/location tags are stripped on the server.
 */
export async function stripPhotoExifAndValidate(inputBuffer: Buffer): Promise<SanitizedPhotoResult> {
  if (inputBuffer.byteLength === 0) {
    throw new Error("Uploaded file is empty.");
  }

  if (inputBuffer.byteLength > MAX_PHOTO_BYTES) {
    throw new Error("Photo exceeds the 8 MB maximum size limit.");
  }

  const pipeline = sharp(inputBuffer, { failOn: "error" });
  const metadata = await pipeline.metadata();

  if (!metadata.format || !ALLOWED_FORMATS.has(metadata.format)) {
    throw new Error("Only jpg, png, and webp images are supported.");
  }

  // Rotate pixels cleanly based on any existing orientation tag, then output WITHOUT .withMetadata()
  // so Sharp strips all EXIF, GPS, IPTC, and XMP headers completely.
  const oriented = sharp(inputBuffer, { failOn: "error" }).rotate();

  let outputBuffer: Buffer;
  let contentType: SanitizedPhotoResult["contentType"];
  let ext: SanitizedPhotoResult["ext"];

  if (metadata.format === "png") {
    outputBuffer = await oriented.png({ compressionLevel: 9 }).toBuffer();
    contentType = "image/png";
    ext = "png";
  } else if (metadata.format === "webp") {
    outputBuffer = await oriented.webp({ quality: 88 }).toBuffer();
    contentType = "image/webp";
    ext = "webp";
  } else {
    outputBuffer = await oriented.jpeg({ quality: 88, mozjpeg: true }).toBuffer();
    contentType = "image/jpeg";
    ext = "jpg";
  }

  if (outputBuffer.byteLength > MAX_PHOTO_BYTES) {
    throw new Error("Processed image still exceeds the 8 MB limit.");
  }

  const verifiedMeta = await sharp(outputBuffer).metadata();

  return {
    buffer: outputBuffer,
    contentType,
    ext,
    sizeBytes: outputBuffer.byteLength,
    width: verifiedMeta.width ?? null,
    height: verifiedMeta.height ?? null
  };
}
