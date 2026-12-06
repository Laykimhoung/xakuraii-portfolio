import { test, expect } from "@playwright/test";
test("light mode stays light through the journey and after reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await page.locator("#journey").scrollIntoViewIfNeeded();
  await expect(page.locator("#journey h3").first()).toBeVisible();
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(242, 241, 239)");
  await expect(page.locator("#journey h3").first()).toHaveCSS("color", "rgb(33, 27, 32)");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(242, 241, 239)");
});
