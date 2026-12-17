import type { LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Heart, Layers, Rocket, Shapes, Sparkles, SprayCan } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { BannerSlot } from "@/components/banners/banner-slot";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toFaDigits } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";
import { BottleHero } from "@/components/three/bottle-hero";
import { notePositionTiles, PositionCard } from "@/modules/notes/components/position-card";
import { NotesSlider } from "@/modules/notes/components/notes-slider";
import { getNotes } from "@/modules/notes/lib/queries";
import { PerfumersSlider } from "@/modules/perfumers/components/perfumers-slider";
import { NewestSlider } from "@/modules/perfumes/components/newest-slider";
import { PopularSlider } from "@/modules/perfumes/components/popular-slider";
import { PerfumeCardActions } from "@/modules/perfumes/components/perfume-card-actions";
import {
  getFeaturedPerfumes,
  getNewestPerfumes,
  getPopularPerfumes,
  getSiteStats,
} from "@/modules/perfumes/lib/queries";
import { listPublishedArticles } from "@backend/repositories/articles";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

interface StatItem {
  icon: LucideIcon;
  label: string;
  value: number;
}

interface PositionExample {
  position: "top" | "heart" | "base";
  title: string;
  subtitle: string;
  notes: string[];
  icon: LucideIcon;
  tileClassName: string;
}

const positionExamples: PositionExample[] = [
  {
    position: "top",
    title: "نت‌های آغازین",
    subtitle: "اولین برداشت؛ حدود ۱۵ دقیقه تا ۲ ساعت",
    notes: ["ترنج", "نعناع", "هل"],
    icon: Sparkles,
    tileClassName: notePositionTiles.top,
  },
  {
    position: "heart",
    title: "نت‌های میانی (قلب)",
    subtitle: "شخصیت اصلی عطر؛ ۲ تا ۶ ساعت",
    notes: ["گل رز", "دارچین", "یاس"],
    icon: Heart,
    tileClassName: notePositionTiles.heart,
  },
  {
    position: "base",
    title: "نت‌های پایه",
    subtitle: "رایحه ماندگار؛ بیش از ۶ ساعت",
    notes: ["مشک", "وانیل", "عود"],
    icon: Layers,
    tileClassName: notePositionTiles.base,
  },
];

