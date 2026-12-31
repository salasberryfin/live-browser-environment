import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#status")).toHaveText("Ready", { timeout: 90_000 });
});

test("serves the app and boots a Linux terminal", async ({ page }) => {
  await expect(page.locator("h1")).toHaveText("live-browser-environment");
  await expect(page.locator("#terminal .xterm")).toBeVisible();
});

test("runs echo and prints the expected output", async ({ page }) => {
  await page.locator("#terminal").click();
  await page.keyboard.type("echo linux-terminal-ok | tr a-z A-Z");
  await page.keyboard.press("Enter");

  await expect(page.locator(".xterm-rows")).toContainText("LINUX-TERMINAL-OK");
});

test("runs uname and reports Linux", async ({ page }) => {
  await page.locator("#terminal").click();
  await page.keyboard.type("uname -s");
  await page.keyboard.press("Enter");

  await expect(page.locator(".xterm-rows")).toContainText("Linux");
});
