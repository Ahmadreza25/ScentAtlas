import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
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
import { formatDateTime } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";
import { getPublishedArticle } from "@backend/repositories/articles";

type PageProps = { params: Promise<{ slug: string }> };

// مقالات از پنل مدیریت اضافه می‌شوند؛ مسیرها در اولین بازدید رندر و بعد کش می‌شوند
// (generateStaticParams باید حداقل یک مقدار برگرداند و در زمان بیلد هنوز مقاله‌ای نیست).
export const instant = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getPublishedArticle(slug);
  if (!article) return { title: "مقاله پیدا نشد" };

  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: `/articles/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      ...(article.coverImage ? { images: [{ url: article.coverImage }] } : {}),
    },
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getPublishedArticle(slug);
  if (!article) notFound();

  const paragraphs = article.body.split(/\r?\n{2,}/).map((paragraph) => paragraph.trim()).filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    inLanguage: "fa-IR",
    ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
    ...(article.coverImage ? { image: `${siteConfig.url}${article.coverImage}` } : {}),
    author: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
    publisher: { "@type": "Organization", name: siteConfig.name },
    mainEntityOfPage: `${siteConfig.url}/articles/${article.slug}`,
  };

  return (
    <article className="mx-auto w-full max-w-3xl px-6 py-10">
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
              <Link href="/articles">مقالات</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{article.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="space-y-3">
        <h1 className="text-3xl leading-tight font-black sm:text-4xl">{article.title}</h1>
        <p className="text-muted-foreground leading-7">{article.excerpt}</p>
        {article.publishedAt ? (
          <p className="text-muted-foreground text-xs">{formatDateTime(article.publishedAt)}</p>
        ) : null}
      </header>

      {article.coverImage ? (
        <div className="relative mt-6 aspect-video overflow-hidden rounded-2xl border">
          <Image
            src={article.coverImage}
            alt={article.title}
            fill
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
            priority
            unoptimized={article.coverImage.startsWith("/api/media/")}
          />
        </div>
      ) : null}

      <div className="mt-8 space-y-4">
        {paragraphs.map((paragraph, index) => (
          <p key={index} className="text-muted-foreground leading-8">
            {paragraph}
          </p>
        ))}
      </div>

      <BannerSlot placement="article-detail" className="mt-10" />
    </article>
  );
}
