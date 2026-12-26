import { test, expect } from "@playwright/test";
import { adminLogin } from "./signin";
import { seed, pay, groups, cost } from "../src/data";
test("atomic checkout", () => {
  const d = structuredClone(seed);
  d.cart = { 0: 2, 1: 1 };
  expect(cost(d)).toBe(570000);
  const quote = JSON.stringify(groups(d));
  d.products[0].stock = 1;
  expect(() => pay(d, quote, "123", true, d.addresses[0])).toThrow();
  d.products[0].stock = 10;
  for (let i = 0; i < 2; i++) pay(d, quote, "123", true, d.addresses[0]);
  expect(d.balance).toBe(30000);
  expect(d.orders.filter((o) => o.buy === "123").map((o) => o.fee)).toEqual([
    15000, 10000,
  ]);
  expect(d.wallet.filter((w) => w.buy === "123").length).toBe(1);
});
test("purchase, deliver and collect commission", async ({ page: p }) => {
  const click = (s: string) => p.getByText(s, { exact: true }).first().click();
  const login = async (s: string) => {
    await click("تغییر حساب");
    if (s === "مدیر") return adminLogin(p);
    await p.locator("dialog").getByText(s, { exact: true }).click();
  };
  await p.goto("/products/0");
  await click("افزودن به سبد");
  await click("مشاهده سبد");
  await p.getByLabel("افزایش").click();
  await expect(p.locator("main")).toContainText("۲۳۰٬۰۰۰");
  await p.goto("/products/1");
  await click("افزودن به سبد");
  await click("مشاهده سبد");
  await expect(p.locator("main")).toContainText("۵۷۰٬۰۰۰");
  await click("ادامه خرید و پرداخت");
  await click("خریدار");
  await click("تأیید نشانی و ارسال");
  await click("پرداخت");
  await expect(p.locator("main h3")).toHaveCount(2);
  await login("فروشنده");
  await click("سفارش‌ها");
  await click("آماده‌سازی");
  await p.getByPlaceholder("کد رهگیری").first().fill("124");
  await click("ارسال سفارش");
  await login("خریدار");
  await click("دریافت کردم");
  await expect(p.locator("main")).toContainText("تحویل‌شده");
  await login("مدیر");
  await click("درآمد");
  await expect(p.locator("main")).toContainText("۱۰٬۰۰۰ تومان");
});
for (const width of [360, 768, 1440])
  test("layout " + width, async ({ page: p }) => {
    await p.setViewportSize({ width, height: 900 });
    await p.goto("/");
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(500);
    expect(await p.evaluate(() => document.body.scrollWidth)).toBe(width);
    await p.screenshot({ path: "test-results/test-" + width + ".jpg" });
    await p.locator(".search input").fill("سفال");
    await p.locator(".search > button").click();
    await expect(p.locator("article")).toHaveCount(4);
    expect(await p.evaluate(() => document.body.scrollWidth)).toBe(width);
  });
