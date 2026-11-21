import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Heart, Layers, Sparkles } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { concentrationLabels, genderLabels, seasonLabels, toFaDigits } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";
import { PerfumeVisual } from "@/modules/perfumes/components/perfume-visual";
import { notePositionTiles, PositionCard } from "@/modules/notes/components/position-card";
import { getFamilyById } from "@/modules/notes/data/families";
import { PerfumeCard } from "@/modules/perfumes/components/perfume-card";
import { StrengthBar } from "@/modules/perfumes/components/strength-bar";
import { getAllPerfumeSlugs, getPerfumeBySlug, getRelatedPerfumes } from "@/modules/perfumes/lib/queries";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllPerfumeSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const perfume = getPerfumeBySlug(slug);
  if (!perfume) return { title: "عطر پیدا نشد" };

  const description = perfume.description.slice(0, 155);
  return {
    title: `${perfume.name} — ${perfume.brand}`,
    description,
    alternates: { canonical: `/perfumes/${perfume.slug}` },
    openGraph: {
      title: `${perfume.name} — ${perfume.brand}`,
      description,
      type: "article",
    },
  };
}

export default async function PerfumePage({ params }: PageProps) {
  const { slug } = await params;
  const perfume = getPerfumeBySlug(slug);
  if (!perfume) notFound();

  const family = getFamilyById(perfume.familyId);
  const related = getRelatedPerfumes(perfume.slug, 3);

  const positions = [
    {
      position: "top" as const,
      title: "نت‌های آغازین",
      subtitle: "برداشت اول؛ ۱۵ دقیقه تا ۲ ساعت",
      notes: perfume.topNotes,
      icon: Sparkles,
      tileClassName: notePositionTiles.top,
    },
    {
      position: "heart" as const,
      title: "نت‌های میانی (قلب)",
      subtitle: "شخصیت اصلی؛ ۲ تا ۶ ساعت",
      notes: perfume.heartNotes,
      icon: Heart,
      tileClassName: notePositionTiles.heart,
    },
    {
      position: "base" as const,
      title: "نت‌های پایه",
      subtitle: "رایحه ماندگار؛ بیش از ۶ ساعت",
      notes: perfume.baseNotes,
      icon: Layers,
      tileClassName: notePositionTiles.base,
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${perfume.name} — ${perfume.englishName}`,
    description: perfume.description,
    inLanguage: "fa-IR",
    datePublished: `${perfume.year}-01-01`,
    author: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
    publisher: { "@type": "Organization", name: siteConfig.name },
    mainEntityOfPage: `${siteConfig.url}/perfumes/${perfume.slug}`,
  };

  return (
    <article className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <JsonLd data={jsonLd} />

      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/">خانه</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/perfumes">عطرها</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{perfume.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="relative overflow-hidden rounded-3xl border">
        <PerfumeVisual perfume={perfume} showName={false} className="h-64 md:h-80" />
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 via-black/30 to-transparent p-6 pt-16 text-center text-white">
          <Badge variant="secondary">{genderLabels[perfume.gender]}</Badge>
          <h1 className="mt-2 text-3xl font-black drop-shadow-sm sm:text-4xl">{perfume.name}</h1>
          <p dir="ltr" className="mt-1 text-sm font-medium text-white/85">
            {perfume.englishName} · {perfume.englishBrand}
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>درباره این عطر</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground leading-8">{perfume.description}</p>
              <div className="flex flex-wrap gap-2">
                {perfume.seasons.map((season) => (
                  <Badge key={season} variant="secondary">
                    {seasonLabels[season]}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <section aria-label="هرم رایحه">
            <h2 className="mb-4 text-xl font-black">هرم رایحه</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {positions.map((position) => (
                <PositionCard key={position.position} {...position} />
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>مشخصات</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <SpecRow label="برند" value={perfume.brand} />
              <SpecRow
                label="خانواده رایحه"
                value={
                  family ? (
                    <Link
                      href={`/notes#family-${family.id}`}
                      className="text-amber-600 underline-offset-4 hover:underline dark:text-amber-400"
                    >
                      {family.name}
                    </Link>
                  ) : (
                    "—"
                  )
                }
              />
              <SpecRow label="غلظت" value={concentrationLabels[perfume.concentration]} />
              <SpecRow label="سال عرضه" value={toFaDigits(perfume.year)} />
              <Separator />
              <StrengthBar label="ماندگاری" value={perfume.longevity} />
              <StrengthBar label="پراکندگی" value={perfume.sillage} />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="text-muted-foreground p-5 text-sm leading-6">
              امکان خرید این عطر پس از راه‌اندازی فروشگاه فراهم می‌شود.
            </CardContent>
          </Card>
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="mt-14" aria-label="عطرهای مشابه">
          <h2 className="mb-6 text-xl font-black">عطرهای مشابه</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <PerfumeCard key={item.slug} perfume={item} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}

function SpecRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
