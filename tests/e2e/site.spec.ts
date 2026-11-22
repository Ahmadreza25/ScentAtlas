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
  test("فرم نظر در صفحه عطر اعتبارسنجی می‌شود و پیام صادقانه نشان می‌دهد", async ({ page }) => {
    await page.goto("/perfumes/tom-ford-oud-wood");
    await expect(page.getByRole("heading", { level: 2, name: "نظر شما درباره این عطر" })).toBeVisible();

    await page.getByRole("button", { name: "ثبت نظر" }).click();
    await expect(page.getByText("امتیاز را انتخاب کنید")).toBeVisible();
    await expect(page.getByText("متن نظر باید حداقل ۱۰ حرف باشد")).toBeVisible();

    await page.getByLabel("نام شما").fill("سارا");
    await page.locator('label:has(input[name="review-rating"][value="5"])').click();
    await page.getByLabel("متن نظر").fill("رایحه‌ای گرم و ماندگار برای شب‌های سرد سال.");
    await page.getByRole("button", { name: "ثبت نظر" }).click();
    await expect(page.getByRole("status")).toContainText("اطلاعات فعلی ارسال نشده است");
  });
});
