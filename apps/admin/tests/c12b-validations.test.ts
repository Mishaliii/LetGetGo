import { describe, it, expect, vi } from "vitest";
import sharp from "sharp";

vi.mock("server-only", () => ({}));

import {
  destinationFormSchema,
  placeFormSchema,
  photoUploadMetaSchema,
  mediaModerationSchema,
  reviewModerationSchema,
  parseSignatureDishes
} from "../lib/validations/c12b";
import { MAX_PHOTO_BYTES, stripPhotoExifAndValidate } from "../lib/media-strip";

describe("C12b Admin Validations", () => {
  it("validates destinations and rejects partial coordinates", () => {
    const valid = destinationFormSchema.safeParse({
      name: "Fort Kochi",
      slug: "fort-kochi",
      name_ml: "ഫോർട്ട് കൊച്ചി",
      district: "Ernakulam",
      description: "",
      description_ml: "",
      lat: "9.9658",
      lng: "76.2421",
      status: "published"
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.description).toBeNull();
      expect(valid.data.lat).toBeCloseTo(9.9658);
    }

    const partialCoords = destinationFormSchema.safeParse({
      name: "Fort Kochi",
      slug: "fort-kochi",
      district: "Ernakulam",
      lat: "9.9658",
      lng: "",
      status: "draft"
    });
    expect(partialCoords.success).toBe(false);
  });

  it("requires verification date whenever place opening hours are provided", () => {
    const missingDate = placeFormSchema.safeParse({
      destination_id: "11111111-1111-4111-8111-111111111111",
      place_type: "food_spot",
      name: "Toddy Kitchen",
      slug: "toddy-kitchen",
      lat: 9.4981,
      lng: 76.3388,
      cuisine: "Kerala coastal",
      price_band: "INR 400 - 700",
      opening_hours: "11:00 - 22:00",
      opening_hours_verified_at: ""
    });
    expect(missingDate.success).toBe(false);

    const withDate = placeFormSchema.safeParse({
      destination_id: "11111111-1111-4111-8111-111111111111",
      place_type: "food_spot",
      name: "Toddy Kitchen",
      slug: "toddy-kitchen",
      lat: 9.4981,
      lng: 76.3388,
      cuisine: "Kerala coastal",
      signature_dishes_text: "Karimeen pollichathu, Appam",
      price_band: "INR 400 - 700",
      opening_hours: "11:00 - 22:00",
      opening_hours_verified_at: "2026-12-01"
    });
    expect(withDate.success).toBe(true);
    if (withDate.success) {
      expect(parseSignatureDishes(withDate.data.signature_dishes_text)).toEqual([
        "Karimeen pollichathu",
        "Appam"
      ]);
    }
  });

  it("enforces rights checkbox and attribution on non-own photos", () => {
    const unchecked = photoUploadMetaSchema.safeParse({
      targetType: "destination",
      targetId: "11111111-1111-4111-8111-111111111111",
      alt_text: "Chinese fishing nets at sunset",
      rights_confirmed: false,
      is_own_photo: true
    });
    expect(unchecked.success).toBe(false);

    const missingAttribution = photoUploadMetaSchema.safeParse({
      targetType: "place",
      targetId: "11111111-1111-4111-8111-111111111111",
      alt_text: "Hill view terrace",
      rights_confirmed: true,
      is_own_photo: false,
      photographer_credit: "Photographer Name",
      source_url: "",
      licence_reference: ""
    });
    expect(missingAttribution.success).toBe(false);

    const validThirdParty = photoUploadMetaSchema.safeParse({
      targetType: "place",
      targetId: "11111111-1111-4111-8111-111111111111",
      alt_text: "Hill view terrace",
      rights_confirmed: true,
      is_own_photo: false,
      photographer_credit: "Asha Nair",
      source_url: "https://unsplash.com/photos/example",
      licence_reference: "Unsplash License"
    });
    expect(validThirdParty.success).toBe(true);
  });

  it("requires a reason when rejecting/taking down media or rejecting reviews", () => {
    expect(
      mediaModerationSchema.safeParse({
        mediaId: "11111111-1111-4111-8111-111111111111",
        decision: "taken_down",
        reason: ""
      }).success
    ).toBe(false);

    expect(
      reviewModerationSchema.safeParse({
        reviewId: "11111111-1111-4111-8111-111111111111",
        decision: "rejected",
        reason: "   "
      }).success
    ).toBe(false);

    expect(
      reviewModerationSchema.safeParse({
        reviewId: "11111111-1111-4111-8111-111111111111",
        decision: "published"
      }).success
    ).toBe(true);
  });
});

describe("Server-side Photo EXIF Stripping & Limits", () => {
  it("strips all EXIF/GPS tags from an uploaded JPEG buffer", async () => {
    const dirtyJpeg = await sharp({
      create: {
        width: 32,
        height: 24,
        channels: 3,
        background: { r: 4, g: 40, b: 89 }
      }
    })
      .jpeg()
      .withExif({
        IFD0: {
          Make: "TestCamera",
          Software: "GPSLogger"
        },
        IFD3: {
          GPSLatitudeRef: "N",
          GPSLatitude: "9 58 0"
        }
      })
      .toBuffer();

    const dirtyMeta = await sharp(dirtyJpeg).metadata();
    expect(dirtyMeta.exif).toBeDefined();

    const cleaned = await stripPhotoExifAndValidate(dirtyJpeg);
    expect(cleaned.contentType).toBe("image/jpeg");
    expect(cleaned.ext).toBe("jpg");
    expect(cleaned.width).toBe(32);
    expect(cleaned.height).toBe(24);

    const cleanedMeta = await sharp(cleaned.buffer).metadata();
    expect(cleanedMeta.exif).toBeUndefined();
    expect(cleanedMeta.xmp).toBeUndefined();
    expect(cleanedMeta.iptc).toBeUndefined();
  });

  it("rejects files over 8 MB and non-image uploads", async () => {
    const oversized = Buffer.alloc(MAX_PHOTO_BYTES + 1, 0);
    await expect(stripPhotoExifAndValidate(oversized)).rejects.toThrow(/8 MB/i);

    const textPayload = Buffer.from("not an image file");
    await expect(stripPhotoExifAndValidate(textPayload)).rejects.toThrow();
  });
});
