import type { Metadata } from "next";
import Link from "next/link";
import { Heart, Layers, Sparkles } from "lucide-react";
import { FamilyCard } from "@/modules/notes/components/family-card";
import { notePositionTiles, PositionCard } from "@/modules/notes/components/position-card";
import { fragranceFamilies } from "@/modules/notes/data/families";
import { notePositionLabels, type NotePosition } from "@/modules/notes/data/notes";
import { getNotes } from "@/modules/notes/lib/queries";
import { toFaDigits } from "@/lib/format";

export const metadata: Metadata = {
  title: "نت‌ها و خانواده‌های رایحه",
  description:
    "با نت‌های آغازین، میانی و پایه و خانواده‌های اصلی رایحه آشنا شوید؛ راهنمای فارسی برای درک بهتر دنیای عطر.",
  alternates: { canonical: "/notes" },
};

const lifecycle = [
  {
    position: "top" as const,
    title: "نت‌های آغازین (سره)",
    subtitle: "اولین برخورد؛ سبک و فرار",
    notes: ["ترنج", "نعناع", "هل", "برگ‌های سبز"],
    icon: Sparkles,
    tileClassName: notePositionTiles.top,
  },
  {
    position: "heart" as const,
    title: "نت‌های میانی (قلب)",
    subtitle: "بدنه اصلی رایحه؛ ۲ تا ۶ ساعت",
    notes: ["گل رز", "یاس", "دارچین", "ادویه‌ها"],
    icon: Heart,
    tileClassName: notePositionTiles.heart,
  },
  {
    position: "base" as const,
    title: "نت‌های پایه",
    subtitle: "حافظه رایحه؛ بیش از ۶ ساعت",
    notes: ["مشک", "وانیل", "عود", "عنبر"],
    icon: Layers,
    tileClassName: notePositionTiles.base,
  },
];

export default function NotesPage() {
  const notes = getNotes();
  const positionOrder: NotePosition[] = ["top", "heart", "base", "multi"];
  const notesByPosition = positionOrder.map((position) => ({
    position,
    notes: notes.filter((note) => note.position === position),
  }));

  return (
    <div className="w-full px-6 py-12">
      <header className="mb-12">
        <h1 className="text-3xl font-black sm:text-4xl">نت‌ها و خانواده‌های رایحه</h1>
        <p className="text-muted-foreground mt-3 max-w-2xl leading-7">
          نت‌ها واژگان زبان عطر هستند و خانواده‌های رایحه دستور زبان آن. در این صفحه یاد می‌گیرید یک عطر چطور
          «خوانده» می‌شود و هر خانواده چه شخصیتی دارد.
        </p>
      </header>

      <section className="mb-14" aria-label="چرخه حیات رایحه">
        <h2 className="mb-2 text-2xl font-black">چرخه حیات یک رایحه</h2>
        <p className="text-muted-foreground mb-6 max-w-2xl leading-7">
          عطر روی پوست شما در سه مرحله تغییر می‌کند؛ به همین دلیل بوی اولیه اسپری، همیشه همان رایحه‌ای نیست که
          چند ساعت بعد روی پوست می‌ماند.
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {lifecycle.map((position) => (
            <PositionCard key={position.position} {...position} />
          ))}
        </div>
      </section>

      <section aria-label="خانواده‌های رایحه">
        <h2 className="mb-2 text-2xl font-black">خانواده‌های رایحه</h2>
        <p className="text-muted-foreground mb-6 max-w-2xl leading-7">
          هشت خانواده اصلی رایحه را بشناسید؛ در لیست عطرها هم می‌توانید بر اساس همین خانواده‌ها فیلتر کنید.
        </p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {fragranceFamilies.map((family) => (
            <FamilyCard key={family.id} family={family} />
          ))}
        </div>
      </section>

      <section id="note-library" className="mt-14" aria-label="کتابخانه نت‌ها">
        <h2 className="mb-2 text-2xl font-black">کتابخانه نت‌ها</h2>
        <p className="text-muted-foreground mb-6 max-w-2xl leading-7">
          {toFaDigits(notes.length)} نت پرکاربرد عطرسازی، از مرکبات و گل‌ها تا چوب، رزین، ادویه و مواد مصنوعی.
          روی هر نت بزنید تا توضیح کامل، جایگاه در هرم و عطرهای حاوی آن را ببینید.
        </p>
        <div className="space-y-8">
          {notesByPosition
            .filter((group) => group.notes.length > 0)
            .map((group) => (
              <div key={group.position}>
                <h3 className="mb-3 flex items-center gap-2 text-lg font-bold">
                  {notePositionLabels[group.position]}
                  <span className="text-muted-foreground text-sm font-normal">
                    ({toFaDigits(group.notes.length)} نت)
                  </span>
                </h3>
                <ul className="flex flex-wrap gap-2">
                  {group.notes.map((note) => (
                    <li key={note.slug}>
                      <Link
                        href={`/notes/${note.slug}`}
                        className="bg-card hover:border-primary/40 hover:bg-accent flex items-baseline gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors"
                      >
                        <span className="font-medium">{note.name}</span>
                        <span dir="ltr" className="text-muted-foreground text-xs">
                          {note.englishName}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
        <p className="text-muted-foreground mt-8 text-sm leading-7">
          تصاویر واقعی این کتابخانه از ویکی‌مدیا گرفته شده‌اند.{" "}
          <Link href="/notes/image-credits" className="hover:text-primary underline underline-offset-4">
            منابع و مجوز تصاویر
          </Link>
        </p>
      </section>
    </div>
  );
}
