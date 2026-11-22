import type { Metadata } from "next";
import { PerfumerCard } from "@/modules/perfumers/components/perfumer-card";
import { getPerfumers } from "@/modules/perfumers/lib/queries";

export const metadata: Metadata = {
  title: "سازندگان مطرح",
  description:
    "شناخت بزرگ‌ترین عطرسازان و خانه‌های عطرسازی دنیا؛ بیوگرافی، سبک و شاهکارهای آن‌ها در اطلس رایحه.",
  alternates: { canonical: "/perfumers" },
};

export default function PerfumersPage() {
  const perfumers = getPerfumers();

  return (
    <div className="w-full px-6 py-12">
      <header className="mb-10">
        <h1 className="text-3xl font-black sm:text-4xl">سازندگان مطرح</h1>
        <p className="text-muted-foreground mt-3 max-w-2xl leading-7">
          پشت هر عطر ماندگار، یک عطرساز خلاق نشسته است؛ در این صفحه با زندگی، سبک و شاهکارهای بزرگ‌ترین
          سازندگان دنیای عطر آشنا می‌شوید.
        </p>
      </header>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {perfumers.map((perfumer) => (
          <PerfumerCard key={perfumer.slug} perfumer={perfumer} />
        ))}
      </div>
    </div>
  );
}
