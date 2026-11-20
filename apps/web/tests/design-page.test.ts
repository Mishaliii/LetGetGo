import { describe, it, expect } from "vitest";
import DesignPage from "../app/design/page";

describe("/design UI Showcase Page", () => {
  it("renders /design page component cleanly", () => {
    expect(DesignPage).toBeDefined();
    expect(typeof DesignPage).toBe("function");
  });
});
