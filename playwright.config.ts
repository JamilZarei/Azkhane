import { defineConfig } from "@playwright/test";
export default defineConfig({
  use: {
    baseURL: process.env.AZ_URL || "http://127.0.0.1:3010",
    channel: "chrome",
  },
  timeout: 30000,
  expect: { timeout: 4000 },
});

