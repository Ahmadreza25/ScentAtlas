import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/json-ld";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { toFaDigits } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";
import { PerfumeCardActions } from "@/modules/perfumes/components/perfume-card-actions";
import { getPerfumesByBrandSlug } from "@backend/repositories/perfumes";
import { getBrandBySlug } from "@backend/repositories/taxonomy";

type PageProps = { params: Promise<{ slug: string }> };

// برندها از پنل مدیریت ساخته می‌شوند؛ مسیر در اولین بازدید رندر و بعد کش می‌شود.
export const instant = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const brand = getBrandBySlug(slug);
  if (!brand) return { title: "برند پیدا نشد" };

  const description = `همه عطرهای برند ${brand.name} (${brand.englishName}) در اطلس رایحه؛ ${toFaDigits(
    brand.perfumes,
  )} عطر معرفی‌شده با نت‌ها، هرم رایحه و مشخصات کامل.`;

  return {
    title: `${brand.name} — عطرهای برند`,
    description,
    alternates: { canonical: `/brands/${brand.slug}` },
    openGraph: { title: `${brand.name} — عطرهای برند`, description, type: "website" },
  };
}

export default async function BrandPage({ params }: PageProps) {
  const { slug } = await params;

  const brand = getBrandBySlug(slug);
  if (!brand) notFound();

  const perfumes = getPerfumesByBrandSlug(brand.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `عطرهای ${brand.name}`,
    inLanguage: "fa-IR",
    url: `${siteConfig.url}/brands/${brand.slug}`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: perfumes.map((perfume, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: perfume.name,
        url: `${siteConfig.url}/perfumes/${perfume.slug}`,
      })),
    },
  };

  return (
    <div className="w-full px-6 py-10">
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
              <Link href="/brands">برندها</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{brand.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="mb-10 flex items-center gap-4">
        <span
          aria-hidden
          className="from-brand-from to-brand-to flex size-14 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br text-2xl font-black text-white"
        >
          {brand.englishName.charAt(0).toUpperCase()}
        </span>
        <div>
          <h1 className="text-3xl font-black sm:text-4xl">{brand.name}</h1>
          <p dir="ltr" className="text-muted-foreground mt-1 text-start text-sm font-medium">
            {brand.englishName}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">{toFaDigits(brand.perfumes)} عطر منتشرشده</p>
        </div>
      </header>

      {perfumes.length === 0 ? (
        <p className="text-muted-foreground rounded-2xl border border-dashed p-12 text-center">
          هنوز عطری از این برند منتشر نشده است.{" "}
          <Link href="/perfumes" className="text-primary underline underline-offset-4">
            دیدن همه عطرها
          </Link>
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {perfumes.map((perfume) => (
            <PerfumeCardActions key={perfume.slug} perfume={perfume} />
          ))}
        </div>
      )}
    </div>
  );
}
