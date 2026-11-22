import { describe, expect, it } from "vitest";
import {
  MAX_PHOTO_BYTES,
  perfumeSubmissionSchema,
  validatePhoto,
} from "@/modules/perfume-submissions/lib/schema";

const valid = {
  name: "عود وود",
  brand: "تام فورد",
  familyId: "woody",
  gender: "unisex",
  concentration: "edp",
  year: "2015",
  description: "رایحه‌ای گرم و چوبی با عود و صندل که برای شب‌های سرد سال مناسب است.",
  experience: "روی پوست من حدود هشت ساعت ماندگاری داشت و پراکندگی‌اش متوسط بود.",
  authorName: "سارا",
};

describe("perfume submission schema", () => {
  it("accepts a complete submission", () => {
    expect(perfumeSubmissionSchema.safeParse(valid).success).toBe(true);
  });

  it("accepts an empty year and an empty author name", () => {
    expect(perfumeSubmissionSchema.safeParse({ ...valid, year: "", authorName: "" }).success).toBe(true);
  });

  it("rejects a year that is not four digits", () => {
    expect(perfumeSubmissionSchema.safeParse({ ...valid, year: "20" }).success).toBe(false);
    expect(perfumeSubmissionSchema.safeParse({ ...valid, year: "۲۰۲۰" }).success).toBe(false);
  });

  it("rejects short name, brand, description and experience", () => {
    expect(perfumeSubmissionSchema.safeParse({ ...valid, name: "ع" }).success).toBe(false);
    expect(perfumeSubmissionSchema.safeParse({ ...valid, brand: "ت" }).success).toBe(false);
    expect(perfumeSubmissionSchema.safeParse({ ...valid, description: "کوتاه" }).success).toBe(false);
    expect(perfumeSubmissionSchema.safeParse({ ...valid, experience: "خیلی کوتاه" }).success).toBe(false);
  });

  it("rejects unknown family, gender and concentration values", () => {
    expect(perfumeSubmissionSchema.safeParse({ ...valid, familyId: "unknown" }).success).toBe(false);
    expect(perfumeSubmissionSchema.safeParse({ ...valid, gender: "kids" }).success).toBe(false);
    expect(perfumeSubmissionSchema.safeParse({ ...valid, concentration: "solid" }).success).toBe(false);
  });

  it("trims whitespace from text fields", () => {
    const result = perfumeSubmissionSchema.parse({
      ...valid,
      name: "  عود وود  ",
      brand: "  تام فورد  ",
      description: `  ${valid.description}  `,
      experience: `  ${valid.experience}  `,
    });

    expect(result.name).toBe("عود وود");
    expect(result.brand).toBe("تام فورد");
    expect(result.description).toBe(valid.description);
    expect(result.experience).toBe(valid.experience);
  });
});

describe("validatePhoto", () => {
  it("accepts a small JPEG image", () => {
    const file = new File(["x"], "perfume.jpg", { type: "image/jpeg" });
    expect(validatePhoto(file)).toBeNull();
  });

  it("rejects a non-image file", () => {
    const file = new File(["x"], "notes.pdf", { type: "application/pdf" });
    expect(validatePhoto(file)).toBe("فقط عکس با فرمت JPG، PNG، WebP یا AVIF مجاز است");
  });

  it("rejects an image larger than five megabytes", () => {
    const file = new File([new Uint8Array(MAX_PHOTO_BYTES + 1)], "big.png", { type: "image/png" });
    expect(validatePhoto(file)).toBe("حجم عکس نباید بیشتر از ۵ مگابایت باشد");
  });
});
