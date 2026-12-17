import { describe, expect, it } from "vitest";
import { authHref, safeNextPath } from "@/modules/auth/lib/next-path";

describe("auth next path", () => {
  it("keeps internal next paths and rejects external ones", () => {
    expect(safeNextPath("/perfumes/share")).toBe("/perfumes/share");
    expect(safeNextPath("/account?tab=likes")).toBe("/account?tab=likes");
    expect(safeNextPath(undefined)).toBe("/");
    expect(safeNextPath("")).toBe("/");
    expect(safeNextPath("https://example.com")).toBe("/");
    expect(safeNextPath("//example.com")).toBe("/");
    expect(safeNextPath("/\\example.com")).toBe("/");
  });

  it("preserves next in links between login and register only when needed", () => {
    expect(authHref("/register", "/")).toBe("/register");
    expect(authHref("/login", "/")).toBe("/login");
    expect(authHref("/register", "/perfumes/share")).toBe("/register?next=%2Fperfumes%2Fshare");
    expect(authHref("/login", "/account?tab=likes")).toBe("/login?next=%2Faccount%3Ftab%3Dlikes");
  });
});
