import { test, expect } from "@playwright/test";
import { adminLogin } from "./signin";
test("private conversation across roles", async ({ page: p }) => {
  const click = (s: string) => p.getByText(s, { exact: true }).first().click();
  await p.goto("/products/0");
  await click("پیام به غرفه");
  await click("خریدار");
  await p.getByPlaceholder("پیام شما").fill("عسل موجود است؟");
  await click("ارسال");
  await expect(p.locator("main")).toContainText("عسل موجود است؟");
  const link = p.url();
  await click("تغییر حساب");
  await p.locator("dialog").getByText("فروشنده", { exact: true }).click();
  await p.locator('header a[href="/messages"]').click();
  await p
    .locator("main button")
    .filter({ hasText: "خریدار · عسل طبیعی" })
    .click();
  await expect(p.locator("main")).toContainText("عسل موجود است؟");
  await click("تغییر حساب");
  await adminLogin(p);
  await p.goto(link);
  await expect(p.getByPlaceholder("پیام شما")).toBeVisible();
  await expect(p.locator("main")).not.toContainText("عسل موجود است؟");
});
test("complaint and response", async ({ page: p }) => {
  const click = (s: string) => p.getByText(s, { exact: true }).first().click();
  await p.goto("/products/0");
  for (const s of [
    "افزودن به سبد",
    "مشاهده سبد",
    "ادامه خرید و پرداخت",
    "خریدار",
    "تأیید نشانی و ارسال",
    "پرداخت",
  ])
    await click(s);
  await p.getByPlaceholder("شرح شکایت").fill("زمان ارسال");
  await click("ثبت شکایت");
  await expect(p.locator("main")).toContainText("پیگیری");
  await click("تغییر حساب");
  await adminLogin(p);
  for (const s of ["شکایات", "شروع بررسی"]) await click(s);
  await p.getByPlaceholder("پاسخ").fill("زمان ارسال اعلام شد");
  await click("ثبت پاسخ و بستن پرونده");
  await expect(p.locator("main")).toContainText("زمان ارسال اعلام شد");
  await click("تغییر حساب");
  await click("خریدار");
  await expect(p.locator("main")).toContainText("زمان ارسال اعلام شد");
});
