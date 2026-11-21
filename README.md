# اطلس رایحه — Scent Atlas

مرجع فارسی معرفی عطرها، نت‌ها و خانواده‌های رایحه. این پروژه در **فاز ۱** فقط معرفی و آموزش است و در فازهای بعدی به فروشگاه آنلاین عطر تبدیل می‌شود.

## تکنولوژی‌ها (فاز فعلی — فرانت‌اند)

| مورد            | تکنولوژی                               |
| --------------- | -------------------------------------- |
| زبان            | TypeScript                             |
| فریم‌ورک        | Next.js (App Router) + React           |
| استایل          | Tailwind CSS v4                        |
| کامپوننت‌ها     | shadcn/ui (پریست Nova با پشتیبانی RTL) |
| فونت            | Vazirmatn                              |
| اعتبارسنجی      | Zod                                    |
| مدیریت فرم      | React Hook Form                        |
| تست واحد        | Vitest                                 |
| تست رابط کاربری | Playwright                             |
| فرمت کد         | Prettier                               |
| کیفیت کد        | ESLint                                 |
| مدیریت پکیج     | pnpm                                   |
| CI              | GitHub Actions                         |
| معماری          | Modular Monolith (ماژول‌محور)          |
| طراحی           | Responsive و RTL                       |

تکنولوژی‌های بک‌اند (Prisma، PostgreSQL، Auth.js، Redis، Meilisearch، Cloudinary و...) در نقشه راه فازهای بعدی تعبیه شده‌اند — بخشی از آن‌ها مثل `docker-compose.yml` و `.env.example` از همین حالا آماده‌اند.

## شروع سریع

پیش‌نیاز: Node.js 20+ و [pnpm](https://pnpm.io)

```bash
# نصب وابستگی‌ها
pnpm install

# اجرای محیط توسعه
pnpm dev
```

سایت روی [http://localhost:3000](http://localhost:3000) بالا می‌آید.

## اسکریپت‌ها

| دستور               | توضیح                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------- |
| `pnpm dev`          | اجرای سرور توسعه                                                                             |
| `pnpm build`        | بیلد پروداکشن                                                                                |
| `pnpm start`        | اجرای نسخه بیلدشده                                                                           |
| `pnpm lint`         | بررسی کیفیت کد با ESLint                                                                     |
| `pnpm typecheck`    | بررسی تایپ‌ها با TypeScript                                                                  |
| `pnpm format`       | فرمت‌کردن کل کدبیس با Prettier                                                               |
| `pnpm format:check` | فقط بررسی فرمت                                                                               |
| `pnpm test`         | اجرای تست‌های واحد (Vitest)                                                                  |
| `pnpm test:watch`   | تست‌ها در حالت watch                                                                         |
| `pnpm test:e2e`     | تست‌های رابط کاربری (Playwright — مرورگر لازم دارد: `pnpm exec playwright install chromium`) |

## ساختار پروژه (Modular Monolith)

```
src/
├── app/                    # لایه روتیگ Next.js (App Router)
│   ├── (site)/             # گروه صفحات عمومی (با هدر و فوتر مشترک)
│   │   ├── page.tsx        # صفحه اصلی
│   │   ├── perfumes/       # لیست عطرها + صفحه جزئیات [slug]
│   │   ├── notes/          # نت‌ها و خانواده‌های رایحه
│   │   └── about/          # درباره ما و نقشه راه
│   ├── layout.tsx          # لایه روت (فونت، RTL، تم، متادیتا)
│   ├── sitemap.ts          # Sitemap
│   └── robots.ts           # Robots.txt
├── modules/                # ماژول‌های دامنه (منطق کسب‌وکار)
│   ├── perfumes/           # تایپ‌ها، داده‌ها، کوئری‌ها و کامپوننت‌های عطر
│   ├── notes/              # خانواده‌های رایحه و هرم نت‌ها
│   └── newsletter/         # فرم خبرنامه (Zod + React Hook Form)
├── components/
│   ├── ui/                 # کامپوننت‌های shadcn/ui
│   ├── layout/             # هدر، فوتر، تم (Dark/Light)
│   └── seo/                # کامپوننت JSON-LD
├── lib/                    # ابزارهای مشترک (site-config، format، utils)
└── types/                  # تایپ‌های مشترک
tests/
├── unit/                   # تست‌های Vitest
└── e2e/                    # تست‌های Playwright
```

> در فاز بک‌اند، هر ماژول داخل `src/modules/` سرور اکشن‌ها، سرویس‌ها و اسکیمای Prisma خودش را در همان پوشه نگه می‌دارد (معماری Modular Monolith).

## SEO

- Metadata سراسری + `generateMetadata` برای هر عطر
- `sitemap.xml` و `robots.txt` داینامیک
- داده ساختاریافته Schema.org (WebSite، Organization، ItemList، Article)
- URL های فارسی‌دوست و canonical برای هر صفحه

## متغیرهای محیطی

`.env.example` را کپی کنید و مقادیر را تنظیم کنید:

```bash
cp .env.example .env.local
```

فعلاً فقط `NEXT_PUBLIC_SITE_URL` لازم است؛ بقیه متغیرها برای فازهای بعدی کامنت شده‌اند.

## استقرار

- **سایت:** Vercel (بدون تنظیمات اضافی — فقط مخزن را متصل کنید)
- **دیتابیس (فاز بعد):** Neon یا Supabase — یا محیط توسعه لوکال با `docker compose up -d`
- **CI:** روی push به `main` یا هر PR، لینت + تایپ‌چک + تست + بیلد + تست E2E اجرا می‌شود (`.github/workflows/ci.yml`)

## نقشه راه

- [x] **فاز ۱** — معرفی نت‌ها، خانواده‌های رایحه و عطرها (این نسخه)
- [ ] **فاز ۲** — فروشگاه آنلاین: سبد خرید، پرداخت، پنل مدیریت
- [ ] **فاز ۳** — حساب کاربری، امتیازدهی و نظرات

## تصاویر عطرها

- فایل عکس هر عطر در `public/perfumes/<slug>.jpg` قرار می‌گیرد و مسیر آن در فیلد `image` داخل `src/modules/perfumes/data/perfumes.ts` ست می‌شود؛ در نبود عکس، بلوک گرادیانی جایگزین نمایش داده می‌شود.
- عکس «آکوا دی جیو» از [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Acqua_di_Gio.jpg) با مجوز **CC BY-SA 2.0** دریافت شده است.
- عکس‌های واقعی سایر برندها (مثل Sauvage و Bleu de Chanel) به‌دلیل کپی‌رایت در منابع آزاد موجود نیستند؛ می‌توانید عکس‌های خودتان را با همان ساختار بالا اضافه کنید.
