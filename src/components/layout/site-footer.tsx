import Link from "next/link";
import { Camera, CodeXml, Send, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/lib/site-config";
import { NewsletterForm } from "@/modules/newsletter/components/newsletter-form";
import { fragranceFamilies } from "@/modules/notes/data/families";

const socialLinks = [
  { icon: Camera, label: "اینستاگرام" },
  { icon: Send, label: "تلگرام" },
  { icon: CodeXml, label: "گیت‌هاب" },
];

export async function SiteFooter() {
  // سال کپی‌رایت هنگام بیلد کش می‌شود (Cache Components در Next.js 16)
  "use cache";
  const faYear = new Intl.DateTimeFormat("fa-IR", { year: "numeric" }).format(new Date());
  const popularFamilies = fragranceFamilies.slice(0, 5);

  return (
    <footer className="bg-muted/40 border-t">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-amber-400 to-rose-500 text-white">
              <Sparkles className="size-5" aria-hidden />
            </span>
            <span className="font-bold">{siteConfig.name}</span>
          </div>
          <p className="text-muted-foreground text-sm leading-6">{siteConfig.description}</p>
          {/* TODO: لینک شبکه‌های اجتماعی بعد از ساخت صفحات رسمی تنظیم می‌شود */}
          <div className="flex items-center gap-1">
            {socialLinks.map(({ icon: Icon, label }) => (
              <Button key={label} variant="ghost" size="icon" asChild>
                <a href="#" aria-label={label}>
                  <Icon className="size-4" aria-hidden />
                </a>
              </Button>
            ))}
          </div>
        </div>

        <nav aria-label="دسترسی سریع">
          <h2 className="mb-3 font-bold">دسترسی سریع</h2>
          <ul className="space-y-2">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="خانواده‌های پرطرفدار">
          <h2 className="mb-3 font-bold">خانواده‌های پرطرفدار</h2>
          <ul className="space-y-2">
            {popularFamilies.map((family) => (
              <li key={family.id}>
                <Link
                  href={`/notes#family-${family.id}`}
                  className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                >
                  {family.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-3">
          <h2 className="font-bold">خبرنامه اطلس رایحه</h2>
          <NewsletterForm />
        </div>
      </div>

      <Separator />

      <div className="text-muted-foreground mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm sm:px-6">
        <p>
          © {faYear} {siteConfig.name} — تمامی حقوق محفوظ است.
        </p>
        <p className="flex items-center gap-2">
          ساخته‌شده با Next.js و Tailwind CSS
          <Badge variant="outline">فروشگاه به‌زودی</Badge>
        </p>
      </div>
    </footer>
  );
}
