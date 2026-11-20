import { z } from "zod";

/** اعتبارسنجی فرم خبرنامه با Zod */
export const newsletterSchema = z.object({
  email: z
    .string()
    .min(1, "وارد کردن ایمیل الزامی است")
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "قالب ایمیل واردشده صحیح نیست"),
});

export type NewsletterInput = z.infer<typeof newsletterSchema>;
