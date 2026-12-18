# لایه بک‌اند — Scent Atlas

تمام کد سرور فقط در این پوشه زندگی می‌کند؛ هیچ UI یا کامپوننتی اینجا نیست. مسیر `@backend/*` در
`tsconfig.json` به همین پوشه اشاره می‌کند تا از Route Handlerها و Server Componentها بدون مسیر
نسبی استفاده شود.

## ساختار

```
backend/
├── db/
│   ├── index.ts        # باز کردن اتصال SQLite (node:sqlite) + مهاجرت + seed
│   ├── migrations.ts   # اسکیمای نسخه‌دار (v1 تا v3)
│   └── seed.ts         # همگام‌سازی کاتالوگ JSON با دیتابیس
├── repositories/       # دسترسی داده، فقط SQL و تبدیل ردیف به تایپ
│   ├── families.ts
│   ├── feedback.ts
│   ├── newsletter.ts
│   ├── notes.ts
│   ├── perfumes.ts
│   ├── reviews.ts
│   ├── sessions.ts
│   ├── stats.ts
│   ├── submissions.ts
│   └── users.ts
├── services/           # منطق دامنه
│   ├── auth.ts         # scrypt، ثبت‌نام/ورود، نقش ادمین
│   ├── search.ts       # ساخت ایندکس جست‌وجو
│   └── uploads.ts      # ذخیره و خواندن عکس معرفی عطر
└── http/               # ابزار مشترک Route Handlerها
    ├── guards.ts       # requireUser / requireAdmin
    ├── rate-limit.ts   # محدودیت نرخ در حافظه
    ├── responses.ts    # پاسخ‌های استاندارد JSON
    ├── session.ts      # کوکی نشست و خواندن کاربر جاری
    └── validation.ts   # اعتبارسنجی بدنه با Zod
```

Route Handlerها در `src/app/api/**` نازک هستند: اعتبارسنجی ورودی + فراخوانی ریپازیتوری/سرویس +
برگرداندن پاسخ. صفحه‌های سروری (Server Component) هم می‌توانند مستقیم ریپازیتوری را صدا بزنند؛
در این صورت داده بدون رفت‌وبرگشت HTTP رندر می‌شود.

## دیتابیس

- موتور: SQLite داخلی Node (`node:sqlite`)، بدون وابستگی خارجی.
- فایل پیش‌فرض: `data/scent-atlas.db` (در git نیست)؛ با `SCENT_ATLAS_DB` قابل تغییر است.
- بازسازی کامل: `pnpm db:reset`.
- جدول‌ها: کاتالوگ (`perfumes`, `brands`, `notes`, `families`, `perfume_notes`, `perfume_seasons`)،
  کاربران (`users`, `sessions`) و محتوای کاربر (`reviews`, `perfume_submissions`,
  `newsletter_subscribers`, `feedback_messages`).
- مهاجرت‌ها فقط افزایشی‌اند (`migrations.ts`)؛ نسخه اعمال‌شده در `schema_migrations` ذخیره می‌شود.

## احراز هویت

- رمز عبور با **scrypt** (N=16384, r=8, p=1) و نمک تصادفی هش می‌شود؛ قالب: `scrypt$N$r$p$salt$hash`.
- پس از ورود/ثبت‌نام یک توکن تصادفی ۳۲ بایتی در کوکی `sa_session` قرار می‌گیرد
  (`httpOnly`, `sameSite=lax`, `secure` روی HTTPS).
- در دیتابیس فقط **SHA-256** توکن ذخیره می‌شود (`sessions.token_hash`)؛ عمر نشست ۷ روز است.
- ایمیل‌های فهرست `ADMIN_EMAILS` (جدا شده با کاما) هنگام ثبت‌نام/ورود نقش `admin` می‌گیرند.
- محدودیت نرخ ورود/ثبت‌نام/فرم‌ها در حافظه پروسه است؛ در استقرار چندنمونه‌ای باید به Redis منتقل شود.

## API

| مسیر                          | متد      | توضیح                                    |
| ----------------------------- | -------- | ---------------------------------------- |
| `/api/auth/register`          | POST     | ثبت‌نام + ورود خودکار                    |
| `/api/auth/login`             | POST     | ورود با ایمیل و رمز                      |
| `/api/auth/logout`            | POST     | خروج و باطل‌کردن نشست                    |
| `/api/auth/me`                | GET      | کاربر جاری (برای منوی هدر)               |
| `/api/perfumes`               | GET      | فهرست صفحه‌بندی‌شده با فیلتر/جست‌وجو     |
| `/api/perfumes/[slug]`        | GET      | جزئیات عطر                               |
| `/api/perfumes/[slug]`        | PATCH    | تغییر «شاخص» — ادمین                     |
| `/api/notes`                  | GET      | فهرست نت‌ها                              |
| `/api/notes/[slug]`           | GET      | یک نت + عطرهای مرتبط                     |
| `/api/families`               | GET      | خانواده‌های رایحه                        |
| `/api/search`                 | GET      | جست‌وجوی سراسری                          |
| `/api/reviews?slug=`          | GET/POST | خواندن/ثبت نظر عطر                       |
| `/api/perfume-submissions`    | POST     | ثبت معرفی عطر (JSON یا multipart با عکس) |
| `/api/admin/submissions/[id]` | PATCH    | تأیید/رد معرفی — ادمین                   |
| `/api/newsletter`             | POST     | عضویت خبرنامه                            |
| `/api/feedback`               | POST     | ثبت بازخورد                              |
| `/api/uploads/[name]`         | GET      | نمایش عکس معرفی — ادمین                  |

