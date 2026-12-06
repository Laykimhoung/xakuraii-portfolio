import { test, expect } from "@playwright/test";
test("light theme persists and uses supplied branding", async ({page}, info) => {
  await page.goto("/");
  await page.getByRole("button", {name: "Switch to light mode"}).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator(".brand-logo")).toHaveAttribute("src", "/media/logo.webp");
  await page.screenshot({path: info.outputPath("light.png")});
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
