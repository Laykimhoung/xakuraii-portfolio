import { test, expect } from "@playwright/test";

test("theme control stays bottom left while navigation splits", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Switch to light mode" });
  const before = await toggle.boundingBox();
  expect(before).not.toBeNull();
  expect(before!.x).toBeLessThan(40);
  expect(before!.y + before!.height).toBeGreaterThan(820);
  await page.evaluate(() => window.scrollTo(0, 500));
  await expect(page.locator("header")).toHaveAttribute("data-split", "true");
  const after = await toggle.boundingBox();
  expect(after!.x).toBeCloseTo(before!.x, 0);
  expect(after!.y).toBeCloseTo(before!.y, 0);
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("navbar breaks with gooey seam particles when splitting and leaves middle links clean", async ({ page }, info) => {
  await page.goto("/");
  await expect(page.locator(".navlinks .liquid-links")).toHaveCount(0);
  await expect(page.locator(".navlinks .liquid-pill")).toHaveCount(0);
  await expect(page.locator(".nav-goo-layer")).toBeAttached();
  await expect(page.locator(".nav-goo-stage")).toHaveCSS("opacity", "0");

  await page.evaluate(() => window.scrollTo(0, 500));
  await expect(page.locator("header")).toHaveAttribute("data-split", "true");

  // During the split transition, the pill capsules and seam droplets morph and clean up.
  await expect
    .poll(() => page.locator(".nav-goo-capsule").count())
    .toBe(3);
  await expect
    .poll(() => page.locator(".nav-goo-droplet").count())
    .toBeGreaterThan(6);
  await expect(page.locator(".nav-goo-layer")).toHaveCSS("pointer-events", "none");

  // Capture stretched-neck and post-snap frames for visual review.
  await page.waitForTimeout(10);
  await page.screenshot({
    path: info.outputPath("nav-gooey-stretch.png"),
    clip: { x: 0, y: 0, width: 1440, height: 110 },
  });
  await page.waitForTimeout(75);
  await page.screenshot({
    path: info.outputPath("nav-gooey-break.png"),
    clip: { x: 0, y: 0, width: 1440, height: 110 },
  });

  // After the break settles, the temporary stage cleans up its nodes.
  await expect
    .poll(() => page.locator(".nav-goo-capsule").count(), { timeout: 3000 })
    .toBe(0);
  await expect(page.locator(".navlinks a.liquid-active")).toHaveCount(0);

  // Scrolling back up keeps per-pill fires active during combine and restores single bar fire.
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator("header")).toHaveAttribute("data-split", "false");
  await expect(page.locator("header .navpart canvas.fire")).toHaveCount(3);
  await expect
    .poll(() => page.locator("header > canvas.fire").count(), { timeout: 2000 })
    .toBe(1);
  await expect(page.locator("header .navpart canvas.fire")).toHaveCount(0);
});
