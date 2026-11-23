import type { Metadata } from "next";
import { LoginForm } from "@/modules/auth/components/login-form";

export const metadata: Metadata = {
  title: "ورود به حساب",
  description: "ورود به حساب کاربری اطلس رایحه.",
  robots: { index: false, follow: false },
};

/** مسیر ورود به پارامتر `next` نیاز دارد؛ همین صفحه به‌صورت پویا رندر می‌شود */
export const instant = false;

/** مسیر بازگشت فقط داخلی است تا از open redirect جلوگیری شود */
function safeNextPath(next: string | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/";
  return next;
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-black">ورود به حساب</h1>
        <p className="text-muted-foreground text-sm leading-6">
          وارد شوید تا نظرها و معرفی‌هایتان به نام شما ثبت شود.
        </p>
      </header>
      <LoginForm nextPath={safeNextPath(next)} />
    </div>
  );
}
