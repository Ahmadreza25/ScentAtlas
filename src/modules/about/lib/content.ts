import { z } from "zod";

/** سبک نشان وضعیت هر فاز در صفحه درباره ما */
export const roadmapStatusVariants = ["secondary", "default", "outline"] as const;

export const aboutRoadmapItemSchema = z.object({
  phase: z.string().trim().min(1, "نام فاز را وارد کنید").max(30, "نام فاز حداکثر ۳۰ حرف"),
  title: z.string().trim().min(2, "عنوان فاز حداقل ۲ حرف").max(80, "عنوان فاز حداکثر ۸۰ حرف"),
  status: z.string().trim().min(1, "وضعیت فاز را وارد کنید").max(30, "وضعیت فاز حداکثر ۳۰ حرف"),
  statusVariant: z.enum(roadmapStatusVariants, { error: "سبک نشان وضعیت را انتخاب کنید" }),
  description: z.string().trim().min(5, "توضیح فاز حداقل ۵ حرف").max(300, "توضیح فاز حداکثر ۳۰۰ حرف"),
});

/** محتوای قابل ویرایش صفحه «درباره ما»؛ در جدول site_pages به شکل JSON ذخیره می‌شود */
export const aboutContentSchema = z.object({
  badge: z.string().trim().min(1, "برچسب بالای صفحه را وارد کنید").max(60, "برچسب حداکثر ۶۰ حرف"),
  title: z.string().trim().min(2, "عنوان صفحه حداقل ۲ حرف").max(120, "عنوان صفحه حداکثر ۱۲۰ حرف"),
  intro: z
    .string()
    .trim()
    .min(20, "متن معرفی حداقل ۲۰ حرف باشد")
    .max(6000, "متن معرفی حداکثر ۶۰۰۰ حرف")
    .refine(
      (value) => value.split(/\n\s*\n/).filter((paragraph) => paragraph.trim()).length > 0,
      "حداقل یک پاراگراف بنویسید",
    ),
  roadmapTitle: z.string().trim().min(1, "عنوان بخش نقشه راه را وارد کنید").max(80, "عنوان حداکثر ۸۰ حرف"),
  roadmap: z.array(aboutRoadmapItemSchema).max(8, "حداکثر ۸ فاز قابل تعریف است"),
  techTitle: z.string().trim().min(1, "عنوان بخش زیرساخت را وارد کنید").max(80, "عنوان حداکثر ۸۰ حرف"),
  currentStackNote: z.string().trim().min(1, "توضیح فناوری‌های فعلی را وارد کنید").max(200, "حداکثر ۲۰۰ حرف"),
  currentStack: z.array(z.string().trim().min(1).max(40, "هر فناوری حداکثر ۴۰ حرف")).max(30),
  upcomingStackNote: z
    .string()
    .trim()
    .min(1, "توضیح فناوری‌های آینده را وارد کنید")
    .max(200, "حداکثر ۲۰۰ حرف"),
  upcomingStack: z.array(z.string().trim().min(1).max(40, "هر فناوری حداکثر ۴۰ حرف")).max(30),
  upcomingNote: z.string().trim().max(200, "توضیح پانویس حداکثر ۲۰۰ حرف"),
  feedbackTitle: z.string().trim().min(1, "عنوان بخش نظر را وارد کنید").max(80, "عنوان حداکثر ۸۰ حرف"),
  feedbackDescription: z
    .string()
    .trim()
    .min(1, "توضیح بخش نظر را وارد کنید")
    .max(300, "توضیح بخش نظر حداکثر ۳۰۰ حرف"),
  seoTitle: z.string().trim().max(70, "عنوان سئو حداکثر ۷۰ حرف"),
  seoDescription: z.string().trim().max(160, "توضیح سئو حداکثر ۱۶۰ حرف"),
});

export type AboutRoadmapItem = z.infer<typeof aboutRoadmapItemSchema>;
export type AboutContent = z.infer<typeof aboutContentSchema>;

/** محتوای پیش‌فرض صفحه؛ وقتی هنوز چیزی در پنل ذخیره نشده باشد استفاده می‌شود */
export const defaultAboutContent: AboutContent = {
  badge: "درباره پروژه",
  title: "درباره اطلس رایحه",
  intro: `اطلس رایحه یک پروژه فارسی برای نزدیک‌کردن دنیای عطر به فارسی‌زبان‌هاست. هدف ما این است که انتخاب عطر از یک تصمیم سلیقه‌ای و تصادفی، به یک انتخاب آگاهانه و لذت‌بخش تبدیل شود؛ به همین دلیل هر عطر را با هرم نت‌ها، خانواده رایحه، فصل مناسب و شدت ماندگاری معرفی می‌کنیم.

در گام اول فقط معرفی و آموزش داریم؛ اما نقشه راه پروژه بلندمدت است و در فازهای بعدی به یک فروشگاه کامل عطر تبدیل می‌شود.`,
  roadmapTitle: "نقشه راه",
  roadmap: [
    {
      phase: "فاز ۱",
      title: "معرفی نت‌ها و عطرها",
      status: "در حال اجرا",
      statusVariant: "secondary",
      description: "مرجع فارسی برای آشنایی با عطرها، خانواده‌های رایحه و هرم نت‌ها — همین نسخه فعلی سایت.",
    },
    {
      phase: "فاز ۲",
      title: "فروشگاه آنلاین",
      status: "به‌زودی",
      statusVariant: "default",
      description: "امکان خرید عطرهای معرفی‌شده با سبد خرید، پرداخت آنلاین و مدیریت سفارش‌ها.",
    },
    {
      phase: "فاز ۳",
      title: "حساب کاربری و نظرات",
      status: "برنامه‌ریزی‌شده",
      statusVariant: "outline",
      description: "ثبت‌نام کاربران، امتیازدهی به عطرها و نوشتن تجربه‌های شخصی.",
    },
  ],
  techTitle: "زیرساخت فنی",
  currentStackNote: "ستون‌های فعلی پروژه که همین حالا استفاده می‌شوند:",
  currentStack: [
    "Next.js",
    "TypeScript",
    "Tailwind CSS",
    "shadcn/ui",
    "React Hook Form",
    "Zod",
    "Vitest",
    "Playwright",
  ],
  upcomingStackNote: "و این‌ها از قبل در نقشه راه تعبیه شده‌اند و در فازهای بعدی اضافه می‌شوند:",
  upcomingStack: ["Prisma", "PostgreSQL", "Auth.js", "Redis", "Meilisearch", "Cloudinary"],
  upcomingNote: "* برای فازهای بک‌اند و فروشگاه",
  feedbackTitle: "نظر شما",
  feedbackDescription: "تجربه‌تان از اطلس رایحه را بنویسید؛ در فاز بعدی نظرات همین‌جا نمایش داده می‌شوند.",
  seoTitle: "",
  seoDescription: "",
};

/** متن معرفی را به پاراگراف‌ها می‌شکند؛ پاراگراف‌ها با یک خط خالی از هم جدا می‌شوند */
export function splitParagraphs(value: string): string[] {
  return value
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

/** خواندن محتوای ذخیره‌شده با بازگشت امن به مقدار پیش‌فرض در صورت خرابی داده */
export function parseAboutContent(raw: string | null | undefined): AboutContent {
  if (!raw) return defaultAboutContent;

  try {
    const parsed = aboutContentSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : defaultAboutContent;
  } catch {
    return defaultAboutContent;
  }
}
