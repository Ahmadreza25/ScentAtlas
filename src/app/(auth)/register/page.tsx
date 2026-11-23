import type { Metadata } from "next";
import { RegisterForm } from "@/modules/auth/components/register-form";

export const metadata: Metadata = {
  title: "ساخت حساب",
  description: "ساخت حساب کاربری در اطلس رایحه.",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-black">ساخت حساب</h1>
        <p className="text-muted-foreground text-sm leading-6">
          با یک ایمیل معتبر ثبت‌نام کنید؛ رمز عبور فقط به شکل هش‌شده ذخیره می‌شود.
        </p>
      </header>
      <RegisterForm />
    </div>
  );
}
