import { z } from "zod";

/** اعتبارسنجی فرم نظر صفحه درباره ما */
export const feedbackSchema = z.object({
  name: z.string().trim().min(2, "نام باید حداقل ۲ حرف باشد").max(60, "نام نمی‌تواند بیشتر از ۶۰ حرف باشد"),
  rating: z.number().int().min(1).max(5).optional(),
  comment: z
    .string()
    .trim()
    .min(10, "متن نظر باید حداقل ۱۰ حرف باشد")
    .max(600, "متن نظر نمی‌تواند بیشتر از ۶۰۰ حرف باشد"),
});

export type FeedbackInput = z.infer<typeof feedbackSchema>;
