import { describe, it, expect } from "vitest";
import { Button } from "../src/index";

describe("Button Primitive", () => {
  it("exports valid button component", () => {
    expect(Button).toBeDefined();
    expect(typeof Button).toBe("object");
  });
});
