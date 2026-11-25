import { expect, test } from "@playwright/test";

test.describe("اطلس رایحه — صفحات اصلی", () => {
  test("صفحه خانه نمایش داده می‌شود", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: /دنیای عطر/ })).toBeVisible();
    await expect(page.getByText("دیور ساواج").first()).toBeVisible();
  });

  test("لیست عطرها با جست‌وجو فیلتر می‌شود", async ({ page }) => {
    await page.goto("/perfumes");
    await expect(page.getByRole("heading", { level: 1, name: "عطرها" })).toBeVisible();
    await page.getByPlaceholder("جست‌وجوی عطر، برند یا نت…").fill("کایالی");
    await expect(page.getByText("کایالی وانیلا ۲۸").first()).toBeVisible();
    await expect(page.getByText("شانل چنس")).toHaveCount(0);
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

test.describe("معرفی عطر توسط کاربر", () => {
  test("فرم اعتبارسنجی می‌شود و پیش‌نمایش زنده به‌روز می‌شود", async ({ page }) => {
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
    await page.goto("/perfumes/share");
    const sidebar = page.locator("#site-sidebar");
    await expect(sidebar.locator('a[href="/perfumes/share"]')).toHaveAttribute("aria-current", "page");
    await expect(sidebar.locator('a[href="/perfumes"]')).not.toHaveAttribute("aria-current", "page");
  });
});

test.describe("نظرات عطر", () => {
  test("فرم نظر اعتبارسنجی می‌شود و نظر در فهرست ثبت می‌شود", async ({ page }) => {
    await page.goto("/perfumes/tom-ford-oud-wood");
    await expect(page.getByRole("heading", { level: 2, name: "نظر شما درباره این عطر" })).toBeVisible();

    await page.getByRole("button", { name: "ثبت نظر" }).click();
    await expect(page.getByText("امتیاز را انتخاب کنید")).toBeVisible();
    await expect(page.getByText("متن نظر باید حداقل ۱۰ حرف باشد")).toBeVisible();

    const author = `سارا ${Date.now()}`;
    await page.getByLabel("نام شما").fill(author);
    await page.locator('label:has(input[name="review-rating"][value="5"])').click();
    await page.getByLabel("متن نظر").fill("رایحه‌ای گرم و ماندگار برای شب‌های سرد سال.");
    await page.getByRole("button", { name: "ثبت نظر" }).click();
    await expect(page.getByRole("status")).toContainText("نظر شما ثبت شد");
    await expect(page.getByText(author)).toBeVisible();
  });
});

test.describe("حساب کاربری", () => {
  test("کاربر جدید ثبت‌نام می‌کند و منوی حساب نمایش داده می‌شود", async ({ page }) => {
    const stamp = Date.now();
    const email = `e2e-${stamp}@example.com`;
    const name = `کاربر ${stamp}`;

    await page.goto("/register");
    await page.getByLabel("نام نمایشی").fill(name);
    await page.getByLabel("ایمیل").fill(email);
    await page.getByLabel("رمز عبور", { exact: true }).fill("secret-pass-123");
    await page.getByLabel("تکرار رمز عبور").fill("secret-pass-123");
    await page.getByRole("button", { name: "ساخت حساب" }).click();

    await expect(page).toHaveURL("/");
    await expect(page.getByRole("button", { name: `حساب کاربری ${name}` })).toBeVisible();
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

  test("داشبورد حساب برای کاربر مهمان به ورود هدایت می‌شود", async ({ page }) => {
    await page.goto("/account");
    await expect(page).toHaveURL(/\/login\?next=(%2F|\/)account/);
    await expect(page.getByRole("heading", { level: 1, name: "ورود به حساب" })).toBeVisible();
  });

  test("کاربر نام نمایشی‌اش را از داشبورد حساب ویرایش می‌کند", async ({ page }) => {
    const stamp = Date.now();
    const email = `account-${stamp}@example.com`;
    const name = `کاربر ${stamp}`;
    const updatedName = `کاربر ویرایش‌شده ${stamp}`;

    await page.goto("/register");
    await page.getByLabel("نام نمایشی").fill(name);
    await page.getByLabel("ایمیل").fill(email);
    await page.getByLabel("رمز عبور", { exact: true }).fill("secret-pass-123");
    await page.getByLabel("تکرار رمز عبور").fill("secret-pass-123");
    await page.getByRole("button", { name: "ساخت حساب" }).click();
    await page.waitForURL("/", { timeout: 15_000 });

    await page.goto("/account");
    await expect(page.getByRole("heading", { level: 1, name: `سلام، ${name}` })).toBeVisible();

    await page.getByLabel("نام نمایشی").fill(updatedName);
    await page.getByRole("button", { name: "ذخیره تغییرات" }).click();

    await expect(page.getByText("نام نمایشی به‌روز شد.")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: `سلام، ${updatedName}` })).toBeVisible();
    await expect(page.getByRole("button", { name: `حساب کاربری ${updatedName}` })).toBeVisible();
  });
});

test("عضویت در خبرنامه از فوتر ذخیره می‌شود", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("ایمیل برای خبرنامه").fill(`news-${Date.now()}@example.com`);
  await page.getByRole("button", { name: "عضویت" }).click();
  await expect(page.getByText("عضویت شما با موفقیت ثبت شد")).toBeVisible();
});
