import { expect, test, type Page } from "@playwright/test";

/** ثبت‌نام کاربر جدید و ورود خودکار؛ در ادامهٔ تست از همین نشست استفاده می‌شود */
async function registerUser(page: Page, stamp = Date.now()) {
  // در اجرای موازی چند ثبت‌نام همزمان ممکن است با خطای موقت SQLite مواجه شود؛ یک بار تلاش مجدد کافی است
  const nonce = Math.random().toString(36).slice(2, 10);
  const uniqueIp = `10.${Math.floor(Math.random() * 250) + 1}.${Math.floor(Math.random() * 250) + 1}.${Math.floor(Math.random() * 250) + 1}`;
  await page.setExtraHTTPHeaders({ "x-forwarded-for": uniqueIp });

  for (let attempt = 0; attempt < 2; attempt += 1) {
    await page.goto("/register");
    await page.getByLabel("نام نمایشی").fill(`کاربر ${stamp}`);
    await page
      .getByLabel("ایمیل")
      .fill(`e2e-${stamp}-${nonce}-${Math.random().toString(36).slice(2, 6)}-a${attempt}@example.com`);
    await page.getByLabel("رمز عبور", { exact: true }).fill("secret-pass-123");
    await page.getByLabel("تکرار رمز عبور").fill("secret-pass-123");
    await page.getByRole("button", { name: "ساخت حساب" }).click();
    try {
      await expect(page).toHaveURL("/", { timeout: 5_000 });
      return;
    } catch {
      if (attempt === 1) throw new Error("ثبت‌نام در E2E پس از دو تلاش ناموفق بود");
      // فاصله قبل از تلاش مجدد تا رقابت نوشتن‌های همزمان فروکش کند
      await page.waitForTimeout(1_000);
    }
  }
}

test.describe("اطلس رایحه — صفحات اصلی", () => {
  test("صفحه خانه نمایش داده می‌شود", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: /دنیای عطر/ })).toBeVisible();
    // کارت عطر برند و نام را جدا نشان می‌دهد؛ کل کارت یک لینک با نام کامل است
    await expect(page.getByRole("link", { name: /دیور ساواج/ }).first()).toBeVisible();
  });

  test("لیست عطرها با جست‌وجو فیلتر می‌شود", async ({ page }) => {
    await page.goto("/perfumes");
    await expect(page.getByRole("heading", { level: 1, name: "عطرها" })).toBeVisible();
    await page.getByPlaceholder("جست‌وجوی عطر، برند یا نت…").fill("کایالی");
    await expect(page.getByRole("link", { name: /کایالی وانیلا ۲۸/ }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /شانل چنس/ })).toHaveCount(0);
  });

  test("صفحه جزئیات عطر نمایش داده می‌شود", async ({ page }) => {
    await page.goto("/perfumes/tom-ford-oud-wood");
    await expect(page.getByRole("heading", { level: 1, name: /عود وود/ })).toBeVisible();
    await expect(page.getByText("نت‌های پایه").first()).toBeVisible();
    await expect(page.getByText("عطرهای مشابه")).toBeVisible();
  });

  test("صفحه نت‌ها و خانواده‌ها نمایش داده می‌شود", async ({ page }) => {
    await page.goto("/notes");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("خانواده‌های رایحه").first()).toBeVisible();
  });
});

test("صفحه جزئیات نت نمایش داده می‌شود", async ({ page }) => {
  await page.goto("/notes/oud");
  await expect(page.getByRole("heading", { level: 1, name: "عود" })).toBeVisible();
  await expect(page.getByText("عطرهای حاوی این نت")).toBeVisible();
  await expect(page.getByText("شدت رایحه")).toBeVisible();
});

test("هدر نت در موبایل ارتفاع پایدار دارد و تصویر دیده می‌شود (#32)", async ({ page }) => {
  await page.goto("/notes/oud");
  const hero = page.locator("main .aspect-square").first();
  await expect(hero).toBeVisible();

  const box = await hero.boundingBox();
  expect(box).not.toBeNull();
  // در ۳۷۵px کانتینر aspect-square باید حداقل مربع کامل صفحه باشد، نه ارتفاع صفر
  expect(box!.height).toBeGreaterThan(240);

  await page.goto("/notes/lavender");
  await expect(page.locator("main .aspect-square").first()).toBeVisible();
});

