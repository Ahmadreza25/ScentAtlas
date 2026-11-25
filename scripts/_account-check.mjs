import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const stamp = Date.now();
const email = `manual2-${stamp}@example.com`;
const name = `کاربر ${stamp}`;
const updated = `کاربر ویرایش‌شده ${stamp}`;

await page.goto("http://localhost:3000/register");
await page.getByLabel("نام نمایشی").fill(name);
await page.getByLabel("ایمیل").fill(email);
await page.getByLabel("رمز عبور", { exact: true }).fill("secret-pass-123");
await page.getByLabel("تکرار رمز عبور").fill("secret-pass-123");
await page.getByRole("button", { name: "ساخت حساب" }).click();
await page.waitForURL("http://localhost:3000/", { timeout: 20000 });

await page.goto("http://localhost:3000/account");
await page.getByRole("heading", { level: 1, name: `سلام، ${name}` }).waitFor();
const input = page.getByLabel("نام نمایشی");
const before = await input.inputValue();
await input.fill(updated);
const after = await input.inputValue();
console.log({ before, after, expected: updated, equal: after === updated });
await browser.close();
