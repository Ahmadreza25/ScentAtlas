import Link from "next/link";
import { Home } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { getFaYear } from "@/lib/fa-year";
import { getSearchItems } from "@/modules/search/lib/search-index";

export default async function NotFound() {
  const faYear = await getFaYear();
  return (
    <SiteShell faYear={faYear} searchItems={getSearchItems()}>
      {/* SiteShell خودش <main> دارد؛ اینجا لندمارک تودرتو مجاز نیست */}
      <section
        aria-labelledby="not-found-title"
        className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center"
      >
        <p dir="ltr" className="text-gold text-8xl font-black opacity-80">
          ۴۰۴
        </p>
        <h1 id="not-found-title" className="text-2xl font-black">
          صفحه‌ای که دنبالش بودید پیدا نشد
        </h1>
        <p className="text-muted-foreground max-w-md leading-7">
          ممکن است این آدرس تغییر کرده باشد یا چنین صفحه‌ای وجود نداشته باشد.
        </p>
        <Button asChild>
          <Link href="/">
            <Home aria-hidden />
            بازگشت به خانه
          </Link>
        </Button>
      </section>
    </SiteShell>
  );
}