خطاها همیشه به شکل `{ "error": "...", "issues"?: { "field": "..." } }` با کد وضعیت مناسب برمی‌گردند.

## ماتریس دسترسی API

هر Route Handler باید دقیقاً یکی از سه سیاست زیر را داشته باشد:

- **عمومی**: بدون نشست قابل استفاده است؛ اگر نشست وجود داشته باشد فقط برای شخصی‌سازی پاسخ خوانده می‌شود.
- **کاربر**: با `requireUser()` محافظت می‌شود؛ مهمان پاسخ `401` با پیام «برای ادامه باید وارد حساب شوید» می‌گیرد.
- **ادمین**: با `requireAdmin()` محافظت می‌شود؛ مهمان `401` و کاربر عادی `403` می‌گیرد.

### عمومی

| مسیر                        | متد  | توضیح                                   |
| --------------------------- | ---- | --------------------------------------- |
| `/api/auth/register`        | POST | ثبت‌نام + ورود خودکار                   |
| `/api/auth/login`           | POST | ورود با ایمیل و رمز                     |
| `/api/auth/logout`          | POST | خروج و باطل‌کردن نشست                   |
| `/api/auth/me`              | GET  | کاربر جاری یا `null` برای مهمان         |
| `/api/perfumes`             | GET  | فهرست صفحه‌بندی‌شده عطرها               |
| `/api/perfumes/[slug]`      | GET  | جزئیات عطر                              |
| `/api/perfumes/actions`     | GET  | وضعیت لایک/ذخیرهٔ دسته‌ای (نشست اختیاری) |
| `/api/perfumes/[slug]/like` | GET  | شمارنده و وضعیت لایک (نشست اختیاری)     |
| `/api/perfumes/[slug]/save` | GET  | شمارنده و وضعیت ذخیره (نشست اختیاری)    |
| `/api/notes`                | GET  | فهرست نت‌ها                             |
| `/api/notes/[slug]`         | GET  | یک نت + عطرهای مرتبط                    |
| `/api/families`             | GET  | خانواده‌های رایحه                       |
| `/api/search`               | GET  | جست‌وجوی سراسری                         |
| `/api/reviews?slug=`        | GET  | خواندن نظرهای یک عطر                    |
| `/api/media/[name]`         | GET  | نمایش عکس معرفی عطر                     |

### کاربر واردشده (`requireUser`)

| مسیر                        | متد   | توضیح                                    |
| --------------------------- | ----- | ---------------------------------------- |
| `/api/account/profile`      | PATCH | ویرایش نام نمایشی پروفایل                |
| `/api/reviews`              | POST  | ثبت نظر عطر                              |
| `/api/perfume-submissions`  | POST  | ثبت معرفی عطر (JSON یا multipart با عکس) |
| `/api/perfumes/[slug]/like` | POST  | لایک/لغو لایک عطر                        |
| `/api/perfumes/[slug]/save` | POST  | ذخیره/لغو ذخیره عطر                      |
| `/api/newsletter`           | POST  | عضویت در خبرنامه                         |
| `/api/feedback`             | POST  | ثبت بازخورد                              |

### ادمین (`requireAdmin`)

| مسیر                          | متد                      | توضیح                        |
| ----------------------------- | ------------------------ | ---------------------------- |
| `/api/admin/articles`         | GET, POST, PATCH, DELETE | مدیریت مقاله‌ها              |
| `/api/admin/banners`          | GET, POST, PATCH, DELETE | مدیریت بنرها                 |
| `/api/admin/media`            | GET, POST, DELETE        | مدیریت رسانه‌ها              |
| `/api/admin/pages/about`      | GET, PATCH               | مدیریت محتوای صفحه درباره ما |
| `/api/admin/perfumes`         | GET, POST                | فهرست و ساخت عطر             |
| `/api/admin/perfumes/[slug]`  | GET, PATCH, DELETE       | مدیریت یک عطر                |
| `/api/admin/submissions/[id]` | PATCH                    | تأیید/رد معرفی عطر           |
| `/api/admin/taxonomy`         | POST, PATCH, DELETE      | مدیریت خانواده‌ها و نت‌ها    |
| `/api/admin/users/[id]`       | PATCH                    | مدیریت نقش کاربران           |
| `/api/perfumes/[slug]`        | PATCH                    | تغییر «شاخص» عطر             |
| `/api/uploads/[name]`         | GET                      | نمایش خصوصی عکس معرفی        |

## تست

- `pnpm test` — تست‌های واحد با دیتابیس `:memory:` (در `vitest.setup.ts` تنظیم می‌شود).
- `pnpm test:e2e` — سناریوهای واقعی ثبت‌نام، ورود، نظر، خبرنامه و پنل مدیریت.
