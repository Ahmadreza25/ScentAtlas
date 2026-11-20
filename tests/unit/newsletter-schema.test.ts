import { describe, expect, it } from "vitest";
import { newsletterSchema } from "@/modules/newsletter/lib/schema";

describe("newsletter schema", () => {
  it("accepts a valid email", () => {
    const result = newsletterSchema.safeParse({ email: "user@example.com" });
    expect(result.success).toBe(true);
  });

  it("rejects an empty email", () => {
    const result = newsletterSchema.safeParse({ email: "" });
    expect(result.success).toBe(false);
  });

  it("rejects a malformed email", () => {
    const result = newsletterSchema.safeParse({ email: "not-an-email" });
    expect(result.success).toBe(false);
  });
});
