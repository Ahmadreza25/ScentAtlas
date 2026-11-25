import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { getDb } from "@backend/db";
import { createFeedback, listRecentFeedback } from "@backend/repositories/feedback";
import { subscribeToNewsletter } from "@backend/repositories/newsletter";
import { getAllPerfumes } from "@backend/repositories/perfumes";
import { createReview, getReviewSummary, listReviewsByPerfume } from "@backend/repositories/reviews";
import { countSessions, deleteSession } from "@backend/repositories/sessions";
import { createSubmission, listRecentSubmissions } from "@backend/repositories/submissions";
import { findUserByEmail, findUserById, listUsers } from "@backend/repositories/users";
import {
  AuthError,
  changeUserPassword,
  getUserBySessionToken,
  hashPassword,
  loginUser,
  registerUser,
  roleForEmail,
  updateProfileName,
  verifyPassword,
} from "@backend/services/auth";
import { countUserSessions, deleteOtherUserSessions } from "@backend/repositories/sessions";

const firstPerfumeSlug = () => getAllPerfumes()[0]!.slug;

beforeAll(() => {
  getDb();
});

beforeEach(() => {
  const db = getDb();
  for (const table of [
    "sessions",
    "users",
    "reviews",
    "perfume_submissions",
    "newsletter_subscribers",
    "feedback_messages",
  ]) {
    db.exec(`DELETE FROM ${table}`);
  }
});

afterAll(() => {
  delete process.env.ADMIN_EMAILS;
});

describe("password hashing", () => {
  it("stores a salted scrypt hash and verifies the right password", async () => {
    const hash = await hashPassword("secret-pass-123");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("secret-pass-123", hash)).toBe(true);
    expect(await verifyPassword("wrong-pass", hash)).toBe(false);
  });

  it("produces a different hash for the same password", async () => {
    expect(await hashPassword("same-pass")).not.toBe(await hashPassword("same-pass"));
  });

  it("rejects malformed stored hashes", async () => {
    expect(await verifyPassword("anything", "plain-text")).toBe(false);
  });
});

describe("registration and login", () => {
  it("registers a user, normalizes the email and creates a session", async () => {
    const { user, token } = await registerUser({
      name: "  سارا  ",
      email: "  SARA@Example.com ",
      password: "secret-pass-123",
    });

    expect(user.name).toBe("سارا");
    expect(user.email).toBe("sara@example.com");
    expect(user.role).toBe("user");
    expect(getUserBySessionToken(token)?.id).toBe(user.id);
    expect(findUserByEmail("sara@example.com")?.passwordHash).toContain("scrypt$");
  });

  it("refuses duplicate emails", async () => {
    await registerUser({ name: "سارا", email: "sara@example.com", password: "secret-pass-123" });
    await expect(
      registerUser({ name: "سارا دوم", email: "SARA@example.com", password: "secret-pass-123" }),
    ).rejects.toBeInstanceOf(AuthError);
  });

  it("logs in with the right password and rejects a wrong one", async () => {
    await registerUser({ name: "سارا", email: "sara@example.com", password: "secret-pass-123" });

    await expect(loginUser({ email: "sara@example.com", password: "nope" })).rejects.toMatchObject({
      code: "INVALID_CREDENTIALS",
    });

    const { user, token } = await loginUser({ email: "SARA@example.com", password: "secret-pass-123" });
    expect(user.email).toBe("sara@example.com");
    expect(getUserBySessionToken(token)?.id).toBe(user.id);
  });

  it("does not reveal whether an unknown email exists", async () => {
    await expect(
      loginUser({ email: "nobody@example.com", password: "secret-pass-123" }),
    ).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });
  });

  it("grants the admin role through ADMIN_EMAILS and upgrades on login", async () => {
    process.env.ADMIN_EMAILS = "boss@example.com, second@example.com";
    expect(roleForEmail("BOSS@example.com")).toBe("admin");
    expect(roleForEmail("sara@example.com")).toBe("user");

    await registerUser({ name: "مدیر", email: "boss@example.com", password: "secret-pass-123" });
    expect(findUserByEmail("boss@example.com")?.role).toBe("admin");

    await registerUser({ name: "سارا", email: "sara@example.com", password: "secret-pass-123" });
    process.env.ADMIN_EMAILS = "boss@example.com, sara@example.com";
    const { user } = await loginUser({ email: "sara@example.com", password: "secret-pass-123" });
    expect(user.role).toBe("admin");
    delete process.env.ADMIN_EMAILS;
    expect(listUsers().some((item) => item.email === "sara@example.com")).toBe(true);
  });

  it("invalidates a session when it is deleted", async () => {
    const { user, token } = await registerUser({
      name: "سارا",
      email: "sara@example.com",
      password: "secret-pass-123",
    });
    expect(countSessions()).toBe(1);
    expect(getUserBySessionToken(token)?.id).toBe(user.id);
    deleteSession(token);
    expect(getUserBySessionToken(token)).toBeUndefined();
  });
});