export default function HomePage() {
  const featured = getFeaturedPerfumes(6);
  const stats = getSiteStats();
  const articles = listPublishedArticles(3);

  const statItems: StatItem[] = [
    { icon: SprayCan, label: "عطر در کاتالوگ", value: stats.perfumes },
    { icon: Shapes, label: "خانواده رایحه", value: stats.families },
    { icon: Sparkles, label: "نت معرفی‌شده", value: stats.notes },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: siteConfig.name,
        alternateName: siteConfig.englishName,
        url: siteConfig.url,
        inLanguage: "fa-IR",
      },
      {
        "@type": "Organization",
        name: siteConfig.name,
        url: siteConfig.url,
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <BannerSlot placement="home-top" />

      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="bg-peach-light/60 dark:bg-primary/15 absolute start-1/4 -top-24 size-72 rounded-full blur-3xl" />
          <div className="bg-primary/25 dark:bg-peach-light/10 absolute end-0 top-10 size-80 rounded-full blur-3xl" />
          <div className="bg-gold/20 dark:bg-gold/10 absolute start-0 bottom-0 size-72 rounded-full blur-3xl" />
        </div>
        <div className="mx-auto grid w-full max-w-6xl items-center gap-6 px-6 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]">
          <div className="flex flex-col items-center gap-4 text-center">
            <h1 className="max-w-3xl text-3xl leading-[1.3] font-black text-balance sm:text-4xl md:text-5xl">
              دنیای عطر و رایحه را فارسی کشف کنید
            </h1>
            <p className="text-muted-foreground max-w-2xl leading-7 text-pretty">{siteConfig.description}</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button size="lg" asChild>
                <Link href="/perfumes">
                  مشاهده عطرها
                  <ArrowLeft aria-hidden />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/notes">آشنایی با نت‌ها</Link>
              </Button>
            </div>
            <div className="mt-2 grid w-full max-w-md grid-cols-3 gap-3 text-center">
              {statItems.map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="bg-card/60 flex flex-col items-center gap-0.5 rounded-2xl border p-3 backdrop-blur"
                >
                  <Icon className="text-rose-brown size-5" aria-hidden />
                  <span className="text-xl font-black">{toFaDigits(value)}</span>
                  <span className="text-muted-foreground text-xs">{label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative h-[320px] sm:h-[400px] lg:h-[470px]">
            <BottleHero />
          </div>
        </div>
      </section>

      <section className="w-full px-6 py-14" aria-label="محبوب‌ترین عطرها">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <h2 className="text-2xl font-black sm:text-3xl">محبوب‌ترین‌ها</h2>
          <p className="text-muted-foreground max-w-2xl leading-7 text-pretty">
            ده عطر پرطرفدار بین کاربران اطلس رایحه؛ با کشیدن یا فلش‌ها ببینید.
          </p>
        </div>
        <PopularSlider perfumes={getPopularPerfumes()} />
      </section>

      <section className="w-full px-6 py-14" aria-label="جدیدترین‌ها">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <h2 className="text-2xl font-black sm:text-3xl">جدیدترین‌ها</h2>
          <p className="text-muted-foreground max-w-2xl leading-7 text-pretty">
            تازه‌ترین ریزش‌های دنیای عطر؛ جدیدترین عطرهایی که به اطلس رایحه اضافه شده‌اند را ببینید.
          </p>
        </div>
        <NewestSlider perfumes={getNewestPerfumes()} />
      </section>

      <section className="w-full px-6 py-14" aria-label="نت‌های عطری">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <h2 className="text-2xl font-black sm:text-3xl">نت‌ها</h2>
          <p className="text-muted-foreground max-w-2xl leading-7 text-pretty">
            اجزای اصلی دنیای عطر؛ ده رایحه‌ای که هر عطرنوشی باید بشناسد.
          </p>
        </div>
        <NotesSlider notes={getNotes()} />
      </section>

      <section className="w-full px-6 py-14" aria-label="سازندگان مطرح">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <h2 className="text-2xl font-black sm:text-3xl">سازندگان مطرح</h2>
          <p className="text-muted-foreground max-w-2xl leading-7 text-pretty">
            افسانه‌سازان دنیای عطر؛ بیوگرافی و شاهکارهایشان را بشناسید.
          </p>
          <Button variant="ghost" asChild className="mt-1">
            <Link href="/perfumers">
              مشاهده همه
              <ArrowLeft aria-hidden />
            </Link>
          </Button>
        </div>
        <PerfumersSlider />
      </section>

      <BannerSlot placement="home-middle" />

      <section className="w-full px-6 py-14">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <h2 className="text-2xl font-black sm:text-3xl">عطرهای شاخص</h2>
          <p className="text-muted-foreground max-w-2xl leading-7 text-pretty">
            شناخته‌شده‌ترین رایحه‌های دنیا را از نزدیک بشناسید.
          </p>
          <Button variant="ghost" asChild className="mt-1">
            <Link href="/perfumes">
              مشاهده همه
              <ArrowLeft aria-hidden />
            </Link>
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {featured.map((perfume) => (
            <PerfumeCardActions key={perfume.slug} perfume={perfume} />
          ))}
        </div>
      </section>

      <section className="bg-muted/30 border-y">
        <div className="flex w-full flex-col items-center gap-2 px-6 py-14 text-center">
          <h2 className="text-2xl font-black sm:text-3xl">خانواده‌های رایحه</h2>
          <p className="text-muted-foreground max-w-2xl leading-7 text-pretty">
            هر عطر به یکی از خانواده‌های رایحه تعلق دارد؛ از گلی و مرکباتی تا چوبی و شرقی. با شخصیت، نت‌ها و
            شاهکارهای هر خانواده آشنا شوید.
          </p>
          <Button size="lg" asChild className="mt-1">
            <Link href="/notes">
              مشاهده خانواده‌های رایحه
              <ArrowLeft aria-hidden />
            </Link>
          </Button>
        </div>
      </section>

      <section className="w-full px-6 py-14">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <h2 className="text-2xl font-black sm:text-3xl">آناتومی یک عطر</h2>
          <p className="text-muted-foreground max-w-2xl leading-7 text-pretty">
            هر عطر روی پوست در سه لایه باز می‌شود؛ رایحه‌اش در طول زمان تغییر می‌کند.
          </p>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {positionExamples.map((position) => (
            <PositionCard key={position.position} {...position} />
          ))}
        </div>
      </section>

      {articles.length > 0 ? (
        <section className="w-full px-6 py-14" aria-label="مقالات">
          <div className="mb-8 flex flex-col items-center gap-2 text-center">
            <h2 className="text-2xl font-black sm:text-3xl">مقالات</h2>
            <p className="text-muted-foreground max-w-2xl leading-7 text-pretty">
              راهنماها و مقاله‌های تازه درباره شناخت عطر.
            </p>
            <Button variant="ghost" asChild className="mt-1">
              <Link href="/articles">
                همه مقالات
                <ArrowLeft aria-hidden />
              </Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {articles.map((article) => (
              <Link
                key={article.id}
                href={`/articles/${article.slug}`}
                className="group focus-visible:ring-ring block h-full rounded-2xl outline-none focus-visible:ring-2"
              >
                <Card className="h-full transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
                  <CardContent className="space-y-2 p-5">
                    <h3 className="leading-7 font-bold">{article.title}</h3>
                    <p className="text-muted-foreground line-clamp-3 text-sm leading-6">{article.excerpt}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <BannerSlot placement="home-bottom" />

      <section className="w-full px-6 pb-16">
        <Card className="overflow-hidden">
          <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
            <span className="from-brand-from to-brand-to flex size-14 items-center justify-center rounded-2xl bg-linear-to-br text-white">
              <Rocket className="size-7" aria-hidden />
            </span>
            <div>
              <h2 className="text-xl font-black sm:text-2xl">فروشگاه به‌زودی راه‌اندازی می‌شود</h2>
              <p className="text-muted-foreground mx-auto mt-2 max-w-xl leading-7">
                در فاز بعدی پروژه، امکان خرید آنلاین عطرهای معرفی‌شده اضافه می‌شود. فعلاً همین‌جا با رایحه‌ها
                آشنا شوید.
              </p>
            </div>
            <Button variant="outline" disabled>
              به‌زودی
            </Button>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
