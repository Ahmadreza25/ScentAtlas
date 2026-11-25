import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, FileText, Images, Megaphone, SprayCan } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AdminDashboard } from "@/modules/admin/components/admin-dashboard";
import { AdminSkeleton } from "@/modules/admin/components/admin-skeleton";
import { WorkflowStrip } from "@/modules/admin/components/workflow-strip";
import { requireAdminPage } from "@/modules/admin/lib/page-guard";
import { countPerfumesByStatus } from "@backend/repositories/admin-perfumes";
import { countArticles } from "@backend/repositories/articles";
import { countBanners } from "@backend/repositories/banners";
import { countMedia } from "@backend/repositories/media";
import { toFaDigits } from "@/lib/format";

export const metadata: Metadata = {
  title: "پنل مدیریت",
  description: "مدیریت کاتالوگ، محتوا و تنظیمات اطلس رایحه.",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  await requireAdminPage("/admin");
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {

  const perfumes = countPerfumesByStatus();
  const articles = countArticles();
  const banners = countBanners();
  const mediaCount = countMedia();

  const cards = [
    {
      label: "عطرها",
      value: `${toFaDigits(perfumes.published)} منتشرشده`,
      note: `${toFaDigits(perfumes.draft)} پیش‌نویس`,
      href: "/admin/perfumes",
      icon: SprayCan,
    },
    {
      label: "مقالات",
      value: `${toFaDigits(articles.published)} منتشرشده`,
      note: `${toFaDigits(articles.draft)} پیش‌نویس`,
      href: "/admin/content",
      icon: FileText,
    },
    {
      label: "بنرها",
      value: `${toFaDigits(banners.active)} فعال`,
      note: `${toFaDigits(banners.total)} در مجموع`,
      href: "/admin/banners",
      icon: Megaphone,
    },
    {
      label: "کتابخانه رسانه",
      value: `${toFaDigits(mediaCount)} فایل`,
      note: "تصاویر آپلودی",
      href: "/admin/media",
      icon: Images,
    },
  ];

  return (
    <div className="space-y-8">
      <header>
        <Badge variant="secondary">مدیریت سایت</Badge>
        <h1 className="mt-3 text-3xl font-black">پنل مدیریت اطلس رایحه</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
          از اینجا عطرها، دسته‌بندی‌ها، بنرها، رسانه، مقالات، کاربران و سئو را مدیریت کنید. هر محتوا از مسیر
          پیش‌نویس ← پیش‌نمایش ← انتشار به سایت می‌رسد.
        </p>
      </header>

      <WorkflowStrip current={0} />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.href} href={card.href} className="group focus-visible:ring-ring rounded-xl outline-none focus-visible:ring-2">
            <Card className="h-full transition-colors group-hover:border-primary/40">
              <CardContent className="flex items-start justify-between gap-3 p-5">
                <div>
                  <p className="text-muted-foreground text-xs">{card.label}</p>
                  <p className="mt-1 text-lg font-black">{card.value}</p>
                  <p className="text-muted-foreground text-xs">{card.note}</p>
                </div>
                <card.icon className="text-muted-foreground size-5" aria-hidden />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Button asChild size="lg" className="justify-between">
          <Link href="/admin/perfumes/new">
            افزودن عطر جدید
            <ArrowLeft aria-hidden />
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="justify-between">
          <Link href="/admin/content">
            نوشتن مقاله تازه
            <ArrowLeft aria-hidden />
          </Link>
        </Button>
      </div>

      <AdminDashboard />
    </div>
  );
}
