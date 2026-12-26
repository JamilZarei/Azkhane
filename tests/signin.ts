import { type Page, expect } from "@playwright/test";
import { loadEnvFile } from "node:process";
loadEnvFile(".env.local");
export async function adminLogin(p: Page) {
  const form = p.locator("dialog");
  await form.locator('[name="username"]').fill(process.env.AZ_ADMIN_USERNAME!);
  await form.locator('[name="password"]').fill(process.env.AZ_ADMIN_PASSWORD!);
  await form.getByRole("button", { name: "ورود", exact: true }).click();
  await expect(p.getByText("پنل مدیریت", { exact: true })).toBeVisible();
}
