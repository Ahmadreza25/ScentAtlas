import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { JsonLd } from "@/components/seo/json-ld";
import { PerfumeCardActions } from "@/modules/perfumes/components/perfume-card-actions";
import {
  getCatalogPerfumesByPerfumer,
  getPerfumerBySlug,
  getPerfumers,
} from "@/modules/perfumers/lib/queries";
import { toFaDigits } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getPerfumers().map((perfumer) => ({ slug: perfumer.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const perfumer = getPerfumerBySlug(slug);
  if (!perfumer) return { title: "عطرساز پیدا نشد" };

  const description = perfumer.biography.slice(0, 155);
  return {
    title: `${perfumer.name} — ${perfumer.englishName}`,
    description,
    alternates: { canonical: `/perfumers/${perfumer.slug}` },
    openGraph: {
      title: `${perfumer.name} — عطرساز مطرح`,
      description,
      type: "profile",
    },
  };
}

export default async function PerfumerPage({ params }: PageProps) {
  const { slug } = await params;
  const perfumer = getPerfumerBySlug(slug);
  if (!perfumer) notFound();

  const catalogPerfumes = getCatalogPerfumesByPerfumer(perfumer.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: perfumer.englishName,
    alternateName: perfumer.name,
    jobTitle: "Perfumer",
    nationality: perfumer.country,
    url: `${siteConfig.url}/perfumers/${perfumer.slug}`,
    description: perfumer.biography,
  };

  return (
    <article className="w-full px-6 py-10">
      <JsonLd data={jsonLd} />

      <div className="mb-6">
        <nav aria-label="مسیر صفحه" className="text-muted-foreground flex items-center gap-2 text-sm">
          <Link href="/" className="hover:text-foreground">
            خانه
          </Link>
          <span>/</span>
          <Link href="/perfumers" className="hover:text-foreground">
            سازندگان مطرح
          </Link>
          <span>/</span>
          <span className="text-foreground">{perfumer.name}</span>
        </nav>
      </div>

      {/* هدر عطرساز: عکس در سمت راست، مشخصات در سمت چپ */}
      <div className="overflow-hidden rounded-3xl border">
        <div className="grid md:grid-cols-2">
          <div className="relative flex items-center justify-center overflow-hidden bg-white">
            {perfumer.image ? (
              <Image
                src={perfumer.image}
                alt={`عطرساز ${perfumer.name}`}
                fill
                sizes="(max-width: 768px) 100vw, 600px"
                className="object-contain p-8"
              />
            ) : (
              <div className="from-visual-from to-visual-to absolute inset-0 flex items-center justify-center bg-linear-to-br">
                <span className="text-on-visual text-8xl font-black">{perfumer.name.charAt(0)}</span>
              </div>
            )}
          </div>

          <div className="bg-muted/40 flex flex-col justify-center gap-4 p-6 md:p-8">
            <div>
              <Badge variant="secondary">عطرساز</Badge>
              <h1 className="mt-2 text-3xl font-black sm:text-4xl">{perfumer.name}</h1>
              <p dir="ltr" className="text-muted-foreground mt-1 text-sm font-medium">
                {perfumer.englishName}
              </p>
            </div>
            <Separator />
            <div className="space-y-3">
              <SpecRow label="کشور" value={perfumer.country} />
              <SpecRow label="دوران فعالیت" value={perfumer.active} />
              <SpecRow label="شاهکارهای ثبت‌شده" value={toFaDigits(perfumer.signaturePerfumes.length)} />
              {catalogPerfumes.length > 0 ? (
                <SpecRow label="عطرها در اطلس رایحه" value={`${toFaDigits(catalogPerfumes.length)} عطر`} />
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 space-y-8">
        <div className="bg-card rounded-3xl border p-6 md:p-8">
          <h2 className="text-xl font-black">بیوگرافی</h2>
          <p className="text-muted-foreground mt-4 leading-8">{perfumer.biography}</p>
        </div>

        <section aria-label="شاهکارهای ساخت‌شده">
          <h2 className="mb-6 text-xl font-black">شاهکارهای ساخت‌شده</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {perfumer.signaturePerfumes.map((signature) => (
              <div
                key={`${signature.name}-${signature.year}`}
                className="bg-card rounded-2xl border p-5 text-center"
              >
                <p className="font-bold">{signature.name}</p>
                <p dir="ltr" className="text-muted-foreground mt-1 text-xs">
                  {signature.house} · {toFaDigits(signature.year)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {catalogPerfumes.length > 0 ? (
          <section aria-label="عطرهای این عطرساز در کاتالوگ اطلس رایحه">
            <h2 className="mb-6 text-xl font-black">عطرهای این عطرساز در اطلس رایحه</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {catalogPerfumes.map((perfume) => (
                <PerfumeCardActions key={perfume.slug} perfume={perfume} />
              ))}
            </div>
          </section>
        ) : null}

        <p className="text-muted-foreground text-center text-sm">
          اطلاعات این صفحه از منابع تخصصی عطرنویسی گردآوری شده است.
        </p>
      </div>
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
