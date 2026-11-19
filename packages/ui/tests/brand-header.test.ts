import { describe, it, expect } from "vitest";
import { BrandHeader } from "../src/index";

describe("BrandHeader", () => {
  it("exports a valid component function", () => {
    expect(BrandHeader).toBeDefined();
    expect(typeof BrandHeader).toBe("function");
  });
});
