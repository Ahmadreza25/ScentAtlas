import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BannerSlot } from "@/components/banners/banner-slot";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime, toFaDigits } from "@/lib/format";
import { listPublishedArticles } from "@backend/repositories/articles";

export const metadata: Metadata = {
  title: "مقالات",
  description: "راهنماها و مقاله‌های فارسی درباره عطر، نت‌ها و انتخاب رایحه مناسب.",
  alternates: { canonical: "/articles" },
};

export default function ArticlesPage() {
  const articles = listPublishedArticles(30);

  return (
    <div className="w-full px-6 py-12">
      <header className="mb-10">
        <h1 className="text-3xl font-black sm:text-4xl">مقالات</h1>
        <p className="text-muted-foreground mt-3 max-w-2xl leading-7">
          {toFaDigits(articles.length)} مقاله درباره شناخت عطر، نت‌ها و انتخاب رایحه؛ نوشته‌شده در پنل مدیریت سایت.
        </p>
      </header>

      <BannerSlot placement="articles-top" className="mb-10" />

      {articles.length === 0 ? (
        <p className="text-muted-foreground rounded-2xl border border-dashed p-12 text-center">
          هنوز مقاله‌ای منتشر نشده است.
        </p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <li key={article.id}>
              <Link
                href={`/articles/${article.slug}`}
                className="group focus-visible:ring-ring block h-full rounded-2xl outline-none focus-visible:ring-2"
              >
                <Card className="h-full overflow-hidden transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
                  <div className="bg-muted relative aspect-video">
                    {article.coverImage ? (
                      <Image
                        src={article.coverImage}
                        alt={article.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 400px"
                        className="object-cover"
                        unoptimized={article.coverImage.startsWith("/api/media/")}
                      />
                    ) : (
                      <div className="from-visual-from to-visual-to absolute inset-0 flex items-center justify-center bg-linear-to-br">
                        <span className="text-on-visual text-3xl font-black">{article.title.charAt(0)}</span>
                      </div>
                    )}
                  </div>
                  <CardContent className="space-y-2 p-5">
                    <Badge variant="secondary">مقاله</Badge>
                    <h2 className="leading-7 font-bold">{article.title}</h2>
                    <p className="text-muted-foreground line-clamp-2 text-sm leading-6">{article.excerpt}</p>
                    {article.publishedAt ? (
                      <p className="text-muted-foreground text-xs">{formatDateTime(article.publishedAt)}</p>
                    ) : null}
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
