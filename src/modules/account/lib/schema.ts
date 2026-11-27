import { z } from "zod";

/** اعتبارسنجی ویرایش پروفایل — نام نمایشی حساب */
export const profileSchema = z.object({
  name: z.string().trim().min(2, "نام باید حداقل ۲ نویسه باشد").max(50, "نام حداکثر ۵۰ نویسه است"),
});

export type ProfileInput = z.infer<typeof profileSchema>;
