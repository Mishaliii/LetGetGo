import { describe, it, expect } from "vitest";
import { Input, Select, ValidationError } from "../src/index";

describe("Form Controls Primitives", () => {
  it("exports Input, Select, and ValidationError components", () => {
    expect(Input).toBeDefined();
    expect(Select).toBeDefined();
    expect(ValidationError).toBeDefined();
  });
});
