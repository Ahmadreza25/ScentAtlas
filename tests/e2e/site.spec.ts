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