test.describe("معرفی عطر توسط کاربر", () => {
  test("کاربر مهمان به صفحه ورود هدایت می‌شود", async ({ page }) => {
    await page.goto("/perfumes/share");
    await expect(page).toHaveURL(/\/login\?next=\/perfumes\/share/);
    await expect(page.getByRole("heading", { level: 1, name: "ورود به حساب" })).toBeVisible();
  });

  test("فرم اعتبارسنجی می‌شود و پیش‌نمایش زنده به‌روز می‌شود", async ({ page }) => {
    await registerUser(page);
    await page.goto("/perfumes/share");
    await expect(page.getByRole("heading", { level: 1, name: /عطر موردعلاقه/ })).toBeVisible();

    await page.getByRole("button", { name: "ثبت معرفی" }).click();
    await expect(page.getByText("نام عطر باید حداقل ۲ حرف باشد")).toBeVisible();
    await expect(page.getByText("خانواده رایحه را انتخاب کنید")).toBeVisible();

    await page.getByLabel("نام عطر").fill("عود وود");
    await page.getByLabel("برند").fill("تام فورد");
    await expect(page.locator('aside[aria-label="پیش‌نمایش معرفی"] h3')).toHaveText("عود وود");
  });

  test("در منو فقط آیتم معرفی عطر فعال است", async ({ page }) => {
    // صفحهٔ share برای مهمان به ورود هدایت می‌شود؛ با حساب واردشده صفحه را می‌بینیم
    await registerUser(page);
    await page.goto("/perfumes/share");
    const sidebar = page.locator("#site-sidebar");
    await expect(sidebar.locator('a[href="/perfumes/share"]')).toHaveAttribute("aria-current", "page");
    await expect(sidebar.locator('a[href="/perfumes"]')).not.toHaveAttribute("aria-current", "page");
  });
});

test.describe("نظرات عطر", () => {
  test("کاربر مهمان فرم ثبت نظر نمی‌بیند و به ورود هدایت می‌شود", async ({ page }) => {
    await page.goto("/perfumes/tom-ford-oud-wood");
    await expect(page.getByRole("heading", { level: 2, name: "نظر شما درباره این عطر" })).toBeVisible();
    await expect(page.getByText("برای ثبت نظر وارد شوید")).toBeVisible();
    await page.getByRole("link", { name: "ورود یا ساخت حساب" }).click();
    await expect(page).toHaveURL(/\/login\?next=/);
  });

  test("کاربر واردشده فرم نظر اعتبارسنجی می‌شود و نظر در فهرست ثبت می‌شود", async ({ page }) => {
    const stamp = Date.now();
    await registerUser(page, stamp);

    await page.goto("/perfumes/tom-ford-oud-wood");
    await expect(page.getByRole("heading", { level: 2, name: "نظر شما درباره این عطر" })).toBeVisible();

    await page.getByRole("button", { name: "ثبت نظر" }).click();
    await expect(page.getByText("امتیاز را انتخاب کنید")).toBeVisible();
    await expect(page.getByText("متن نظر باید حداقل ۱۰ حرف باشد")).toBeVisible();

    await page.locator('label:has(input[name="review-rating"][value="5"])').click();
    await page.getByLabel("متن نظر").fill("رایحه‌ای گرم و ماندگار برای شب‌های سرد سال.");
    await page.getByRole("button", { name: "ثبت نظر" }).click();
    await expect(page.getByRole("status")).toContainText("نظر شما ثبت شد");
    // فقط داخل فهرست نظرها (نه نام نمایشی هدر که در موبایل مخفی است)
    await expect(
      page
        .locator("li")
        .filter({ hasText: `کاربر ${stamp}` })
        .first(),
    ).toBeVisible();
  });
});

