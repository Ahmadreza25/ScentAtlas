import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
import { listPublishedArticles } from "@backend/repositories/articles";
import { listPublicBrands } from "@backend/repositories/taxonomy";
import { getAllPerfumeSlugs } from "@/modules/perfumes/lib/queries";
import { getNotes } from "@/modules/notes/lib/queries";
import { getPerfumers } from "@/modules/perfumers/lib/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // تاریخ آخرین تغییر هنگام بیلد کش می‌شود (Cache Components در Next.js 16)
  "use cache";
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteConfig.url}/`, changeFrequency: "daily", priority: 1, lastModified },
    { url: `${siteConfig.url}/perfumes`, changeFrequency: "weekly", priority: 0.9, lastModified },
    { url: `${siteConfig.url}/perfumes/share`, changeFrequency: "monthly", priority: 0.4, lastModified },
    { url: `${siteConfig.url}/brands`, changeFrequency: "weekly", priority: 0.8, lastModified },
    { url: `${siteConfig.url}/notes`, changeFrequency: "weekly", priority: 0.8, lastModified },
    { url: `${siteConfig.url}/articles`, changeFrequency: "weekly", priority: 0.7, lastModified },
    { url: `${siteConfig.url}/about`, changeFrequency: "monthly", priority: 0.5, lastModified },
  ];

  const perfumeRoutes: MetadataRoute.Sitemap = getAllPerfumeSlugs().map((slug) => ({
    url: `${siteConfig.url}/perfumes/${slug}`,
    changeFrequency: "monthly",
    priority: 0.7,
    lastModified,
  }));

  const brandRoutes: MetadataRoute.Sitemap = listPublicBrands().map((brand) => ({
    url: `${siteConfig.url}/brands/${brand.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
    lastModified,
  }));

  const noteRoutes: MetadataRoute.Sitemap = getNotes().map((note) => ({
    url: `${siteConfig.url}/notes/${note.slug}`,
    changeFrequency: "monthly",
    priority: 0.6,
    lastModified,
  }));

  const perfumerRoutes: MetadataRoute.Sitemap = getPerfumers().map((perfumer) => ({
    url: `${siteConfig.url}/perfumers/${perfumer.slug}`,
    changeFrequency: "monthly",
    priority: 0.6,
    lastModified,
  }));

  const articleRoutes: MetadataRoute.Sitemap = listPublishedArticles(200).map((article) => ({
    url: `${siteConfig.url}/articles/${article.slug}`,
    changeFrequency: "monthly",
    priority: 0.6,
    lastModified: article.publishedAt ? new Date(article.publishedAt) : lastModified,
  }));

  return [
    ...staticRoutes,
    ...perfumeRoutes,
    ...brandRoutes,
    ...noteRoutes,
    ...perfumerRoutes,
    ...articleRoutes,
  ];
}
