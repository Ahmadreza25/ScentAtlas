import { z } from "zod";

/** ایمیل مشترک بین فرم‌ها و API */
export const emailField = z
  .string()
  .trim()
  .min(1, "ایمیل را وارد کنید")
  .max(254, "ایمیل بیش از حد طولانی است")
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "ایمیل معتبر نیست");

/** رمز عبور: حداقل ۸ حرف؛ حداکثر ۷۲ بایت برای جلوگیری از ورودی‌های سنگین */
export const passwordField = z
  .string()
  .min(8, "رمز عبور باید حداقل ۸ حرف باشد")
  .max(72, "رمز عبور نباید بیش از ۷۲ حرف باشد");

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "رمز عبور را وارد کنید"),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "نام باید حداقل ۲ حرف باشد").max(60, "نام باید حداکثر ۶۰ حرف باشد"),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "رمز عبور فعلی را وارد کنید"),
    newPassword: passwordField,
    confirmPassword: z.string().min(1, "تکرار رمز عبور جدید را وارد کنید"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "تکرار رمز عبور یکسان نیست",
    path: ["confirmPassword"],
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    message: "رمز جدید باید با رمز فعلی متفاوت باشد",
    path: ["newPassword"],
  });

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "نام باید حداقل ۲ حرف باشد").max(60, "نام باید حداکثر ۶۰ حرف باشد"),
    email: emailField,
    password: passwordField,
    confirmPassword: z.string().min(1, "تکرار رمز عبور را وارد کنید"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "تکرار رمز عبور یکسان نیست",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type PasswordChangeInput = z.infer<typeof passwordChangeSchema>;
