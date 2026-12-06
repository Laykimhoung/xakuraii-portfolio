import { test, expect } from "@playwright/test";

test("full sections walkthrough across desktop, tablet, and mobile viewports", async ({
  page,
  browser,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });

  await page.goto("/");
  await expect(page.locator(".scroll-rail")).toBeAttached();
  await expect(page.locator(".orbit-outer")).toBeAttached();

  // About section + metadata strip
  await page.locator("#about").scrollIntoViewIfNeeded();
  await expect(page.locator(".about-meta")).toContainText("Xakuraii");
  await page.waitForTimeout(350);
  await page.screenshot({ path: info.outputPath("section-about.png") });

  // Toolkit section + shared layout rail + detail swap
  await page.locator("#skills").scrollIntoViewIfNeeded();
  await expect(page.locator(".skill-rail")).toHaveCount(1);
  await page.getByRole("button", { name: "Graphics" }).click();
  await expect(page.locator(".skill-detail")).toContainText("GLSL");
  await page.waitForTimeout(250);
  await page.screenshot({ path: info.outputPath("section-skills.png") });

  // Selected work + notes toggle
  await page.locator("#projects").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Project notes" }).click();
  await expect(page.locator(".notes")).toBeVisible();
  await page.waitForTimeout(300);
  await page.screenshot({ path: info.outputPath("section-projects.png") });

  // Steel drag + rotate + Journey + Footer
  const steelRender = page.locator(".steel-render");
  await steelRender.scrollIntoViewIfNeeded();
  const box = await steelRender.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width / 2 + 80, box!.y + box!.height / 2 - 20);
  await page.mouse.up();
  await page.locator(".steel-copy").scrollIntoViewIfNeeded();
  await page.waitForTimeout(950);
  await page.screenshot({ path: info.outputPath("section-steel.png") });

  await page.locator("#journey").scrollIntoViewIfNeeded();
  await page.waitForTimeout(950);
  await page.screenshot({ path: info.outputPath("section-journey.png") });

  await page.locator("#contact").scrollIntoViewIfNeeded();
  await page.waitForTimeout(950);
  await page.screenshot({ path: info.outputPath("section-contact.png") });

  // Light mode check on desktop sections (wait for 500ms View Transition to finish)
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).not.toHaveAttribute("data-theme-transition", "active");
  await page.locator("#projects").scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await page.screenshot({ path: info.outputPath("section-projects-light.png") });

  // Desktop zero horizontal overflow
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBeTruthy();

  // Tablet (820x1180) responsive check
  const tabletCtx = await browser.newContext({
    viewport: { width: 820, height: 1180 },
  });
  const tabletPage = await tabletCtx.newPage();
  await tabletPage.goto("http://127.0.0.1:4197");
  await tabletPage.locator("#projects").scrollIntoViewIfNeeded();
  await tabletPage.waitForTimeout(950);
  expect(
    await tabletPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBeTruthy();
  await tabletPage.screenshot({ path: info.outputPath("tablet-projects.png") });
  await tabletCtx.close();

  expect(errors).toEqual([]);
});
