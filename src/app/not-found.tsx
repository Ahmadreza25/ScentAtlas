import Link from "next/link";
import { Home } from "lucide-react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
        <p dir="ltr" className="text-8xl font-black text-amber-500/80">
          ۴۰۴
        </p>
        <h1 className="text-2xl font-black">صفحه‌ای که دنبالش بودید پیدا نشد</h1>
        <p className="text-muted-foreground max-w-md leading-7">
          ممکن است این آدرس تغییر کرده باشد یا چنین صفحه‌ای وجود نداشته باشد.
        </p>
        <Button asChild>
          <Link href="/">
            <Home aria-hidden />
            بازگشت به خانه
          </Link>
        </Button>
      </main>
      <SiteFooter />
    </>
  );
}
