import { z } from "zod";

/** اعتبارسنجی فرم نظر برای یک عطر مشخص */
export const perfumeReviewSchema = z.object({
  name: z.string().trim().min(2, "نام باید حداقل ۲ حرف باشد").max(60, "نام نمی‌تواند بیشتر از ۶۰ حرف باشد"),
  rating: z.number().int().min(1, "امتیاز را انتخاب کنید").max(5, "امتیاز باید بین ۱ تا ۵ باشد"),
  comment: z
    .string()
    .trim()
    .min(10, "متن نظر باید حداقل ۱۰ حرف باشد")
    .max(600, "متن نظر نمی‌تواند بیشتر از ۶۰۰ حرف باشد"),
});

export type PerfumeReviewInput = z.infer<typeof perfumeReviewSchema>;