describe("account management", () => {
  it("updates the display name", async () => {
    const { user } = await registerUser({
      name: "سارا",
      email: "sara@example.com",
      password: "secret-pass-123",
    });

    const updated = updateProfileName(user.id, "  سارا محمدی  ");
    expect(updated.name).toBe("سارا محمدی");
    expect(findUserById(user.id)?.name).toBe("سارا محمدی");
  });

  it("changes the password only after verifying the current one", async () => {
    const { user } = await registerUser({
      name: "سارا",
      email: "sara@example.com",
      password: "secret-pass-123",
    });

    await expect(
      changeUserPassword({ userId: user.id, currentPassword: "wrong-pass", newPassword: "new-pass-456" }),
    ).rejects.toMatchObject({ code: "INVALID_PASSWORD" });

    await changeUserPassword({
      userId: user.id,
      currentPassword: "secret-pass-123",
      newPassword: "new-pass-456",
    });

    await expect(loginUser({ email: "sara@example.com", password: "secret-pass-123" })).rejects.toMatchObject(
      {
        code: "INVALID_CREDENTIALS",
      },
    );
    const { user: loggedIn } = await loginUser({ email: "sara@example.com", password: "new-pass-456" });
    expect(loggedIn.id).toBe(user.id);
  });

  it("refuses to reuse the current password", async () => {
    const { user } = await registerUser({
      name: "سارا",
      email: "sara@example.com",
      password: "secret-pass-123",
    });

    await expect(
      changeUserPassword({
        userId: user.id,
        currentPassword: "secret-pass-123",
        newPassword: "secret-pass-123",
      }),
    ).rejects.toMatchObject({ code: "PASSWORD_UNCHANGED" });
  });

  it("revokes the other sessions and keeps the current one", async () => {
    const { user, token: currentToken } = await registerUser({
      name: "سارا",
      email: "sara@example.com",
      password: "secret-pass-123",
    });
    const { token: otherToken } = await loginUser({ email: "sara@example.com", password: "secret-pass-123" });

    expect(countUserSessions(user.id)).toBe(2);
    expect(deleteOtherUserSessions(user.id, currentToken)).toBe(1);
    expect(countUserSessions(user.id)).toBe(1);
    expect(getUserBySessionToken(currentToken)?.id).toBe(user.id);
    expect(getUserBySessionToken(otherToken)).toBeUndefined();
  });
});

describe("content repositories", () => {
  it("stores reviews and computes the summary", () => {
    const slug = firstPerfumeSlug();
    createReview({ perfumeSlug: slug, authorName: "سارا", rating: 5, comment: "عالی بود" });
    createReview({ perfumeSlug: slug, authorName: "علی", rating: 3, comment: "بد نبود" });

    const summary = getReviewSummary(slug);
    expect(summary.count).toBe(2);
    expect(summary.average).toBe(4);
    expect(listReviewsByPerfume(slug)).toHaveLength(2);
    expect(getReviewSummary("missing-perfume").count).toBe(0);
  });

  it("subscribes an email only once", () => {
    expect(subscribeToNewsletter("User@Example.com").created).toBe(true);
    expect(subscribeToNewsletter("user@example.com").created).toBe(false);
  });

  it("stores feedback messages", () => {
    createFeedback({ name: "سارا", rating: 4, comment: "سایت خوبی است" });
    createFeedback({ name: "علی", comment: "بدون امتیاز" });
    expect(listRecentFeedback()).toHaveLength(2);
  });

  it("stores perfume submissions with an optional photo", () => {
    createSubmission({
      name: "عود وود",
      brand: "تام فورد",
      familyId: "woody",
      gender: "unisex",
      concentration: "edp",
      releaseYear: 2007,
      description: "یک عطر چوبی گرم و خاص",
      experience: "ماندگاری خیلی خوبی روی پوست دارد",
      authorName: "سارا",
      photoUrl: "/api/uploads/photo.jpg",
    });

    const [submission] = listRecentSubmissions();
    expect(submission?.name).toBe("عود وود");
    expect(submission?.status).toBe("pending");
    expect(submission?.photoUrl).toBe("/api/uploads/photo.jpg");
  });
});
