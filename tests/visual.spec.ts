import { test, expect } from "@playwright/test";
import { seed, users, ledger } from "../src/data";
test("catalog and fixture totals", () => {
  expect([
    seed.products.length,
    seed.shops.filter((s) => s.status === 1).length,
    seed.categories.length,
    seed.reviews.length,
    seed.orders.length,
    users.length - 1,
    ledger(seed).length,
    seed.notices.length,
    seed.campaigns.length,
  ]).toEqual([100, 20, 30, 400, 200, 100, 150, 50, 5]);
});
test("upload a real product picture and keep it after reload", async ({
  page: p,
}) => {
  await p.goto("/");
  await p.getByLabel("حساب کاربری").click();
  await p.locator("dialog").getByText("فروشنده", { exact: true }).click();
  await p.goto("/seller?tab=products&edit=-1");
  await p.getByPlaceholder("نام محصول").fill("تست تصویر");
  const next = () =>
    p.getByRole("button", { name: "ادامه", exact: true }).click();
  await next();
  await p.locator('input[accept*="image"]').setInputFiles("public/azkhane.png");
  await expect(p.locator(".upload img")).toBeVisible();
  await next();
  await p.locator("textarea").fill("مشخصات نمونه");
  await next();
  await p.locator("[name=price]").fill("35000");
  await p.locator("[name=stock]").fill("7");
  await next();
  await next();
  await p.getByText("انتشار محصول", { exact: true }).click();
  await expect(p.getByText("تست تصویر", { exact: true })).toBeVisible();
  await p.goto("/products/100");
  await expect(p.locator(".gallery img")).toHaveAttribute(
    "src",
    /^data:image\/webp/,
  );
});
test("navigation and mobile catalog", async ({ page: p }) => {
  await p.setViewportSize({ width: 360, height: 800 });
  await p.goto("/shop");
  await expect(p.locator("article")).toHaveCount(18);
  await p.getByText("مشاهده محصولات بیشتر", { exact: true }).click();
  await expect(p.locator("article")).toHaveCount(36);
  for (const width of [320, 375, 480, 640, 1024, 1280, 1536]) {
    await p.setViewportSize({ width, height: 820 });
    await p.waitForTimeout(100);
    expect(
      await p.evaluate(() => document.body.scrollWidth),
      String(width),
    ).toBe(width);
  }
  await p.setViewportSize({ width: 360, height: 800 });
  await p.locator(".toolbar button").click();
  await p.getByText("ارسال رایگان", { exact: true }).first().click();
  await expect(p.locator("aside")).toBeVisible();
  await p.locator("aside .btn").click();
  await p.locator("article h3").first().click();
  await expect(p.locator(".gallery")).toBeVisible();
  expect(await p.evaluate(() => document.body.scrollWidth)).toBe(360);
});
test("discount, shipping and commission agree", async()=>{
 const {price,pay,groups,cost}=await import('../src/data')
 const d=structuredClone(seed);d.offers[0]=10;d.cart={0:1}
 expect(price(d,0)).toBe(90000);expect(cost(d)).toBe(120000)
 pay(d,JSON.stringify(groups(d)),"777",true,d.addresses[0])
 d.paused.push(0)
 expect(price(d,0)).toBe(100000);expect(d.orders[0].fee).toBe(4500)
})
test('keyboard, image fallback and mobile accessibility',async({page})=>{
 await page.setViewportSize({width:375,height:812})
 await page.goto('/')
 await page.keyboard.press("Tab")
 await expect(page.locator("header .brand")).toBeFocused()
 await page.getByLabel("حساب کاربری").click()
 await page.keyboard.press("Escape")
 await expect(page.locator("dialog")).toHaveCount(0)
 await page.goto('/products/99999');await expect(page.locator("main")).toContainText('در دسترس نیست')
})
test("market previews and catalog batches fill complete rows on resize", async ({ page }) => {
  const widths = [1440, 1536, 1280, 1279, 1024, 1023, 768, 640, 639, 360];
  async function checkRows(selector: string, count: number) {
    const grid = page.locator(selector);
    await expect(grid.locator(":scope > *")).toHaveCount(count);
    const columns = await grid.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(" ").length);
    expect(count % columns).toBe(0);
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(page.viewportSize()!.width);
  }
  await page.goto("/");
  await page.locator(".special + div").scrollIntoViewIfNeeded();
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await checkRows(".home .cards:not(.rail)", width >= 1536 ? 12 : width >= 1280 ? 10 : width >= 1024 ? 8 : 6);
    await checkRows(".home .shoptiles", width >= 1024 && width < 1280 ? 6 : 4);
  }
  await page.goto("/shop?sort=new");
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await checkRows(".catalog .cards", width >= 1280 ? 20 : 18);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await checkRows(".catalog .cards", 20);
  await page.getByText("مشاهده محصولات بیشتر", { exact: true }).click();
  await checkRows(".catalog .cards", 40);
});
for(const width of [360,1440])test("home visual "+width,async({page})=>{
 await page.setViewportSize({width,height:900})
 await page.goto('/')
 await page.evaluate(()=>document.fonts.ready)
 await page.waitForTimeout(700)
 await expect(page).toHaveScreenshot("home-"+width+".png",{animations:"disabled",maxDiffPixelRatio:.012})
})

