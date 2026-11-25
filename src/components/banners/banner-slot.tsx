import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import { listActiveBanners, type BannerPlacement } from "@backend/repositories/banners";

/**
 * بنرهای فعال و داخل بازه تاریخ یک جایگاه؛ در نبود بنر چیزی رندر نمی‌شود.
 * className فاصله‌های ظرف را تعیین می‌کند تا در صفحه‌های مختلف جا شود.
 */
export function BannerSlot({ placement, className }: { placement: BannerPlacement; className?: string }) {
  const banners = listActiveBanners(placement);
  if (banners.length === 0) return null;

  return (
    <section aria-label="بنر تبلیغاتی" className={cn("w-full space-y-4", className ?? "px-6 pt-6")}>
      {banners.map((banner) => {
        const image = (
          <span className="relative block aspect-[3/1] w-full overflow-hidden rounded-2xl border bg-white">
            <Image
              src={banner.imageUrl}
              alt={banner.title}
              fill
              sizes="100vw"
              className="object-cover"
              unoptimized={banner.imageUrl.startsWith("/api/media/")}
            />
            <span className="sr-only">{banner.title}</span>
          </span>
        );

        if (!banner.linkUrl) {
          return <div key={banner.id}>{image}</div>;
        }

        const external = /^https?:\/\//.test(banner.linkUrl);
        return (
          <Link
            key={banner.id}
            href={banner.linkUrl}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            className="focus-visible:ring-ring block rounded-2xl outline-none focus-visible:ring-2"
          >
            {image}
          </Link>
        );
      })}
    </section>
  );
}
