/**
 * آدرس پایه سایت — منبع metadataBase، canonical، sitemap، robots و JSON-LD.
 *
 * ترتیب: `NEXT_PUBLIC_SITE_URL` → `VERCEL_URL` (استقرار پلتفرم) → localhost.
 * در استقرار پروداکشن که هیچ‌کدام تنظیم نشده باشد، بیلد با خطای واضح fail می‌شود
 * تا هرگز URLهای SEO به localhost اشاره نکنند. اسلش انتهایی حذف می‌شود تا
 * URLهای ترکیبی (مثل sitemap) اسلش دوتایی نداشته باشند.
 */
interface SiteUrlEnv {
  NEXT_PUBLIC_SITE_URL?: string | undefined;
  VERCEL_URL?: string | undefined;
  VERCEL_ENV?: string | undefined;
  NODE_ENV?: string | undefined;
}

export function resolveSiteUrl({ env = process.env }: { env?: SiteUrlEnv } = {}): string {
  const raw = env.NEXT_PUBLIC_SITE_URL ?? (env.VERCEL_URL ? `https://${env.VERCEL_URL}` : undefined);

  if (!raw) {
    if (env.NODE_ENV === "production" && env.VERCEL_ENV === "production") {
      throw new Error(
        "متغیر NEXT_PUBLIC_SITE_URL برای بیلد پروداکشن الزامی است؛ URLهای canonical، sitemap و robots به آن وابسته‌اند.",
      );
    }
    return "http://localhost:3000";
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(
      `NEXT_PUBLIC_SITE_URL معتبر نیست: «${raw}» — یک URL کامل مثل https://example.com تنظیم کنید.`,
    );
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error(
      `NEXT_PUBLIC_SITE_URL باید با http یا https شروع شود: «${raw}»`,
    );
  }

  // حذف اسلش(های) انتهایی تا ترکیب با مسیرها اسلش دوتایی نسازد
  return raw.replace(/\/+$/, "");
}

export const siteConfig = {
  name: "اطلس رایحه",
  englishName: "Scent Atlas",
  description:
    "مرجع فارسی معرفی عطرها، نت‌ها و خانواده‌های رایحه؛ از نت آغازین تا پایه را به زبان ساده کشف کنید و عطر مناسب خود را پیدا کنید.",
  url: resolveSiteUrl(),
  nav: [
    { title: "خانه", href: "/" },
    { title: "عطرها", href: "/perfumes" },
    { title: "برندها", href: "/brands" },
    { title: "معرفی عطر", href: "/perfumes/share" },
    { title: "نت‌ها و رایحه‌ها", href: "/notes" },
    { title: "مقالات", href: "/articles" },
    { title: "درباره ما", href: "/about" },
  ],
} as const;
