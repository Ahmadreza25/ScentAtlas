import type { Metadata } from "next";
import { BannerSlot } from "@/components/banners/banner-slot";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/lib/site-config";
import { fragranceFamilies } from "@/modules/notes/data/families";
import { PerfumeExplorer } from "@/modules/perfumes/components/perfume-explorer";
import { getAllPerfumes } from "@/modules/perfumes/lib/queries";

export const metadata: Metadata = {
  title: "عطرها",
  description:
    "مجموعه عطرهای معرفی‌شده در اطلس رایحه؛ با جست‌وجو و فیلتر خانواده رایحه و جنسیت، عطر موردعلاقه‌تان را پیدا کنید.",
  alternates: { canonical: "/perfumes" },
};

export default function PerfumesPage() {
  const perfumes = getAllPerfumes();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "معرفی عطرها",
    itemListElement: perfumes.map((perfume, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: perfume.name,
      url: `${siteConfig.url}/perfumes/${perfume.slug}`,
    })),
  };

  return (
    <div className="w-full px-6 py-12">
      <JsonLd data={jsonLd} />
      <BannerSlot placement="perfumes-top" className="mb-8" />
      <header className="mb-10">
        <h1 className="text-3xl font-black sm:text-4xl">عطرها</h1>
        <p className="text-muted-foreground mt-3 max-w-2xl leading-7">
          کالکشنی از شناخته‌شده‌ترین عطرهای دنیا با توضیح فارسی، هرم نت‌ها و مشخصات کامل؛ از جست‌وجو و فیلترها
          برای پیدا کردن رایحه مناسب خودتان استفاده کنید.
        </p>
      </header>
      <PerfumeExplorer
        perfumes={perfumes}
        families={fragranceFamilies.map((family) => ({ id: family.id, name: family.name }))}
      />
    </div>
  );
}
