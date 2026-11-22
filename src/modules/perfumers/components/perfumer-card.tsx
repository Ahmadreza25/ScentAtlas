import Image from "next/image";
import Link from "next/link";
import type { Perfumer } from "../data/perfumers";

/** کارت عطرساز: عکس دایره‌ای (یا حرف اول در نبود عکس) + نام فارسی/انگلیسی + لینک جزئیات */
export function PerfumerCard({ perfumer }: { perfumer: Perfumer }) {
  return (
    <Link
      href={`/perfumers/${perfumer.slug}`}
      className="group bg-card block h-full rounded-2xl border p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
      aria-label={`اطلاعات بیشتر درباره ${perfumer.name}`}
    >
      <div className="bg-secondary/50 mx-auto flex size-32 items-center justify-center overflow-hidden rounded-full">
        {perfumer.image ? (
          <Image
            src={perfumer.image}
            alt={`عطرساز ${perfumer.name}`}
            width={128}
            height={128}
            className="size-full rounded-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <span className="text-primary text-4xl font-black">{perfumer.name.charAt(0)}</span>
        )}
      </div>
      <h3 className="mt-5 font-bold">{perfumer.name}</h3>
      <p dir="ltr" className="text-muted-foreground mt-1 text-sm">
        {perfumer.englishName}
      </p>
      <span className="text-primary mt-3 inline-block text-sm underline-offset-4 group-hover:underline">
        اطلاعات بیشتر
      </span>
    </Link>
  );
}
