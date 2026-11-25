import type { Metadata } from "next";
import Link from "next/link";
import credits from "@/data/catalog/note-image-credits.json";
import notes from "@/data/catalog/notes.json";
import { toFaDigits } from "@/lib/format";

export const metadata: Metadata = {
  title: "منابع و مجوز تصاویر نت‌ها",
  description: "فهرست عکاسان، مجوزها و منبع تصاویر کتابخانه نت‌های عطر در Scent Atlas.",
  alternates: { canonical: "/notes/image-credits" },
  robots: { index: false },
};

const creditMap = credits as Record<
  string,
  { author: string; license: string; licenseUrl: string; source: string }
>;

const photos = notes.filter((note) => creditMap[note.slug]?.source);
const graphics = notes.filter((note) => !creditMap[note.slug]?.source);

export default function NoteImageCreditsPage() {
  return (
    <div className="w-full px-6 py-12">
      <header className="mb-8 max-w-3xl">
        <p className="text-muted-foreground mb-2 text-sm">
          <Link href="/notes" className="hover:text-foreground underline underline-offset-4">
            نت‌ها
          </Link>{" "}
          / منابع تصاویر
        </p>
        <h1 className="text-3xl font-black sm:text-4xl">منابع و مجوز تصاویر نت‌ها</h1>
        <p className="text-muted-foreground mt-3 leading-7">
          تصاویر واقعی این بخش از ویکی‌مدیا (Wikimedia Commons) گرفته شده‌اند و با برش مربع، قالب یکسان و
          بهینه‌سازی WebP بازنشر می‌شوند. برای هر تصویر، عکاس/پدیدآورنده، مجوز و پیوند منبع آمده است.
        </p>
      </header>

      <div className="overflow-x-auto rounded-2xl border">
        <table className="w-full min-w-[48rem] text-right text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th scope="col" className="px-4 py-3 font-bold">
                نت
              </th>
              <th scope="col" className="px-4 py-3 font-bold">
                عکاس / پدیدآورنده
              </th>
              <th scope="col" className="px-4 py-3 font-bold">
                مجوز
              </th>
              <th scope="col" className="px-4 py-3 font-bold">
                منبع
              </th>
            </tr>
          </thead>
          <tbody>
            {photos.map((note) => {
              const credit = creditMap[note.slug];
              return (
                <tr key={note.slug} className="border-t">
                  <th scope="row" className="px-4 py-3 font-medium">
                    <Link
                      href={`/notes/${note.slug}`}
                      className="hover:text-primary underline-offset-4 hover:underline"
                    >
                      {note.name}
                    </Link>
                    <span dir="ltr" className="text-muted-foreground mr-2 text-xs">
                      {note.englishName}
                    </span>
                  </th>
                  <td className="text-muted-foreground px-4 py-3">{credit.author}</td>
                  <td className="px-4 py-3">
                    <a
                      href={credit.licenseUrl || credit.source}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="hover:text-primary underline-offset-4 hover:underline"
                    >
                      {credit.license}
                    </a>
                  </td>
                  <td className="px-4 py-3">
                    <a
                      href={credit.source}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="hover:text-primary underline-offset-4 hover:underline"
                    >
                      ویکی‌مدیا
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-muted-foreground mt-6 text-sm leading-7">
        {toFaDigits(graphics.length)} تصویر از نت‌های انتزاعی یا مصنوعی (مانند آلدئید، ازون و مشک سفید) کارت
        گرافیکی اختصاصی Scent Atlas است و مجوز جداگانه‌ای ندارد.
      </p>
    </div>
  );
}
