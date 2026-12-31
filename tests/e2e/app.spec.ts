import { expect, test, type Page } from "@playwright/test";

async function runCommand(page: Page, command: string) {
  await page.locator("#terminal").click();
  await page.keyboard.type(command);
  await page.keyboard.press("Enter");
}

async function readGuestSize(page: Page, marker: string) {
  await runCommand(page, `stty size; echo ${marker} | tr a-z A-Z`);
  await expect(page.locator(".xterm-rows")).toContainText(marker.toUpperCase());
  const text = await page.locator(".xterm-rows").innerText();
  const matches = [...text.matchAll(/^(\d+) (\d+)$/gm)];
  const match = matches.at(-1);
  if (!match) throw new Error(`Missing guest size after ${marker}`);
  return { rows: Number(match[1]), cols: Number(match[2]) };
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#status")).toHaveText("Ready", { timeout: 90_000 });
});

test("serves the app, boots a Linux terminal, and fits its container", async ({ page }) => {
  await expect(page.locator("h1")).toHaveText("live-browser-environment");
  await expect(page.locator("#terminal .xterm")).toBeVisible();
  await expect(page.locator("#terminal")).toHaveAttribute("aria-disabled", "false");

  const overflow = await page.locator("#terminal").evaluate((container) => {
    const xterm = container.querySelector<HTMLElement>(".xterm");
    if (!xterm) throw new Error("Missing xterm element");
    return {
      containerVertical: container.scrollHeight - container.clientHeight,
      xtermHorizontal: xterm.scrollWidth - xterm.clientWidth,
      xtermVertical: xterm.scrollHeight - xterm.clientHeight,
    };
  });
  expect(overflow.containerVertical).toBeLessThanOrEqual(0);
  expect(overflow.xtermHorizontal).toBeLessThanOrEqual(0);
  expect(overflow.xtermVertical).toBeLessThanOrEqual(0);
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

test("refits the terminal and guest when its container resizes", async ({ page }) => {
  const before = await readGuestSize(page, "size-before");
  const initialRows = await page.locator(".xterm-rows > div").count();

  await page.locator("#diagnostic-panel summary").click();
  await expect.poll(() => page.locator(".xterm-rows > div").count()).toBeLessThan(initialRows);

  const after = await readGuestSize(page, "size-after");
  expect(after.rows).toBeLessThan(before.rows);
  expect(after.cols).toBe(before.cols);
});

test("reports shell exit and ignores further input", async ({ page }) => {
  await runCommand(page, "exit");
  await expect(page.locator("#status")).toHaveText("Exited");
  await expect(page.locator("#terminal")).toHaveAttribute("aria-disabled", "true");

  await page.locator("#terminal").click();
  await page.keyboard.type("echo after-exit");
  await page.keyboard.press("Enter");

  await expect(page.locator("#status")).toHaveText("Exited");
  await expect(page.locator("#terminal")).toHaveAttribute("aria-disabled", "true");
});
