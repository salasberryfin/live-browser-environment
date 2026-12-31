import { expect, test } from "@playwright/test";

test("serves the static build and renders the app heading", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("live-browser-environment");
  await expect(page.locator("#status")).toHaveText("Idle");
});
