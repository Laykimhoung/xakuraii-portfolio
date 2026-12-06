import {test, expect} from "@playwright/test";

test("circle transition applies both themes and cleans up", async ({page}) => {
  await page.goto("/");
  await page.getByRole("button", {name:"Switch to light mode"}).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).not.toHaveAttribute("data-theme-transition", "active");
  await page.getByRole("button", {name:"Switch to dark mode"}).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).not.toHaveAttribute("data-theme-transition", "active");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("reduced motion applies the theme without a view transition", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await page.getByRole("button", {name:"Switch to light mode"}).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).not.toHaveAttribute("data-theme-transition", "active");
});
