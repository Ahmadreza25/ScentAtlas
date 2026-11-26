import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@backend/db";
import { getAboutContent, getAboutUpdatedAt, saveAboutContent } from "@backend/repositories/site-pages";
import {
  aboutContentSchema,
  defaultAboutContent,
  parseAboutContent,
  splitParagraphs,
} from "@/modules/about/lib/content";
import { aboutPageFormSchema, joinList, toAboutContent } from "@/modules/admin/lib/schemas";

beforeAll(() => {
  getDb();
});

let previousAboutContent: string | null = null;

beforeAll(() => {
  const row = getDb().prepare("SELECT content FROM site_pages WHERE key = 'about'").get() as
    { content: string } | undefined;
  previousAboutContent = row?.content ?? null;
});

afterAll(() => {
  const db = getDb();
  if (previousAboutContent) {
    db.prepare("UPDATE site_pages SET content = ? WHERE key = 'about'").run(previousAboutContent);
  } else {
    db.prepare("DELETE FROM site_pages WHERE key = 'about'").run();
  }
});

describe("about page content", () => {
  it("keeps the default content valid against the stored schema", () => {
    expect(aboutContentSchema.safeParse(defaultAboutContent).success).toBe(true);
    expect(parseAboutContent(null)).toEqual(defaultAboutContent);
    expect(parseAboutContent("{not json")).toEqual(defaultAboutContent);
    expect(parseAboutContent(JSON.stringify({ title: "ناقص" }))).toEqual(defaultAboutContent);
  });

  it("reads back saved content and falls back when the database value is corrupt", () => {
    const edited = { ...defaultAboutContent, title: "درباره تازه", feedbackTitle: "با ما حرف بزنید" };
    saveAboutContent(edited);

    expect(getAboutContent().title).toBe("درباره تازه");
    expect(getAboutContent().feedbackTitle).toBe("با ما حرف بزنید");
    expect(getAboutUpdatedAt()).toBeTruthy();

    getDb().prepare("UPDATE site_pages SET content = ? WHERE key = 'about'").run("[]");
    expect(getAboutContent()).toEqual(defaultAboutContent);
  });

  it("converts the comma separated form fields back to arrays", () => {
    const form = {
      ...defaultAboutContent,
      currentStack: joinList(["Next.js", "React"]),
      upcomingStack: "Redis، Meilisearch",
    };

    const parsed = aboutPageFormSchema.safeParse(form);
    expect(parsed.success).toBe(true);

    if (parsed.success) {
      const content = toAboutContent(parsed.data);
      expect(content.currentStack).toEqual(["Next.js", "React"]);
      expect(content.upcomingStack).toEqual(["Redis", "Meilisearch"]);
      expect(aboutContentSchema.safeParse(content).success).toBe(true);
    }
  });

  it("splits intro paragraphs on blank lines and rejects an empty intro", () => {
    expect(splitParagraphs("پاراگراف اول\n\nپاراگراف دوم")).toEqual(["پاراگراف اول", "پاراگراف دوم"]);
    expect(aboutContentSchema.safeParse({ ...defaultAboutContent, intro: " " }).success).toBe(false);
    expect(
      aboutContentSchema.safeParse({
        ...defaultAboutContent,
        roadmap: [{ phase: "", title: "کوتاه", status: "", statusVariant: "outline", description: "کم" }],
      }).success,
    ).toBe(false);
  });
});