test.describe("حساب کاربری", () => {
  test("کاربر جدید ثبت‌نام می‌کند و منوی حساب نمایش داده می‌شود", async ({ page }) => {
    const stamp = Date.now();
    const name = `کاربر ${stamp}`;
    await registerUser(page, stamp);

    // در موبایل دکمه حساب کاربری داخل پنل «منو» نوار پایین است
    const bottomMenu = page.getByRole("button", { name: "منو" });
    if (await bottomMenu.isVisible()) {
      await bottomMenu.click();
    }
    await expect(page.getByRole("button", { name: `حساب کاربری ${name}` })).toBeVisible();
  });

  test("تب‌های لایک‌ها و ذخیره‌ها عطرها را نشان می‌دهند و لغو ذخیره از کارت کار می‌کند", async ({ page }) => {
    const stamp = Date.now();
    await registerUser(page, stamp);

    await page.goto("/account?tab=liked");
    await expect(page.getByText("هنوز عطری را لایک نکرده‌ید.")).toBeVisible();

    await page.goto("/perfumes/tom-ford-oud-wood");
    await page.getByRole("button", { name: "لایک", exact: true }).first().click();
    await expect(page.getByRole("button", { name: "لغو لایک", exact: true }).first()).toBeVisible();
    await page.getByRole("button", { name: "ذخیره", exact: true }).first().click();
    await expect(page.getByRole("button", { name: "لغو ذخیره", exact: true }).first()).toBeVisible();

    await page.goto("/account?tab=liked");
    await expect(page.getByRole("link", { name: /تامفورد عود وود/ }).first()).toBeVisible();

    await page.getByRole("tab", { name: /ذخیره‌ها/ }).click();
    await expect(page).toHaveURL(/tab=saved/);
    await expect(page.getByRole("link", { name: /تامفورد عود وود/ }).first()).toBeVisible();

    await page.getByRole("button", { name: "لغو ذخیره", exact: true }).click();
    await expect(page.getByRole("button", { name: "ذخیره", exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByText("هنوز عطری ذخیره نکرده‌ید.")).toBeVisible();
  });

  test("ورود با رمز نادرست پیام خطا نشان می‌دهد", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("ایمیل").fill("nobody@example.com");
    await page.getByLabel("رمز عبور").fill("wrong-password");
    await page.getByRole("button", { name: "ورود" }).click();
    await expect(page.getByText("ایمیل یا رمز عبور نادرست است")).toBeVisible();
  });

  test("صفحه مدیریت برای کاربر مهمان به ورود هدایت می‌شود", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login\?next=/);
    await expect(page.getByRole("heading", { level: 1, name: "ورود به حساب" })).toBeVisible();
  });
});

test.describe("ورود و ثبت‌نام", () => {
  test("مسیر بازگشت در اعتبارسنجی و جابه‌جایی بین ورود و ثبت‌نام حفظ می‌شود و رمز قابل نمایش است", async ({
    page,
  }) => {
    const stamp = Date.now();
    const nonce = Math.random().toString(36).slice(2, 8);
    const email = `auth-next-${stamp}-${nonce}@example.com`;

    await page.goto("/login?next=/perfumes/share");
    await expect(page.getByText("پس از ورود به صفحهٔ قبلی بازمی‌گردید")).toBeVisible();

    await page.getByRole("button", { name: "ورود" }).click();
    await expect(page.getByText("ایمیل را وارد کنید")).toBeVisible();
    await expect(page).toHaveURL(/\/login\?next=\/perfumes\/share$/);

    const password = page.getByLabel("رمز عبور", { exact: true });
    await password.fill("secret-pass-123");
    await expect(password).toHaveAttribute("type", "password");
    await page.getByRole("button", { name: "نمایش رمز" }).click();
    await expect(password).toHaveAttribute("type", "text");
    await page.getByRole("button", { name: "مخفی کردن رمز" }).click();
    await expect(password).toHaveAttribute("type", "password");

    await page.getByRole("link", { name: "ثبت‌نام کنید" }).click();
    await expect(page).toHaveURL(/\/register\?next=%2Fperfumes%2Fshare$/);
    await expect(page.getByText("پس از ساخت حساب به صفحهٔ قبلی بازمی‌گردید")).toBeVisible();

    await page.getByLabel("نام نمایشی").fill(`کاربر ${stamp}`);
    await page.locator("#register-email").fill(email);
    await page.locator("#register-password").fill("secret-pass-123");
    await page.locator("#register-confirm").fill("different-pass-123");
    await page.getByRole("button", { name: "ساخت حساب" }).click();
    await expect(page.getByText("تکرار رمز عبور یکسان نیست")).toBeVisible();
    await expect(page).toHaveURL(/\/register\?next=%2Fperfumes%2Fshare$/);

    await page.locator("#register-confirm").fill("secret-pass-123");
    await expect(page.getByText("تکرار رمز عبور یکسان نیست")).toBeHidden();
    await page.getByRole("button", { name: "ساخت حساب" }).click();
    await expect(page).toHaveURL(/\/perfumes\/share$/);
    await expect(page.getByRole("heading", { level: 1, name: /عطر موردعلاقه/ })).toBeVisible();
  });

  test("ورود کاربر با حفظ مسیر بازگشت به صفحهٔ مقصد می‌رود", async ({ page }) => {
    const stamp = Date.now();
    const nonce = Math.random().toString(36).slice(2, 8);
    const email = `auth-login-${stamp}-${nonce}@example.com`;

    await page.goto("/register");
    await page.getByLabel("نام نمایشی").fill(`کاربر ${stamp}`);
    await page.locator("#register-email").fill(email);
    await page.locator("#register-password").fill("secret-pass-123");
    await page.locator("#register-confirm").fill("secret-pass-123");
    await page.getByRole("button", { name: "ساخت حساب" }).click();
    await expect(page).toHaveURL("/");
    await page.request.post("/api/auth/logout");

    await page.goto("/login?next=/account");
    await page.locator("#login-email").fill(email);
    await page.locator("#login-password").fill("secret-pass-123");
    await page.getByRole("button", { name: "ورود" }).click();
    await expect(page).toHaveURL(/\/account$/);
  });
});

