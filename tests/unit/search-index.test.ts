import { describe, expect, it } from "vitest";
import { getSearchGroups, searchSite } from "@/modules/search/lib/search";
import { getSearchItems } from "@/modules/search/lib/search-index";

const items = getSearchItems();

describe("global search index", () => {
  it("returns all items as suggestions for an empty query", () => {
    const results = searchSite(items, "");
    expect(results.length).toBeGreaterThan(15);
  });

  it("finds a perfume by its Persian name", () => {
    const results = searchSite(items, "ساواج");
    expect(results.some((item) => item.href === "/perfumes/dior-sauvage")).toBe(true);
  });

  it("finds perfumes by an English name", () => {
    const results = searchSite(items, "oud wood");
    expect(results.some((item) => item.href === "/perfumes/tom-ford-oud-wood")).toBe(true);
  });

  it("finds perfumes by a note keyword", () => {
    const perfumeResults = searchSite(items, "وانیل").filter((item) => item.group === "perfumes");
    expect(perfumeResults.length).toBeGreaterThan(0);
  });

  it("finds a family by its name", () => {
    const results = searchSite(items, "گورماند");
    expect(results.some((item) => item.href === "/notes#family-gourmand")).toBe(true);
  });

  it("returns no results for a nonsense query", () => {
    expect(searchSite(items, "xyz-not-exist-۹۹")).toHaveLength(0);
  });

  it("groups results with Persian labels and perfume group first", () => {
    const groups = getSearchGroups(items, "");
    expect(groups[0]?.id).toBe("perfumes");
    expect(groups[0]?.label).toBe("عطرها");
    expect(groups[0]?.items.length).toBeGreaterThan(0);
  });
});
