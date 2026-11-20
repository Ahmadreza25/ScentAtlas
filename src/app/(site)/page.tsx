import type { LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Heart, Layers, Rocket, Shapes, Sparkles, SprayCan } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toFaDigits } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";
import { FamilyCard } from "@/modules/notes/components/family-card";
import { notePositionTiles, PositionCard } from "@/modules/notes/components/position-card";
import { fragranceFamilies } from "@/modules/notes/data/families";
import { PerfumeCard } from "@/modules/perfumes/components/perfume-card";
import { getFeaturedPerfumes, getSiteStats } from "@/modules/perfumes/lib/queries";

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

  const statItems: StatItem[] = [
    { icon: SprayCan, label: "عطر منتخب", value: stats.perfumes },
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

      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute start-1/4 -top-24 size-72 rounded-full bg-amber-300/30 blur-3xl dark:bg-amber-500/15" />
          <div className="absolute end-0 top-10 size-80 rounded-full bg-rose-300/30 blur-3xl dark:bg-fuchsia-500/10" />
          <div className="absolute start-0 bottom-0 size-72 rounded-full bg-sky-300/20 blur-3xl dark:bg-sky-500/10" />
        </div>
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-6 px-4 py-20 text-center sm:px-6 md:py-28">
          <Badge variant="secondary" className="gap-1.5">
            <Sparkles className="size-3" aria-hidden />
            مرجع فارسی دنیای عطر
          </Badge>
          <h1 className="max-w-3xl text-4xl leading-[1.3] font-black text-balance sm:text-5xl md:text-6xl">
            دنیای عطر و رایحه را فارسی کشف کنید
          </h1>
          <p className="text-muted-foreground max-w-2xl leading-8 text-pretty">{siteConfig.description}</p>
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
          <div className="mt-6 grid grid-cols-3 gap-4 text-center">
            {statItems.map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="bg-card/60 flex flex-col items-center gap-1 rounded-2xl border p-4 backdrop-blur"
              >
                <Icon className="size-5 text-amber-500" aria-hidden />
                <span className="text-2xl font-black">{toFaDigits(value)}</span>
                <span className="text-muted-foreground text-xs">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black sm:text-3xl">عطرهای شاخص</h2>
            <p className="text-muted-foreground mt-2">شناخته‌شده‌ترین رایحه‌های دنیا را از نزدیک بشناسید.</p>
          </div>
          <Button variant="ghost" asChild>
            <Link href="/perfumes">
              مشاهده همه
              <ArrowLeft aria-hidden />
            </Link>
          </Button>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((perfume) => (
            <PerfumeCard key={perfume.slug} perfume={perfume} />
          ))}
        </div>
      </section>

      <section className="bg-muted/30 border-y">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-black sm:text-3xl">خانواده‌های رایحه</h2>
          <p className="text-muted-foreground mt-2">
            هر عطر به یکی از این خانواده‌ها تعلق دارد؛ با شخصیت و نت‌های هرکدام آشنا شوید.
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {fragranceFamilies.map((family) => (
              <FamilyCard key={family.id} family={family} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-black sm:text-3xl">آناتومی یک عطر</h2>
        <p className="text-muted-foreground mt-2">
          هر عطر روی پوست در سه لایه باز می‌شود؛ رایحه‌اش در طول زمان تغییر می‌کند.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {positionExamples.map((position) => (
            <PositionCard key={position.position} {...position} />
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
        <Card className="overflow-hidden">
          <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-amber-400 to-rose-500 text-white">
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
