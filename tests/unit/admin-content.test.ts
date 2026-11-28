import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@backend/db";
import {
  createPerfume,
  deletePerfume,
  getAdminPerfume,
  listAdminPerfumes,
  setPerfumeStatus,
  type PerfumeFormValues,
} from "@backend/repositories/admin-perfumes";
import {
  createArticle,
  deleteArticle,
  getPublishedArticle,
  setArticleStatus,
} from "@backend/repositories/articles";
import { createBanner, deleteBanner, listActiveBanners } from "@backend/repositories/banners";
import { getAllPerfumes, getPerfumeBySlug } from "@backend/repositories/perfumes";
import { createBrand, deleteBrand, getBrandBySlug, listPublicBrands } from "@backend/repositories/taxonomy";
import { articleSchema, bannerSchema, perfumeFormSchema, splitList } from "@/modules/admin/lib/schemas";
import { bannerPlacements } from "@/modules/admin/lib/banner-placements";

beforeAll(() => {
  getDb();
});

afterAll(() => {
  const db = getDb();
  db.prepare("DELETE FROM perfumes WHERE slug LIKE 'test-%'").run();
  db.prepare("DELETE FROM articles WHERE slug LIKE 'test-%'").run();
  db.prepare("DELETE FROM banners WHERE title LIKE '%تست%'").run();
});

const draftInput = (overrides: Partial<PerfumeFormValues> = {}): PerfumeFormValues => ({
  slug: `test-perfume-${Math.random().toString(36).slice(2, 8)}`,
  name: "عطر آزمایشی",
  englishName: "Test Perfume",
  brand: "برند آزمایشی",
  englishBrand: "Test Brand",
  familyId: "woody",
  gender: "unisex",
  concentration: "edp",
  year: 2024,
  description: "این یک توضیح آزمایشی برای بررسی چرخه انتشار محتوا در پنل است.",
  topNotes: ["ترنج"],
  heartNotes: ["گل رز"],
  baseNotes: ["مشک"],
  seasons: ["spring", "fall"],
  longevity: 7,
  sillage: 6,
  perfumer: "آزمایشی",
  image: null,
  volumes: ["50", "100"],
  occasions: ["روزانه"],
  tags: ["آزمایشی"],
  seoTitle: "عنوان سئوی آزمایشی",
  seoDescription: "توضیح متای آزمایشی",
  status: "draft",
  featured: false,
  ...overrides,
});

describe("admin content workflow", () => {
  it("keeps a draft out of the public catalog until it is published", () => {
    const created = createPerfume(draftInput());
    expect(getPerfumeBySlug(created.slug)).toBeUndefined();
    expect(getAllPerfumes().some((perfume) => perfume.slug === created.slug)).toBe(false);

    const visibleInAdmin = listAdminPerfumes().find((item) => item.slug === created.slug);
    expect(visibleInAdmin?.status).toBe("draft");

    expect(setPerfumeStatus(created.slug, "published")).toBe(true);
    const published = getPerfumeBySlug(created.slug);
    expect(published?.name).toBe("عطر آزمایشی");
    expect(published?.volumes).toEqual(["50", "100"]);
    expect(published?.seoTitle).toBe("عنوان سئوی آزمایشی");

    deletePerfume(created.slug);
  });

  it("stores the full perfume form including notes, seasons and SEO", () => {
    const input = draftInput({ status: "published" });
    const created = createPerfume(input);
    const stored = getAdminPerfume(created.slug);

    expect(stored?.topNotes).toEqual(["ترنج"]);
    expect(stored?.heartNotes).toEqual(["گل رز"]);
    expect(stored?.baseNotes).toEqual(["مشک"]);
    expect(stored?.seasons).toEqual(["spring", "fall"]);
    expect(stored?.tags).toEqual(["آزمایشی"]);

    deletePerfume(created.slug);
  });

  it("publishes articles before they are reachable publicly", () => {
    const slug = `test-article-${Math.random().toString(36).slice(2, 8)}`;
    const article = createArticle({
      slug,
      title: "مقاله آزمایشی",
      excerpt: "خلاصه‌ای برای مقاله آزمایشی",
      body: "متن کامل مقاله آزمایشی که بیش از بیست حرف است.",
      coverImage: null,
      status: "draft",
    });

    expect(getPublishedArticle(slug)).toBeUndefined();
    setArticleStatus(article.id, "published");
    expect(getPublishedArticle(slug)?.title).toBe("مقاله آزمایشی");

    deleteArticle(article.id);
  });

  it("creates a brand and lists only brands that have published perfumes", () => {
    const slug = `test-brand-${Math.random().toString(36).slice(2, 8)}`;
    const created = createBrand({ slug, name: "برند آزمایشی", englishName: "Test Brand" });
    expect(created).not.toBe("taken");

    expect(getBrandBySlug(slug)?.name).toBe("برند آزمایشی");
    expect(listPublicBrands().some((brand) => brand.slug === slug)).toBe(false);
    expect(createBrand({ slug, name: "برند تکراری", englishName: "Duplicate Brand" })).toBe("taken");

    if (created !== "taken") expect(deleteBrand(created.id)).toBe("deleted");
  });

  it("only shows banners that are active and inside their date range", () => {
    const active = createBanner({
      title: "بنر تست فعال",
      imageUrl: "/api/media/test.webp",
      placement: "home-top",
    });
    const future = createBanner({
      title: "بنر تست آینده",
      imageUrl: "/api/media/test.webp",
      placement: "home-top",
      startsAt: "2999-01-01",
    });

    const detail = createBanner({
      title: "بنر صفحه عطر",
      imageUrl: "/api/media/test.webp",
      placement: "perfume-detail",
    });

    const bottom = createBanner({
      title: "بنر پایین صفحه اصلی",
      imageUrl: "/api/media/test.webp",
      placement: "home-bottom",
    });

    const visible = listActiveBanners("home-top").map((banner) => banner.id);
    expect(visible).toContain(active.id);
    expect(visible).not.toContain(future.id);
    expect(visible).not.toContain(detail.id);
    expect(listActiveBanners("perfume-detail").map((banner) => banner.id)).toContain(detail.id);
    expect(listActiveBanners("home-bottom").map((banner) => banner.id)).toContain(bottom.id);

    deleteBanner(active.id);
    deleteBanner(future.id);
    deleteBanner(detail.id);
    deleteBanner(bottom.id);
  });
});

