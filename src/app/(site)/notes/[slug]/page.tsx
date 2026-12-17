import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { JsonLd } from "@/components/seo/json-ld";
import { StrengthBar } from "@/modules/perfumes/components/strength-bar";
import { PerfumeCardActions } from "@/modules/perfumes/components/perfume-card-actions";
import { FamilyIconTile } from "@/modules/notes/components/family-visual";
import { getFamilyById } from "@/modules/notes/data/families";
import { notePositionLabels } from "@/modules/notes/data/notes";
import { getNoteBySlug, getNotes } from "@/modules/notes/lib/queries";
import { getPerfumesByNote } from "@/modules/perfumes/lib/queries";
import { toFaDigits } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getNotes().map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const note = getNoteBySlug(slug);
  if (!note) return { title: "نت پیدا نشد" };

  const description = note.description.slice(0, 155);
  return {
    title: `نت ${note.name} (${note.englishName})`,
    description,
    alternates: { canonical: `/notes/${note.slug}` },
    openGraph: {
      title: `نت ${note.name} — ${note.englishName}`,
      description,
      type: "article",
      images: note.image ? [{ url: note.image, alt: `نت ${note.name}` }] : undefined,
    },
  };
}

export default async function NotePage({ params }: PageProps) {
  const { slug } = await params;
  const note = getNoteBySlug(slug);
  if (!note) notFound();

  const perfumes = getPerfumesByNote(note.name);
  const noteFamilies = note.families.map((id) => getFamilyById(id)).filter((family) => family !== undefined);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `نت ${note.name} (${note.englishName})`,
    description: note.description,
    inLanguage: "fa-IR",
    author: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
    image: note.image ? `${siteConfig.url}${note.image}` : undefined,
    mainEntityOfPage: `${siteConfig.url}/notes/${note.slug}`,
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
              <Link href="/notes">نت‌ها</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{note.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* هدر نت: عکس در سمت راست، مشخصات در سمت چپ */}
      <div className="overflow-hidden rounded-3xl border">
        <div className="grid md:grid-cols-2">
          <div className="relative aspect-square overflow-hidden bg-[#f4eee5]">
            {note.image ? (
              <Image
                src={note.image}
                alt={`نت ${note.name}`}
                fill
                sizes="(max-width: 768px) 100vw, 600px"
                className="object-cover"
              />
            ) : (
              <div className="from-visual-from to-visual-to absolute inset-0 flex items-center justify-center bg-linear-to-br">
                <span className="text-on-visual text-8xl font-black">{note.name.charAt(0)}</span>
              </div>
            )}
          </div>

          <div className="bg-muted/40 flex flex-col justify-center gap-4 p-6 md:p-8">
            <div>
              <Badge variant="secondary">{notePositionLabels[note.position]}</Badge>
              <h1 className="mt-2 text-3xl font-black sm:text-4xl">{note.name}</h1>
              <p dir="ltr" className="text-muted-foreground mt-1 text-sm font-medium">
                {note.englishName}
              </p>
            </div>
            <Separator />
            <div className="space-y-3">
              <SpecRow
                label="خانواده‌های مرتبط"
                value={
                  noteFamilies.length > 0 ? (
                    <span className="flex items-center justify-end gap-1.5">
                      {noteFamilies.map((family) => (
                        <FamilyIconTile key={family.id} familyId={family.id} className="size-7" />
                      ))}
                    </span>
                  ) : (
                    "—"
                  )
                }
              />
              {perfumes.length > 0 ? (
                <SpecRow label="تعداد عطرها" value={`${toFaDigits(perfumes.length)} عطر`} />
              ) : null}
            </div>
            <Separator />
            <StrengthBar label="شدت رایحه" value={note.intensity} />
          </div>
        </div>
      </div>

      <div className="mt-8 space-y-8">
        <div className="bg-card rounded-3xl border p-6 md:p-8">
          <h2 className="text-xl font-black">درباره این نت</h2>
          <p className="text-muted-foreground mt-4 leading-8">{note.description}</p>
          {noteFamilies.length > 0 ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-muted-foreground text-sm">خانواده‌های مرتبط:</span>
              {noteFamilies.map((family) => (
                <Link
                  key={family.id}
                  href={`/notes#family-${family.id}`}
                  className="bg-secondary text-secondary-foreground rounded-full px-3 py-1 text-sm"
                >
                  {family.name}
                </Link>
              ))}
            </div>
          ) : null}
        </div>

        {perfumes.length > 0 ? (
          <section aria-label="عطرهای حاوی این نت">
            <h2 className="mb-6 text-xl font-black">عطرهای حاوی این نت</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {perfumes.map((perfume) => (
                <PerfumeCardActions key={perfume.slug} perfume={perfume} />
              ))}
            </div>
          </section>
        ) : null}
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