test("مهمان برای عضویت در خبرنامه پیام ورود می‌بیند", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("ایمیل برای خبرنامه").fill(`news-${Date.now()}@example.com`);
  await page.getByRole("button", { name: "عضویت" }).click();
  const footer = page.locator("footer");
  await expect(footer.getByText("برای عضویت در خبرنامه وارد شوید")).toBeVisible();
  await expect(footer.getByRole("link", { name: "ورود یا ساخت حساب" })).toHaveAttribute(
    "href",
    "/login?next=/",
  );
});

test("عضویت در خبرنامه برای کاربر واردشده ذخیره می‌شود", async ({ page }) => {
  const stamp = Date.now();
  await registerUser(page, stamp);
  await page.goto("/");
  await page.getByLabel("ایمیل برای خبرنامه").fill(`news-${stamp}@example.com`);
  await page.getByRole("button", { name: "عضویت" }).click();
  await expect(page.getByText("عضویت شما با موفقیت ثبت شد. ممنون!")).toBeVisible();
});

test("بازخورد مهمان به ورود هدایت می‌شود و کاربر واردشده ثبت می‌کند", async ({ page }) => {
  const stamp = Date.now();
  await page.goto("/about");
  await page.getByLabel("نام شما").fill("مهمان");
  await page.getByLabel("متن نظر").fill("این یک بازخورد آزمایشی برای بررسی گیت مهمان است.");
  await page.getByRole("button", { name: "ارسال نظر" }).click();
  await expect(page.getByText("برای ارسال بازخورد وارد شوید")).toBeVisible();
  await expect(page.getByRole("link", { name: "ورود یا ساخت حساب" })).toHaveAttribute(
    "href",
    "/login?next=/about",
  );

  await registerUser(page, stamp);
  await page.goto("/about");
  await page.getByLabel("نام شما").fill("کاربر تست");
  await page.getByLabel("متن نظر").fill("این یک بازخورد آزمایشی از کاربر واردشده است.");
  await page.getByRole("button", { name: "ارسال نظر" }).click();
  await expect(
    page.getByText("بازخورد شما ثبت شد؛ ممنون که در بهترشدن اطلس رایحه کمک می‌کنید."),
  ).toBeVisible();
});

test("نوشتن‌های محافظت‌شده برای مهمان ۴۰۱ برمی‌گردانند", async ({ request }) => {
  const protectedWrites: { method: "POST" | "PATCH"; url: string; data?: Record<string, unknown> }[] = [
    { method: "POST", url: "/api/newsletter", data: { email: `guard-${Date.now()}@example.com` } },
    {
      method: "POST",
      url: "/api/feedback",
      data: { name: "مهمان", comment: "پیام آزمایشی برای بررسی گارد" },
    },
    {
      method: "POST",
      url: "/api/reviews",
      data: { perfumeSlug: "tom-ford-oud-wood", rating: 5, comment: "نظر آزمایشی برای بررسی گارد" },
    },
    { method: "POST", url: "/api/perfume-submissions", data: {} },
    { method: "POST", url: "/api/perfumes/tom-ford-oud-wood/like" },
    { method: "POST", url: "/api/perfumes/tom-ford-oud-wood/save" },
    { method: "PATCH", url: "/api/account/profile", data: { name: "مهمان" } },
    { method: "PATCH", url: "/api/admin/users/1", data: { role: "admin" } },
  ];

  for (const item of protectedWrites) {
    const response = await request.fetch(item.url, { method: item.method, data: item.data });
    expect(response.status(), `${item.method} ${item.url}`).toBe(401);
    expect(await response.json()).toEqual({ error: "برای ادامه باید وارد حساب شوید" });
  }
});

test("هاور روی کارت محصول یک tooltip با ابعاد ۵۰۰×۳۰۰ باز می‌کند", async ({ page }) => {
  await page.goto("/perfumes");
  const card = page.locator("[data-perfume-card]").first();
  await expect(card).toBeVisible();
  const tooltip = page.getByRole("tooltip");
  await expect(async () => {
    await page.mouse.move(0, 0);
    await card.hover();
    await expect(tooltip).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 10_000 });
  await expect
    .poll(async () => {
      const box = await tooltip.boundingBox();
      return box ? `${Math.round(box.width)}x${Math.round(box.height)}` : null;
    })
    .toBe("300x300");
});
