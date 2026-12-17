import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { RegisterForm } from "@/modules/auth/components/register-form";
import { safeNextPath } from "@/modules/auth/lib/next-path";

export const metadata: Metadata = {
  title: "ساخت حساب",
  description: "ساخت حساب کاربری در اطلس رایحه.",
  robots: { index: false, follow: false },
};

/** مسیر ثبت‌نام هم پارامتر `next` را برای بازگشت پس از ورود حفظ می‌کند */
export const instant = false;

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const nextPath = safeNextPath(next);

  return (
    <>
      <header className="mb-6 space-y-2 text-center">
        <h1 className="text-2xl font-black sm:text-3xl">ساخت حساب</h1>
        <p className="text-muted-foreground text-sm leading-6">
          با یک ایمیل معتبر ثبت‌نام کنید؛ رمز عبور فقط به شکل هش‌شده ذخیره می‌شود.
        </p>

        {nextPath !== "/" && (
          <p className="text-primary flex items-center justify-center gap-1.5 text-sm">
            <Sparkles className="size-3.5 shrink-0" aria-hidden />
            پس از ساخت حساب به صفحهٔ قبلی بازمی‌گردید
          </p>
        )}
      </header>
      <RegisterForm nextPath={nextPath} />
    </>
  );
}