describe("admin form schemas", () => {
  it("accepts a complete perfume payload", () => {
    const parsed = perfumeFormSchema.safeParse({
      slug: "test-slug",
      name: "عطر",
      englishName: "Perfume",
      brand: "برند",
      englishBrand: "Brand",
      familyId: "woody",
      gender: "unisex",
      concentration: "edp",
      year: 2024,
      description: "توضیح کافی برای اعتبارسنجی این فرم آزمایشی است.",
      topNotes: "ترنج",
      heartNotes: "",
      baseNotes: "",
      volumes: "50، 100",
      occasions: "",
      tags: "",
      seasons: ["spring"],
      longevity: 5,
      sillage: 5,
      perfumer: "",
      image: "",
      seoTitle: "",
      seoDescription: "",
      status: "draft",
      featured: false,
    });

    expect(parsed.success).toBe(true);
  });

  it("rejects an invalid slug and a too short description", () => {
    const parsed = perfumeFormSchema.safeParse({
      slug: "Bad Slug",
      name: "عطر",
      englishName: "Perfume",
      brand: "برند",
      englishBrand: "Brand",
      familyId: "woody",
      gender: "unisex",
      concentration: "edp",
      year: 2024,
      description: "کوتاه",
      topNotes: "",
      heartNotes: "",
      baseNotes: "",
      volumes: "",
      occasions: "",
      tags: "",
      seasons: ["spring"],
      longevity: 5,
      sillage: 5,
      perfumer: "",
      image: "",
      seoTitle: "",
      seoDescription: "",
      status: "draft",
      featured: false,
    });

    expect(parsed.success).toBe(false);
  });

  it("validates banner and article payloads", () => {
    const banner = {
      title: "بنر",
      subtitle: "مجموعه تازه رایحه‌های تابستانی",
      ctaLabel: "مشاهده عطرها",
      imageUrl: "/api/media/x.webp",
      linkUrl: "",
      placement: "home-middle",
      startsAt: "",
      endsAt: "",
      active: true,
      sortOrder: 1,
    };

    expect(bannerSchema.safeParse(banner).success).toBe(true);
    expect(bannerSchema.safeParse({ ...banner, subtitle: "", ctaLabel: "" }).success).toBe(true);
    expect(bannerSchema.safeParse({ ...banner, subtitle: "ط".repeat(141) }).success).toBe(false);
    expect(bannerSchema.safeParse({ ...banner, placement: "home-bottom" }).success).toBe(true);
    expect(bannerSchema.safeParse({ ...banner, linkUrl: "https://example.com/campaign" }).success).toBe(true);
    expect(bannerSchema.safeParse({ ...banner, linkUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(bannerSchema.safeParse({ ...banner, endsAt: "1403/01/01" }).success).toBe(false);

    for (const placement of bannerPlacements) {
      expect(bannerSchema.safeParse({ ...banner, placement: placement.value }).success).toBe(true);
    }

    expect(
      articleSchema.safeParse({
        slug: "valid-slug",
        title: "عنوان مقاله",
        excerpt: "خلاصه کافی برای مقاله",
        body: "متن مقاله باید حداقل بیست حرف داشته باشد.",
        coverImage: "",
        status: "published",
      }).success,
    ).toBe(true);
  });

  it("splits Persian and English separators into a list", () => {
    expect(splitList("ترنج، لیمو, نعناع")).toEqual(["ترنج", "لیمو", "نعناع"]);
  });
});
