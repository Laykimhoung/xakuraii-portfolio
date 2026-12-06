import { test, expect } from "@playwright/test";
test("signature scenes survive refresh, rapid reversals and scrolling", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Kimhoung",
  );
  const portrait = page.locator(".portrait");
  await expect(portrait.locator("canvas")).toBeVisible();
  await expect(page.locator(".poster")).toHaveCSS("opacity", "0", {
    timeout: 25000,
  });
  await page.waitForFunction(() =>
    document
      .querySelector(".poster")
      ?.getAttribute("src")
      ?.includes("org-version"),
  );
  // Count the vivid red armor pixels in the actual rendered frame.
  const armorPixels = async () => {
    const png = (await portrait.screenshot()).toString("base64");
    return page.evaluate(async data => {
      const img = new Image(); img.src="data:image/png;base64," + data; await img.decode();
      const c=document.createElement("canvas");c.width=c.height=120;
      const ctx=c.getContext("2d")!;ctx.drawImage(img,0,0,120,120);
      const px=ctx.getImageData(0,0,120,120).data; let count=0;
      for(let i=0;i<px.length;i+=4) if(px[i]>145 && px[i]>px[i+1]*2.4 && px[i+1]<110)count++;
      return count;
    },png);
  };
  await expect.poll(armorPixels).toBeLessThan(140);
  await page.screenshot({ path: info.outputPath("desktop.png") });
  await portrait.hover();
  await expect(portrait).toHaveAttribute("data-awake", "true");
  await expect.poll(armorPixels).toBeGreaterThan(170);
  await page.mouse.move(1, 1);
  await portrait.hover();
  await expect.poll(armorPixels).toBeGreaterThan(170);
  await page.mouse.move(1, 1);
  await expect(portrait).toHaveAttribute("data-awake", "false");
  await page.getByRole("button", { name: "Reveal armor" }).click();
  await expect(
    page.getByRole("button", { name: "Show portrait" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .locator(".buttons .primary")
    .evaluate(() => window.scrollTo(0, 400));
  await expect(page.locator("header")).toHaveAttribute("data-split", "true");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator("header")).toHaveAttribute("data-split", "false");
  const flame = page.locator("canvas.fire").first();
  const first = await flame.evaluate((el) =>
    (el as HTMLCanvasElement).toDataURL(),
  );
  await expect
    .poll(() => flame.evaluate((el) => (el as HTMLCanvasElement).toDataURL()))
    .not.toBe(first);
  await page.reload();
  await expect(page.locator(".poster")).toHaveAttribute(
    "src",
    /xakuraii-version/,
  );
  expect(errors).toEqual([]);
});


