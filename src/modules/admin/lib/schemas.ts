import { z } from "zod";
import { concentrationLabels, genderLabels, seasonLabels } from "@/lib/format";
import { aboutContentSchema, type AboutContent } from "@/modules/about/lib/content";
import { fragranceFamilies } from "@/modules/notes/data/families";
import type { Concentration, PerfumeGender, Season } from "@/types/common";

const familyIds = fragranceFamilies.map((family) => family.id) as [string, ...string[]];
const genderIds = Object.keys(genderLabels) as [PerfumeGender, ...PerfumeGender[]];
const concentrationIds = Object.keys(concentrationLabels) as [Concentration, ...Concentration[]];
const seasonIds = Object.keys(seasonLabels) as [Season, ...Season[]];

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** فیلد متنی آزاد که خالی‌بودنش مجاز است */
const optionalText = (max: number) => z.string().trim().max(max, "مقدار واردشده بیش از حد طولانی است");

/** لینک بنر: مسیر داخلی (با /) یا نشانی کامل http(s)؛ جلوگیری از جاوااسکریپت و پروتکل‌های ناامن */
const safeBannerLink = optionalText(300).refine(
  (value) =>
    value === "" || (value.startsWith("/") && !value.startsWith("//")) || /^https?:\/\/[^\s]+$/i.test(value),
  "لینک باید مسیر داخلی (مثل /perfumes) یا نشانی کامل http(s) باشد",
);

/** تاریخ بنر به شکل YYYY-MM-DD یا خالی */
const bannerDate = optionalText(10).refine(
  (value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value),
  "تاریخ باید به شکل YYYY-MM-DD باشد",
);

/** فرم کامل «اطلاعات هر عطر» در پنل مدیریت */
export const perfumeFormSchema = z.object({
  slug: z
    .string()
    .trim()
    .max(80, "اسلاگ بیش از حد طولانی است")
    .refine((value) => value === "" || slugPattern.test(value), "اسلاگ فقط حروف لاتین کوچک، عدد و خط تیره"),
  name: z.string().trim().min(2, "نام عطر باید حداقل ۲ حرف باشد").max(80, "نام عطر حداکثر ۸۰ حرف"),
  englishName: z.string().trim().min(2, "نام انگلیسی الزامی است").max(120, "نام انگلیسی حداکثر ۱۲۰ حرف"),
  brand: z.string().trim().min(2, "نام برند باید حداقل ۲ حرف باشد").max(60, "نام برند حداکثر ۶۰ حرف"),
  englishBrand: z
    .string()
    .trim()
    .min(2, "نام انگلیسی برند الزامی است")
    .max(80, "نام برند انگلیسی حداکثر ۸۰ حرف"),
  familyId: z.enum(familyIds, { error: "خانواده رایحه را انتخاب کنید" }),
  gender: z.enum(genderIds, { error: "جنسیت را انتخاب کنید" }),
  concentration: z.enum(concentrationIds, { error: "غلظت را انتخاب کنید" }),
  year: z
    .number({ error: "سال عرضه را وارد کنید" })
    .int("سال باید عدد صحیح باشد")
    .min(1900, "سال بین ۱۹۰۰ تا ۲۱۰۰")
    .max(2100, "سال بین ۱۹۰۰ تا ۲۱۰۰"),
  description: z
    .string()
    .trim()
    .min(20, "توضیحات باید حداقل ۲۰ حرف باشد")
    .max(2000, "توضیحات حداکثر ۲۰۰۰ حرف"),
  topNotes: optionalText(500),
  heartNotes: optionalText(500),
  baseNotes: optionalText(500),
  volumes: optionalText(160),
  occasions: optionalText(300),
  tags: optionalText(300),
  seasons: z.array(z.enum(seasonIds)).min(1, "حداقل یک فصل انتخاب کنید"),
  longevity: z.number({ error: "عددی بین ۱ تا ۱۰" }).int().min(1, "بین ۱ تا ۱۰").max(10, "بین ۱ تا ۱۰"),
  sillage: z.number({ error: "عددی بین ۱ تا ۱۰" }).int().min(1, "بین ۱ تا ۱۰").max(10, "بین ۱ تا ۱۰"),
  perfumer: optionalText(80),
  image: optionalText(300),
  seoTitle: optionalText(70),
  seoDescription: optionalText(160),
  status: z.enum(["draft", "published"]),
  featured: z.boolean(),
});

export type PerfumeFormInput = z.infer<typeof perfumeFormSchema>;

