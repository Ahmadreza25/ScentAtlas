import type { Metadata } from "next";
import { Heart, Layers, Sparkles } from "lucide-react";
import { FamilyCard } from "@/modules/notes/components/family-card";
import { notePositionTiles, PositionCard } from "@/modules/notes/components/position-card";
import { fragranceFamilies } from "@/modules/notes/data/families";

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
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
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
    </div>
  );
}
