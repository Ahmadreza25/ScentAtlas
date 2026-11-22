import { z } from "zod";
import { concentrationLabels, genderLabels } from "@/lib/format";
import { fragranceFamilies } from "@/modules/notes/data/families";
import type { Concentration, PerfumeGender } from "@/types/common";

/** شناسه‌های مجاز از منابع مشترک سایت ساخته می‌شوند تا لیست تکراری نشود */
const familyIds = fragranceFamilies.map((family) => family.id) as [
  (typeof fragranceFamilies)[number]["id"],
  ...(typeof fragranceFamilies)[number]["id"][],
];
const genderIds = Object.keys(genderLabels) as [PerfumeGender, ...PerfumeGender[]];
const concentrationIds = Object.keys(concentrationLabels) as [Concentration, ...Concentration[]];

/** حداکثر حجم عکس: ۵ مگابایت */
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export const ACCEPTED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;

/**
 * اعتبارسنجی معرفی عطر توسط کاربر.
 * فایل عکس در اسکیما نیست؛ چون قابل سریال‌سازی نیست و جداگانه با `validatePhoto` بررسی می‌شود.
 */
export const perfumeSubmissionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "نام عطر باید حداقل ۲ حرف باشد")
    .max(60, "نام عطر نمی‌تواند بیشتر از ۶۰ حرف باشد"),
  brand: z
    .string()
    .trim()
    .min(2, "نام برند باید حداقل ۲ حرف باشد")
    .max(60, "نام برند نمی‌تواند بیشتر از ۶۰ حرف باشد"),
  familyId: z.enum(familyIds, { error: "خانواده رایحه را انتخاب کنید" }),
  gender: z.enum(genderIds, { error: "جنسیت عطر را انتخاب کنید" }),
  concentration: z.enum(concentrationIds, { error: "غلظت عطر را انتخاب کنید" }),
  year: z
    .string()
    .trim()
    .refine((value) => value === "" || /^\d{4}$/.test(value), "سال عرضه را به‌صورت چهار رقم بنویسید")
    .optional(),
  description: z
    .string()
    .trim()
    .min(20, "توضیحات عطر باید حداقل ۲۰ حرف باشد")
    .max(1000, "توضیحات عطر نمی‌تواند بیشتر از ۱۰۰۰ حرف باشد"),
  experience: z
    .string()
    .trim()
    .min(30, "تجربه شما باید حداقل ۳۰ حرف باشد")
    .max(1500, "تجربه شما نمی‌تواند بیشتر از ۱۵۰۰ حرف باشد"),
  authorName: z.string().trim().max(60, "نام شما نمی‌تواند بیشتر از ۶۰ حرف باشد").optional(),
});

export type PerfumeSubmissionInput = z.infer<typeof perfumeSubmissionSchema>;

/** بررسی نوع و حجم عکس — پیام فارسی برمی‌گرداند و در صورت معتبر بودن `null` */
export function validatePhoto(file: File): string | null {
  if (!ACCEPTED_PHOTO_TYPES.includes(file.type as (typeof ACCEPTED_PHOTO_TYPES)[number])) {
    return "فقط عکس با فرمت JPG، PNG، WebP یا AVIF مجاز است";
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return "حجم عکس نباید بیشتر از ۵ مگابایت باشد";
  }
  return null;
}
