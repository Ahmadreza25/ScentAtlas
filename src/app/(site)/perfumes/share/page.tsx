import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { CirclePlus } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { PerfumeShareForm } from "@/modules/perfume-submissions/components/perfume-share-form";
import { getSessionUser } from "@backend/http/session";

export const metadata: Metadata = {
  title: "معرفی عطر",
  description:
    "عطر موردعلاقه‌تان را با عکس، توضیحات و تجربه شخصی معرفی کنید و با بقیه عاشقان عطر به اشتراک بگذارید.",
  alternates: { canonical: "/perfumes/share" },
};

export default function SharePerfumePage() {
  return (
    <Suspense fallback={null}>
      <ShareGate />
    </Suspense>
  );
}

/** گیت لاگین: کاربر ناشناس به صفحه ورود هدایت می‌شود */
async function ShareGate() {
  // فرم به کوکی نشست وابسته است؛ باید در زمان درخواست رندر شود
  await connection();
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/perfumes/share");

  return <ShareContent />;
}

function ShareContent() {
  return (
    <div className="w-full px-6 py-12">
      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/">خانه</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/perfumes">عطرها</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>معرفی عطر</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="mb-10">
        <Badge variant="secondary" className="mb-4 gap-1.5">
          <CirclePlus aria-hidden />
          معرفی عطر
        </Badge>
        <h1 className="text-3xl font-black sm:text-4xl">عطر موردعلاقه‌ات را معرفی کن</h1>
        <p className="text-muted-foreground mt-3 max-w-2xl leading-7">
          عکسی از شیشه عطر، توضیح کوتاهی درباره رایحه‌اش و تجربه شخصی‌ات را با بقیه به اشتراک بگذار. معرفی‌ها
          پس از بررسی منتشر می‌شوند.
        </p>
      </header>

      <PerfumeShareForm />
    </div>
  );
}
