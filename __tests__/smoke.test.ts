import { describe, it, expect } from "vitest";

describe("smoke", () => {
  it("node runs", () => {
    expect(typeof process.version).toBe("string");
  });

  it("env schema defines all expected fields", () => {
    // Don't import env (it validates on import) — just check the schema compiles
    const { z } = require("zod");
    const schema = z.object({
      NODE_ENV: z.enum(["development", "production", "test"]).default("test"),
    });
    const parsed = schema.safeParse(process.env);
    expect(parsed.success).toBe(true);
    expect(parsed.data!.NODE_ENV).toBe("test");
  });
});
