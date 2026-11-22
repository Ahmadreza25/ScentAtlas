import { describe, expect, it } from "vitest";
import { feedbackSchema } from "@/modules/feedback/lib/schema";

const valid = { name: "سارا", comment: "تجربه خوبی با این سایت داشتم" };

describe("feedback schema", () => {
  it("accepts a valid submission", () => {
    expect(feedbackSchema.safeParse({ ...valid, rating: 5 }).success).toBe(true);
  });

  it("accepts a submission without a rating", () => {
    expect(feedbackSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects a name shorter than two characters", () => {
    expect(feedbackSchema.safeParse({ ...valid, name: "س" }).success).toBe(false);
  });

  it("rejects a comment shorter than ten characters", () => {
    expect(feedbackSchema.safeParse({ ...valid, comment: "کوتاه" }).success).toBe(false);
  });

  it("rejects a rating outside 1-5", () => {
    expect(feedbackSchema.safeParse({ ...valid, rating: 0 }).success).toBe(false);
    expect(feedbackSchema.safeParse({ ...valid, rating: 6 }).success).toBe(false);
  });

  it("trims whitespace from the name and the comment", () => {
    const result = feedbackSchema.parse({ name: "  سارا  ", comment: "  تجربه خوبی داشتم  " });
    expect(result.name).toBe("سارا");
    expect(result.comment).toBe("تجربه خوبی داشتم");
  });
});