/** بنر تبلیغاتی صفحه اصلی */
export const bannerSchema = z.object({
  title: z.string().trim().min(2, "عنوان بنر حداقل ۲ حرف").max(80, "عنوان حداکثر ۸۰ حرف"),
  /** زیرعنوان اختیاری که روی تصویر بنر نمایش داده می‌شود */
  subtitle: optionalText(140),
  /** برچسب فراخوان اختیاری (متن دکمه روی بنر) */
  ctaLabel: optionalText(30),
  imageUrl: z.string().trim().min(1, "تصویر بنر را انتخاب کنید").max(300, "آدرس تصویر بیش از حد طولانی است"),
  linkUrl: safeBannerLink,
  placement: z.enum([
    "home-top",
    "home-middle",
    "home-bottom",
    "perfumes-top",
    "perfume-detail",
    "articles-top",
    "article-detail",
  ]),
  startsAt: bannerDate,
  endsAt: bannerDate,
  active: z.boolean(),
  sortOrder: z
    .number({ error: "ترتیب را عددی وارد کنید" })
    .int()
    .min(0, "ترتیب نمی‌تواند منفی باشد")
    .max(999),
});

export type BannerFormInput = z.infer<typeof bannerSchema>;

/** مقاله بخش «صفحات و محتوا» */
export const articleSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, "اسلاگ مقاله الزامی است")
    .max(80, "اسلاگ حداکثر ۸۰ حرف")
    .regex(slugPattern, "اسلاگ فقط حروف لاتین کوچک، عدد و خط تیره"),
  title: z.string().trim().min(3, "عنوان مقاله حداقل ۳ حرف").max(120, "عنوان حداکثر ۱۲۰ حرف"),
  excerpt: z.string().trim().min(10, "خلاصه مقاله حداقل ۱۰ حرف").max(300, "خلاصه حداکثر ۳۰۰ حرف"),
  body: z.string().trim().min(20, "متن مقاله حداقل ۲۰ حرف").max(20000, "متن مقاله بیش از حد طولانی است"),
  coverImage: optionalText(300),
  status: z.enum(["draft", "published"]),
});

export type ArticleFormInput = z.infer<typeof articleSchema>;

/** تغییر نقش کاربر از بخش «کاربران و دسترسی‌ها» */
export const userRoleSchema = z.object({
  role: z.enum(["user", "admin"]),
});

/** تغییر نام برند در بخش «دسته‌ها و ویژگی‌ها» */
export const brandSchema = z.object({
  name: z.string().trim().min(2, "نام برند حداقل ۲ حرف").max(60, "نام برند حداکثر ۶۰ حرف"),
  englishName: z.string().trim().min(2, "نام انگلیسی برند الزامی است").max(80, "حداکثر ۸۰ حرف"),
});

export type BrandFormInput = z.infer<typeof brandSchema>;

/** ساخت برند جدید از بخش «برندها» در پنل مدیریت */
export const brandCreateSchema = brandSchema.extend({
  slug: z
    .string()
    .trim()
    .min(1, "اسلاگ برند الزامی است")
    .max(60, "اسلاگ حداکثر ۶۰ حرف")
    .regex(slugPattern, "اسلاگ فقط حروف لاتین کوچک، عدد و خط تیره"),
});

export type BrandCreateInput = z.infer<typeof brandCreateSchema>;

/**
 * فرم ویرایش صفحه «درباره ما»؛ فهرست فناوری‌ها در فرم به شکل متن جداشده با ویرگول
 * نگه داشته می‌شود و پیش از ارسال به آرایه تبدیل می‌شود.
 */
export const aboutPageFormSchema = aboutContentSchema
  .omit({ currentStack: true, upcomingStack: true })
  .extend({
    currentStack: z.string().trim().max(1000, "فهرست فناوری‌ها بیش از حد طولانی است"),
    upcomingStack: z.string().trim().max(1000, "فهرست فناوری‌ها بیش از حد طولانی است"),
  });

export type AboutPageFormInput = z.infer<typeof aboutPageFormSchema>;

/** تبدیل مقادیر فرم درباره ما به محتوای ساختاریافته برای ذخیره در دیتابیس */
export function toAboutContent(values: AboutPageFormInput): AboutContent {
  return {
    ...values,
    currentStack: splitList(values.currentStack),
    upcomingStack: splitList(values.upcomingStack),
  };
}

/** تبدیل فیلد متنی جداشده با ویرگول به آرایه */
export function splitList(value: string): string[] {
  return value
    .split(/[,،\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

/** آرایه به رشته برای نمایش در فرم */
export function joinList(list: string[]): string {
  return list.join("، ");
}
