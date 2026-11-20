import { describe, expect, it } from "vitest";
import { concentrationLabels, genderLabels, seasonLabels, toFaDigits } from "@/lib/format";

describe("toFaDigits", () => {
  it("converts a number to Persian digits", () => {
    expect(toFaDigits(2015)).toBe("۲۰۱۵");
  });

  it("converts digits inside a mixed string", () => {
    expect(toFaDigits("EDP 2015")).toBe("EDP ۲۰۱۵");
  });
});

describe("labels", () => {
  it("maps gender keys to Persian labels", () => {
    expect(genderLabels.men).toBe("مردانه");
    expect(genderLabels.unisex).toBe("یونیسکس");
  });

  it("maps seasons and concentrations", () => {
    expect(seasonLabels.winter).toBe("زمستان");
    expect(concentrationLabels.edp).toBe("ادو پرفیوم");
  });
});
