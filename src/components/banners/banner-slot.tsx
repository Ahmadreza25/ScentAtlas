import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { cn } from "cn";
import { listActiveBanners, type Banner, type BannerPlacement } from "@backend/repositories/banners";

const placementLabels: Record<BannerPlacement, string> = {
  "home-top": "تبلیغ بالای صفحه اصلی",
  "home-middle": "تبلیغ میانه صفحه اصلی",
  "home-bottom": "تبلیغ پایین صفحه اصلی",
  "perfumes-top": "تبلیغ بالای فهرست عطرها",
  "perfume-detail": "تبلیغ صفحه عطر",
  "articles-top": "تبلیغ بالای فهرست مقالات",
  "article-detail": "تبلیغ صفحه مقاله",
};

/** قاب بنر: تصویر پس‌زمینه، پرده گرادیانی و متن‌های کمپین روی تصویر */
function BannerCard({ banner, compact }: { banner: Banner; compact: boolean }) {
  const external = banner.linkUrl ? /^https?:\/\//i.test(banner.linkUrl) : false;

  const body = (
    <div className="bg-card relative overflow-hidden rounded-[calc(1.5rem-1px)]">
      <div className={cn("relative w-full", compact ? "aspect-[16/10]" : "aspect-[16/9] sm:aspect-[21/8]")}>
        <Image
          src={banner.imageUrl}
          alt={banner.title}
          fill
          sizes={compact ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 1024px) 100vw, 1200px"}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          unoptimized={banner.imageUrl.startsWith("/api/")}
        />
        {/* پرده گرادیانی برای خوانایی متن روی هر تصویری */}
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/75 via-black/30 to-black/5" />
        <span className="absolute start-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-sm">
          تبلیغ
        </span>
        {banner.linkUrl ? (
          <span className="text-cocoa absolute end-3 top-3 flex size-9 items-center justify-center rounded-full bg-white/90 shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5">
            <ExternalLink className="size-4" aria-hidden />
          </span>
        ) : null}
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-1.5 p-5 text-white sm:p-7">
          <h3 className={cn("font-black drop-shadow-sm", compact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl")}>
            {banner.title}
          </h3>
          {banner.subtitle ? (
            <p
              className={cn(
                "text-white/85 max-w-2xl leading-6",
                compact ? "text-xs sm:text-sm" : "text-sm sm:text-base",
              )}
            >
              {banner.subtitle}
            </p>
          ) : null}
          {banner.linkUrl && banner.ctaLabel ? (
            <span
              className={cn(
                "text-cocoa bg-white/90 mt-1 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-bold shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5",
                compact ? "text-xs" : "text-xs sm:text-sm",
              )}
            >
              {banner.ctaLabel}
              <ArrowLeft className="size-3.5" aria-hidden />
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );

  const shell = cn(
    "group from-brand-from/45 via-peach-light/35 to-gold/35 relative block rounded-3xl bg-linear-to-br p-px shadow-sm transition-shadow duration-300",
    banner.linkUrl && "focus-visible:ring-ring outline-none hover:shadow-xl focus-visible:ring-2",
  );

  if (!banner.linkUrl) {
    return <div className={shell}>{body}</div>;
  }

  return (
    <Link
      href={banner.linkUrl}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      title={banner.title}
      className={shell}
    >
      {body}
    </Link>
  );
}

/**
 * بنرهای فعال و داخل بازه تاریخ یک جایگاه؛ در نبود بنر چیزی رندر نمی‌شود.
 * className فاصله‌های ظرف را تعیین می‌کند تا در صفحه‌های مختلف جا شود.
 */
export function BannerSlot({ placement, className }: { placement: BannerPlacement; className?: string }) {
  const banners = listActiveBanners(placement);
  if (banners.length === 0) return null;

  return (
    <section aria-label={placementLabels[placement]} className={cn("w-full", className ?? "px-6 py-6")}>
      <div className={cn(banners.length > 1 && "grid gap-4 md:grid-cols-2")}>
        {banners.map((banner) => (
          <BannerCard key={banner.id} banner={banner} compact={banners.length > 1} />
        ))}
      </div>
    </section>
  );
}
