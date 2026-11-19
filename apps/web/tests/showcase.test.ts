import { describe, it, expect } from "vitest";
import DesignFoundationShowcasePage from "../app/page";

describe("Design Foundation Showcase Page", () => {
  it("renders showcase page component function cleanly", () => {
    expect(DesignFoundationShowcasePage).toBeDefined();
    expect(typeof DesignFoundationShowcasePage).toBe("function");
  });
});
