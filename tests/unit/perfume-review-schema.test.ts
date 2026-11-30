import { describe, expect, it } from "vitest";
import { perfumeReviewSchema } from "@/modules/reviews/lib/schema";

const valid = {
  name: "سارا",
  rating: 4,
  comment: "رایحه‌ای گرم و ماندگار برای شب‌های سرد سال.",
};

describe("perfume review schema", () => {
  it("accepts a valid review", () => {
    expect(perfumeReviewSchema.safeParse(valid).success).toBe(true);
  });

  it("requires a rating", () => {
    const result = perfumeReviewSchema.safeParse({ ...valid, rating: 0 });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("امتیاز را انتخاب کنید");
  });

  it("rejects a rating outside 1-5", () => {
    expect(perfumeReviewSchema.safeParse({ ...valid, rating: 6 }).success).toBe(false);
    expect(perfumeReviewSchema.safeParse({ ...valid, rating: 2.5 }).success).toBe(false);
  });

  it("accepts a missing name (the session display name is used server-side)", () => {
    const withoutName = { ...valid };
    delete (withoutName as { name?: string }).name;
    expect(perfumeReviewSchema.safeParse(withoutName).success).toBe(true);
  });

  it("rejects a comment shorter than ten characters", () => {
    expect(perfumeReviewSchema.safeParse({ ...valid, comment: "کوتاه" }).success).toBe(false);
  });

  it("rejects a comment longer than six hundred characters", () => {
    expect(perfumeReviewSchema.safeParse({ ...valid, comment: "ا".repeat(601) }).success).toBe(false);
  });

  it("trims whitespace from the name and the comment", () => {
    const result = perfumeReviewSchema.parse({
      ...valid,
      name: "  سارا  ",
      comment: `  ${valid.comment}  `,
    });

    expect(result.name).toBe("سارا");
    expect(result.comment).toBe(valid.comment);
  });
});
