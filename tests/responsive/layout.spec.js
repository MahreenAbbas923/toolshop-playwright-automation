const { test, expect } = require("../../fixtures");
test.describe("Device layout @responsive", () => {
  test("TC-057 accessible navigation", async ({ home, page, contact }) => {
    await home.open();
    await home.reveal();
    await expect(home.contact).toBeVisible();
    await home.contact.click();
    await expect(contact.submit).toBeVisible();
    await expect(page).toHaveURL(/contact/);
  });
  test("TC-058 product cards fit viewport", async ({ page, home }) => {
    await home.open();
    await home.names.first().scrollIntoViewIfNeeded();
    await expect(home.names.first()).toBeInViewport();
    const [a, b] = await home.names.evaluateAll((es) =>
      es.slice(0, 2).map((e) => e.getBoundingClientRect()),
    );
    expect(a.right <= b.left || a.bottom <= b.top).toBeTruthy();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
  test("TC-059 sign-in form usable", async ({ login, page }) => {
    await login.open();
    await expect(login.email).toBeVisible();
    await expect(login.password).toBeVisible();
    await expect(login.submit).toBeEnabled();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
  test("TC-060 add from product page", async ({ home, product, cart }) => {
    const name = await cart.add(home, product);
    await home.reveal();
    await cart.open();
    await expect(cart.title).toContainText(name);
    await expect(cart.next).toBeEnabled();
  });
});
