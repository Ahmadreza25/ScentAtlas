import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { LoginForm } from "@/modules/auth/components/login-form";
import { safeNextPath } from "@/modules/auth/lib/next-path";

export const metadata: Metadata = {
  title: "ورود به حساب",
  description: "ورود به حساب کاربری اطلس رایحه.",
  robots: { index: false, follow: false },
};

/** مسیر ورود به پارامتر `next` نیاز دارد؛ همین صفحه به‌صورت پویا رندر می‌شود */
export const instant = false;

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const nextPath = safeNextPath(next);

  return (
    <>
      <header className="mb-6 space-y-2 text-center">
        <h1 className="text-2xl font-black sm:text-3xl">ورود به حساب</h1>
        <p className="text-muted-foreground text-sm leading-6">
          وارد شوید تا نظرها و معرفی‌هایتان به نام شما ثبت شود.
        </p>

        {nextPath !== "/" && (
          <p className="text-primary flex items-center justify-center gap-1.5 text-sm">
            <Sparkles className="size-3.5 shrink-0" aria-hidden />
            پس از ورود به صفحهٔ قبلی بازمی‌گردید
          </p>
        )}
      </header>
      <LoginForm nextPath={nextPath} />
    </>
  );
}
