const { test, expect } = require("../../fixtures");

test("TC-081 Browse categories and switch language @codegen", async ({
  page,
  home,
}) => {
  await home.open();
  await page.locator('[data-test="nav-home"]').click();
  await page.locator('[data-test="nav-categories"]').click();
  await page.locator('[data-test="nav-other"]').click();
  await page.locator('[data-test="nav-contact"]').click();
  await page.locator('[data-test="nav-sign-in"]').click();
  await page.locator('[data-test="language-select"]').click();
  await page.locator('[data-test="lang-es"]').click();
  await expect(page.getByTestId("language-select")).toContainText(/ES/i);
  await page.locator('[data-test="language-select"]').click();
  await page.locator('[data-test="nav-home"]').click();
  await expect(home.names.first()).toBeVisible();
});
