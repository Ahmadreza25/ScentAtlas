import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { Card, CardContent } from "@/components/ui/card";
import { toFaDigits } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";
import { listPublicBrands } from "@backend/repositories/taxonomy";

export const metadata: Metadata = {
  title: "برندها",
  description:
    "فهرست برندهای عطر در اطلس رایحه؛ هر برند با تعداد عطرهایش و صفحه‌ای جداگانه برای دیدن همه عطرهای آن برند.",
  alternates: { canonical: "/brands" },
};

export default function BrandsPage() {
  const brands = listPublicBrands();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "برندهای عطر",
    itemListElement: brands.map((brand, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: brand.name,
      url: `${siteConfig.url}/brands/${brand.slug}`,
    })),
  };

  return (
    <div className="w-full px-6 py-12">
      <JsonLd data={jsonLd} />

      <header className="mb-10">
        <h1 className="text-3xl font-black sm:text-4xl">برندها</h1>
        <p className="text-muted-foreground mt-3 max-w-2xl leading-7">
          {toFaDigits(brands.length)} برند در اطلس رایحه؛ روی هر برند بزنید تا همه عطرهای معرفی‌شده‌اش را ببینید.
        </p>
      </header>

      {brands.length === 0 ? (
        <p className="text-muted-foreground rounded-2xl border border-dashed p-12 text-center">
          هنوز برندی با عطر منتشرشده ثبت نشده است.
        </p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((brand) => (
            <li key={brand.id}>
              <Link
                href={`/brands/${brand.slug}`}
                className="group focus-visible:ring-ring block h-full rounded-2xl outline-none focus-visible:ring-2"
              >
                <Card className="h-full transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
                  <CardContent className="flex items-center gap-4 p-5">
                    <span
                      aria-hidden
                      className="from-brand-from to-brand-to flex size-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br text-lg font-black text-white"
                    >
                      {brand.englishName.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate font-bold">{brand.name}</h2>
                      <p dir="ltr" className="text-muted-foreground truncate text-start text-xs">
                        {brand.englishName}
                      </p>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {toFaDigits(brand.perfumes)} عطر
                      </p>
                    </div>
                    <ArrowLeft
                      aria-hidden
                      className="text-muted-foreground ms-auto size-4 shrink-0 opacity-0 transition group-hover:opacity-100"
                    />
                  </CardContent>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
