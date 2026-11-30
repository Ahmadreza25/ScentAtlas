import { describe, expect, it } from "vitest";
import { resolveSiteUrl } from "@/lib/site-config";

const baseEnv = { NODE_ENV: "test", VERCEL_ENV: undefined, VERCEL_URL: undefined };

describe("resolveSiteUrl", () => {
  it("uses NEXT_PUBLIC_SITE_URL when set", () => {
    expect(
      resolveSiteUrl({ env: { ...baseEnv, NEXT_PUBLIC_SITE_URL: "https://scentatlas.ir" } }),
    ).toBe("https://scentatlas.ir");
  });

  it("strips trailing slashes to avoid double slashes in canonical and sitemap URLs (#36)", () => {
    expect(
      resolveSiteUrl({ env: { ...baseEnv, NEXT_PUBLIC_SITE_URL: "https://scentatlas.ir///" } }),
    ).toBe("https://scentatlas.ir");
    expect(
      resolveSiteUrl({ env: { ...baseEnv, NEXT_PUBLIC_SITE_URL: "https://scentatlas.ir/" } }),
    ).toBe("https://scentatlas.ir");
  });

  it("falls back to the platform URL via VERCEL_URL", () => {
    expect(
      resolveSiteUrl({ env: { ...baseEnv, VERCEL_URL: "scent-atlas.vercel.app" } }),
    ).toBe("https://scent-atlas.vercel.app");
  });

  it("falls back to localhost outside a real production deployment", () => {
    expect(resolveSiteUrl({ env: { ...baseEnv } })).toBe("http://localhost:3000");
    expect(
      resolveSiteUrl({ env: { NODE_ENV: "production", VERCEL_ENV: undefined, VERCEL_URL: undefined } }),
    ).toBe("http://localhost:3000");
  });

  it("fails fast in a real production deployment without any URL (#36)", () => {
    expect(() =>
      resolveSiteUrl({ env: { NODE_ENV: "production", VERCEL_ENV: "production", VERCEL_URL: undefined } }),
    ).toThrow(/NEXT_PUBLIC_SITE_URL/);
  });

  it("rejects a malformed NEXT_PUBLIC_SITE_URL with a clear error (#36)", () => {
    expect(() =>
      resolveSiteUrl({ env: { ...baseEnv, NEXT_PUBLIC_SITE_URL: "not a url" } }),
    ).toThrow(/معتبر نیست/);
    expect(() =>
      resolveSiteUrl({ env: { ...baseEnv, NEXT_PUBLIC_SITE_URL: "ftp://scentatlas.ir" } }),
    ).toThrow(/http یا https/);
  });
});
