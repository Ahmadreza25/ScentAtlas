import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Heart, Layers, Sparkles } from "lucide-react";
import { BannerSlot } from "@/components/banners/banner-slot";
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
import perfumeImageCredits from "@/data/catalog/perfume-image-credits.json";
import { concentrationLabels, genderLabels, seasonLabels, toFaDigits } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";
import { PerfumeVisual } from "@/modules/perfumes/components/perfume-visual";
import { notePositionTiles, PositionCard } from "@/modules/notes/components/position-card";
import { getFamilyById } from "@/modules/notes/data/families";
import { PerfumeCardActions } from "@/modules/perfumes/components/perfume-card-actions";
import { StrengthBar } from "@/modules/perfumes/components/strength-bar";
import { PerfumeHeaderActions } from "@/modules/perfumes/components/perfume-header-actions";
import { getAllPerfumeSlugs, getPerfumeBySlug, getRelatedPerfumes } from "@/modules/perfumes/lib/queries";
import { PerfumeReviews } from "@/modules/reviews/components/perfume-reviews";

type PageProps = { params: Promise<{ slug: string }> };

type ImageCredit = { author: string; license: string; licenseUrl: string; source: string };

export function generateStaticParams() {
  return getAllPerfumeSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const perfume = getPerfumeBySlug(slug);
  if (!perfume) return { title: "عطر پیدا نشد" };

  const description = perfume.seoDescription ?? perfume.description.slice(0, 155);
  return {
    title: perfume.seoTitle ?? `${perfume.name} — ${perfume.brand}`,
    description,
    alternates: { canonical: `/perfumes/${perfume.slug}` },
    openGraph: {
      title: perfume.seoTitle ?? `${perfume.name} — ${perfume.brand}`,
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
  const imageCredit = (perfumeImageCredits as Record<string, ImageCredit>)[perfume.slug];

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

  // داده ساختاریافته Product — دقیقاً هماهنگ با محتوای قابل‌مشاهدهٔ صفحه و بدون تاریخ ساختگی
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: perfume.name,
    alternateName: perfume.englishName,
    description: perfume.description,
    url: `${siteConfig.url}/perfumes/${perfume.slug}`,
    ...(perfume.image ? { image: `${siteConfig.url}${perfume.image}` } : {}),
    brand: { "@type": "Brand", name: perfume.brand, alternateName: perfume.englishBrand },
    category: `عطر ${genderLabels[perfume.gender]}`,
    additionalProperty: [
      ...(family ? [{ "@type": "PropertyValue", name: "خانواده رایحه", value: family.name }] : []),
      { "@type": "PropertyValue", name: "غلظت", value: concentrationLabels[perfume.concentration] },
      { "@type": "PropertyValue", name: "سال عرضه", value: String(perfume.year) },
      { "@type": "PropertyValue", name: "نت‌های آغازین", value: perfume.topNotes.join("، ") },
      { "@type": "PropertyValue", name: "نت‌های میانی", value: perfume.heartNotes.join("، ") },
      { "@type": "PropertyValue", name: "نت‌های پایه", value: perfume.baseNotes.join("، ") },
      { "@type": "PropertyValue", name: "ماندگاری", value: `${toFaDigits(perfume.longevity)} از ۱۰` },
    ],
  };

  return (
    <article className="w-full px-6 py-10">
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

      {/* هدر محصول: عکس در سمت راست، مشخصات در سمت چپ */}
      <div className="overflow-hidden rounded-3xl border">
        <div className="grid md:grid-cols-2">
          <div className="relative">
            <PerfumeVisual perfume={perfume} className="min-h-64 md:min-h-80" />
            {imageCredit ? (
              <p className="text-muted-foreground absolute right-3 bottom-2 text-[11px]">
                عکس:{" "}
                <a
                  href={imageCredit.source}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:text-foreground underline underline-offset-2"
                >
                  {imageCredit.author}
                </a>{" "}
                /{" "}
                <a
                  href={imageCredit.licenseUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:text-foreground underline underline-offset-2"
                >
                  {imageCredit.license}
                </a>
              </p>
            ) : null}
          </div>

          <div className="bg-muted/40 flex flex-col justify-center gap-4 p-6 md:p-8">
            <div>
              <Badge variant="secondary">{genderLabels[perfume.gender]}</Badge>
              <h1 className="mt-2 text-3xl font-black sm:text-4xl">{perfume.name}</h1>
              <p dir="ltr" className="text-muted-foreground mt-1 text-sm font-medium">
                {perfume.englishName} · {perfume.englishBrand}
              </p>
            </div>
            <Separator />
            <div className="space-y-3">
              <SpecRow label="برند" value={perfume.brand} />
              <SpecRow
                label="خانواده رایحه"
                value={
                  family ? (
                    <Link
                      href={`/notes#family-${family.id}`}
                      className="text-rose-brown underline-offset-4 hover:underline"
                    >
                      {family.name}
                    </Link>
                  ) : (
                    "—"
                  )
                }
              />
              <SpecRow label="غلظت" value={concentrationLabels[perfume.concentration]} />
              {perfume.perfumer ? <SpecRow label="پرفیومر" value={perfume.perfumer} /> : null}
              <SpecRow label="سال عرضه" value={toFaDigits(perfume.year)} />
            </div>
            <Separator />
            <div className="space-y-3">
              <PerfumeHeaderActions perfume={perfume} />
            </div>
            <Separator />
            <div className="space-y-3">
              <StrengthBar label="ماندگاری" value={perfume.longevity} />
              <StrengthBar label="پراکندگی" value={perfume.sillage} />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 space-y-8">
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
            {perfume.volumes.length > 0 || perfume.occasions.length > 0 || perfume.tags.length > 0 ? (
              <dl className="grid gap-3 border-t pt-4 text-sm sm:grid-cols-3">
                {perfume.volumes.length > 0 ? (
                  <div>
                    <dt className="text-muted-foreground text-xs">حجم‌ها</dt>
                    <dd className="mt-1">{perfume.volumes.join("، ")}</dd>
                  </div>
                ) : null}
                {perfume.occasions.length > 0 ? (
                  <div>
                    <dt className="text-muted-foreground text-xs">مناسب برای</dt>
                    <dd className="mt-1">{perfume.occasions.join("، ")}</dd>
                  </div>
                ) : null}
                {perfume.tags.length > 0 ? (
                  <div>
                    <dt className="text-muted-foreground text-xs">تگ‌ها</dt>
                    <dd className="mt-1">{perfume.tags.join("، ")}</dd>
                  </div>
                ) : null}
              </dl>
            ) : null}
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

        <Card>
          <CardContent className="text-muted-foreground p-5 text-sm leading-6">
            امکان خرید این عطر پس از راه‌اندازی فروشگاه فراهم می‌شود.
          </CardContent>
        </Card>
      </div>

      {/* بخش نظرات به کوکی نشست وابسته است؛ در Suspense استریم می‌شود تا prerender سالم بماند */}
      <Suspense fallback={null}>
        <PerfumeReviews perfumeSlug={perfume.slug} perfumeName={perfume.name} />
      </Suspense>

      <BannerSlot placement="perfume-detail" className="mt-10" />

      {related.length > 0 ? (
        <section className="mt-14" aria-label="عطرهای مشابه">
          <h2 className="mb-6 text-xl font-black">عطرهای مشابه</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {related.map((item) => (
              <PerfumeCardActions key={item.slug} perfume={item} />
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
