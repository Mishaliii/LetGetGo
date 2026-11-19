import { describe, it, expect } from "vitest";
import { HairlineDivider, EditorialRow, Navigation, Footer, WhatsAppButton } from "../src/index";

describe("Editorial Layout Primitives", () => {
  it("exports HairlineDivider, EditorialRow, Navigation, Footer, and WhatsAppButton", () => {
    expect(HairlineDivider).toBeDefined();
    expect(EditorialRow).toBeDefined();
    expect(Navigation).toBeDefined();
    expect(Footer).toBeDefined();
    expect(WhatsAppButton).toBeDefined();
  });
});
