import type { Metadata } from "next";
import { CircleCheck, CircleDashed, Rocket, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FeedbackForm } from "@/modules/feedback/components/feedback-form";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "درباره ما",
  description: `درباره ${siteConfig.name}؛ پروژه‌ای برای آشنایی فارسی‌زبانان با دنیای عطر و رایحه و به‌زودی فروشگاه آنلاین عطر.`,
  alternates: { canonical: "/about" },
};

const roadmap = [
  {
    phase: "فاز ۱",
    title: "معرفی نت‌ها و عطرها",
    status: "در حال اجرا",
    statusVariant: "secondary" as const,
    icon: CircleCheck,
    description: "مرجع فارسی برای آشنایی با عطرها، خانواده‌های رایحه و هرم نت‌ها — همین نسخه فعلی سایت.",
  },
  {
    phase: "فاز ۲",
    title: "فروشگاه آنلاین",
    status: "به‌زودی",
    statusVariant: "default" as const,
    icon: Rocket,
    description: "امکان خرید عطرهای معرفی‌شده با سبد خرید، پرداخت آنلاین و مدیریت سفارش‌ها.",
  },
  {
    phase: "فاز ۳",
    title: "حساب کاربری و نظرات",
    status: "برنامه‌ریزی‌شده",
    statusVariant: "outline" as const,
    icon: CircleDashed,
    description: "ثبت‌نام کاربران، امتیازدهی به عطرها و نوشتن تجربه‌های شخصی.",
  },
];

const currentStack = [
  "Next.js",
  "TypeScript",
  "Tailwind CSS",
  "shadcn/ui",
  "React Hook Form",
  "Zod",
  "Vitest",
  "Playwright",
];

const upcomingStack = ["Prisma", "PostgreSQL", "Auth.js", "Redis", "Meilisearch", "Cloudinary"];

export default function AboutPage() {
  return (
    <div className="w-full px-6 py-12">
      <header className="mb-10">
        <Badge variant="secondary" className="mb-4 gap-1.5">
          <Sparkles className="size-3" aria-hidden />
          درباره پروژه
        </Badge>
        <h1 className="text-3xl font-black sm:text-4xl">درباره {siteConfig.name}</h1>
      </header>

      <div className="text-muted-foreground space-y-5 leading-8">
        <p>
          {siteConfig.name} یک پروژه فارسی برای نزدیک‌کردن دنیای عطر به فارسی‌زبان‌هاست. هدف ما این است که
          انتخاب عطر از یک تصمیم سلیقه‌ای و تصادفی، به یک انتخاب آگاهانه و لذت‌بخش تبدیل شود؛ به همین دلیل هر
          عطر را با هرم نت‌ها، خانواده رایحه، فصل مناسب و شدت ماندگاری معرفی می‌کنیم.
        </p>
        <p>
          در گام اول فقط معرفی و آموزش داریم؛ اما نقشه راه پروژه بلندمدت است و در فازهای بعدی به یک فروشگاه
          کامل عطر تبدیل می‌شود.
        </p>
      </div>

      <section className="mt-12" aria-label="نقشه راه">
        <h2 className="mb-6 text-2xl font-black">نقشه راه</h2>
        <div className="space-y-4">
          {roadmap.map((item) => (
            <Card key={item.phase}>
              <CardHeader className="flex items-center gap-3">
                <span className="from-brand-from to-brand-to flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br text-white">
                  <item.icon className="size-5" aria-hidden />
                </span>
                <div className="flex-1">
                  <CardTitle className="flex flex-wrap items-center gap-2 text-base">
                    {item.phase} — {item.title}
                    <Badge variant={item.statusVariant}>{item.status}</Badge>
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm leading-6">{item.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-12" aria-label="تکنولوژی‌ها">
        <h2 className="mb-6 text-2xl font-black">زیرساخت فنی</h2>
        <p className="text-muted-foreground mb-4 text-sm">
          ستون‌های فعلی پروژه که همین حالا استفاده می‌شوند:
        </p>
        <div className="flex flex-wrap gap-2">
          {currentStack.map((tech) => (
            <Badge key={tech} variant="secondary">
              {tech}
            </Badge>
          ))}
        </div>
        <p className="text-muted-foreground mt-8 mb-4 text-sm">
          و این‌ها از قبل در نقشه راه تعبیه شده‌اند و در فازهای بعدی اضافه می‌شوند:
        </p>
        <div className="flex flex-wrap gap-2">
          {upcomingStack.map((tech) => (
            <Badge key={tech} variant="outline" className="text-muted-foreground">
              {tech} *
            </Badge>
          ))}
        </div>
        <p className="text-muted-foreground mt-3 text-xs">* برای فازهای بک‌اند و فروشگاه</p>
      </section>

      <section className="mt-12" aria-labelledby="feedback-title">
        <div className="mb-6">
          <h2 id="feedback-title" className="text-2xl font-black">
            نظر شما
          </h2>
          <p className="text-muted-foreground mt-2 text-sm leading-6">
            تجربه‌تان از اطلس رایحه را بنویسید؛ در فاز بعدی نظرات همین‌جا نمایش داده می‌شوند.
          </p>
        </div>
        <Card>
          <CardContent>
            <FeedbackForm />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
