import { test, expect } from "@playwright/test";
test("desktop work, steel and motion controls", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/");
  await page.locator("#skills").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Graphics" }).click();
  await expect(page.locator(".skill-detail")).toContainText("GLSL");
  await page.getByRole("button", { name: "Project notes" }).click();
  await expect(page.locator(".notes")).toBeVisible();
  await page.locator(".steel-study").scrollIntoViewIfNeeded();
  await expect(page.locator(".steel-render canvas")).toBeVisible();
  await page.getByRole("button", { name: "Rotate study" }).click();
  await page.screenshot({ path: info.outputPath("steel.png") });
  await page.locator(".hero-foot").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Pause motion" }).click();
  await expect(page.locator(".portrait canvas")).toHaveCount(0);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Resume motion" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test("touch layout, menu, reduced motion and accessible toggle", async ({
  browser,
}, info) => {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  await page.goto("http://127.0.0.1:4197");
  await expect(page.locator(".portrait canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "Reveal armor" }).tap();
  await expect(page.locator(".poster")).toHaveAttribute("src", /xakuraii/);
  await page.screenshot({ path: info.outputPath("mobile.png") });
  await page.getByRole("button", { name: "Open menu" }).tap();
  await page
    .locator("#mobile-nav")
    .getByRole("link", { name: "Projects" })
    .tap();
  await expect(page).toHaveURL(/#projects/);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await ctx.close();
});
test("no WebGL: content and both portraits available", async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (type: string, ...args: unknown[]) {
        if (type.includes("webgl")) return null;
        return Reflect.apply(get, this, [type, ...args]);
      },
    });
  });
  await page.goto("/");
  await expect(page.locator(".poster")).toHaveAttribute("src", /org-version/);
  await page.getByRole("button", { name: "Reveal armor" }).focus();
  await page.keyboard.press("Space");
  await expect(page.locator(".poster")).toHaveAttribute("src", /xakuraii/);
  await expect(
    page.locator("h2").filter({ hasText: "Selected work" }),
  ).toBeAttached();
});
test("measure settled frame cadence and resource transfer", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".portrait")).toHaveAttribute(
    "data-intro",
    "false",
    { timeout: 24000 },
  );
  const report = await page.evaluate(async () => {
    const frames: number[] = [];
    let previous = performance.now();
    await new Promise<void>((resolve) => {
      function step(now: number) {
        frames.push(now - previous);
        previous = now;
        if (frames.length >= 90) resolve();
        else requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
    frames.shift();
    frames.sort((a, b) => a - b);
    return {
      medianFrameMs: frames[44],
      p95FrameMs: frames[84],
      resourceBytes: performance
        .getEntriesByType("resource")
        .reduce(
          (n, e) => n + (e as PerformanceResourceTiming).encodedBodySize,
          0,
        ),
    };
  });
  console.log("SETTLED_PROFILE", JSON.stringify(report));
});
