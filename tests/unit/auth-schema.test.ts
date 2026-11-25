import { describe, expect, it } from "vitest";
import { passwordChangeSchema, profileSchema } from "@/modules/auth/lib/schema";

const validPasswordChange = {
  currentPassword: "secret-pass-123",
  newPassword: "new-pass-456",
  confirmPassword: "new-pass-456",
};

describe("profile schema", () => {
  it("trims and accepts a valid display name", () => {
    expect(profileSchema.parse({ name: "  سارا محمدی  " }).name).toBe("سارا محمدی");
  });

  it("rejects names shorter than two characters", () => {
    expect(profileSchema.safeParse({ name: "س" }).success).toBe(false);
  });

  it("rejects names longer than sixty characters", () => {
    expect(profileSchema.safeParse({ name: "ا".repeat(61) }).success).toBe(false);
  });
});

describe("password change schema", () => {
  it("accepts a valid change", () => {
    expect(passwordChangeSchema.safeParse(validPasswordChange).success).toBe(true);
  });

  it("rejects a mismatched confirmation", () => {
    expect(
      passwordChangeSchema.safeParse({ ...validPasswordChange, confirmPassword: "other-pass-789" }).success,
    ).toBe(false);
  });

  it("rejects a new password shorter than eight characters", () => {
    expect(
      passwordChangeSchema.safeParse({
        currentPassword: "secret-pass-123",
        newPassword: "short",
        confirmPassword: "short",
      }).success,
    ).toBe(false);
  });

  it("rejects reusing the current password", () => {
    expect(
      passwordChangeSchema.safeParse({
        currentPassword: "secret-pass-123",
        newPassword: "secret-pass-123",
        confirmPassword: "secret-pass-123",
      }).success,
    ).toBe(false);
  });
});
