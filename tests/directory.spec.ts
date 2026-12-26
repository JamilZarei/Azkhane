import { test, expect } from "@playwright/test";
import { adminLogin } from "./signin";

test("admin directories search, paginate, sort and change the selected account", async ({
  page: p,
}) => {
  await p.goto("/admin");
  await adminLogin(p);
  await p.goto("/admin?tab=users");
  const rows = p.locator("tbody tr"),
    search = p.getByRole("searchbox").last();
  await expect(rows).toHaveCount(10);
  await p.locator(".directory-pages").getByText("بعدی").click();
  await search.fill("خریدار ۷۷");
  await expect(rows).toHaveCount(1);
  await search.fill("خریدار 77");
  await expect(rows).toHaveCount(1);
  await search.fill("ناشناخته");
  await expect(p.locator(".directory")).toContainText("نتیجه‌ای پیدا نشد");
  await p.goto("/admin?tab=vendors");
  await p.locator("th").getByText("شهر").click();
  await expect(p.locator("th[aria-sort=ascending]")).toHaveText("شهر");
  await search.fill("رشت خورشید");
  await expect(rows).toHaveCount(1);
  p.on("dialog", (dialog) => dialog.accept());
  await rows.getByText("تعلیق").click();
  await expect(rows).toContainText("معلق");
  await rows.getByText("فعال‌سازی").click();
  await expect(rows).toContainText("فعال");
  await p.goto("/admin?tab=shops");
  await search.fill("فروشندهٔ خورشید");
  await expect(rows).toContainText("خانه خورشید");
  await p.setViewportSize({ width: 360, height: 800 });
  await expect(p.locator(".directory table")).toBeVisible();
  expect(await p.evaluate(() => document.body.scrollWidth)).toBe(360);
});
test("seller customers, public vendors and image controls", async ({
  page: p,
}) => {
  await p.goto("/");
  await p.locator("header .login").click();
  await p.locator("dialog").getByText("فروشنده", { exact: true }).click();
  await expect(p).toHaveURL(/seller/);
  await p.goto("/seller?tab=customers");
  await p.locator(".directory input").fill("سارا");
  await expect(p.locator("tbody tr")).toHaveCount(1);
  await p.locator("tbody a").click();
  await expect(p).toHaveURL(/tab=orders&order=/);
  await p.goto("/seller?tab=vendors");
  await expect(p.locator(".directory tbody tr")).toHaveCount(10);
  await expect(p.locator(".directory-action")).toHaveCount(0);
  await p.goto("/seller?tab=booth");
  await expect(p.locator(".file-picker svg")).toHaveCount(2);
  const chooser = p.waitForEvent("filechooser");
  await p.locator(".file-picker").first().click();
  await (await chooser).setFiles("public/azkhane.png");
  await expect(p.locator(".upload img").first()).toBeVisible();
});
