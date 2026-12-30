const { test, expect } = require("../../fixtures/login");
const data = require("../../test-data/checkout.json");
test.describe("Signed-in shopping @e2e @regression", () => {
  test.use({ storageState: async ({ signedIn }, use) => use(signedIn) });
  test("TC-051 add and remove favorite", async ({
    home,
    product,
    favorites,
    page,
  }) => {
    await home.open();
    const name = await home.choose();
    const saved = page.waitForResponse(
      (r) => r.url().endsWith("/favorites") && r.request().method() === "POST",
    );
    await product.favorite.click();
    expect((await saved).ok()).toBe(true);
    await favorites.open();
    await expect(favorites.names).toHaveText(name);
    const removed = page.waitForResponse(
      (r) =>
        r.url().includes("/favorites/") && r.request().method() === "DELETE",
    );
    await favorites.remove.click();
    expect((await removed).status()).toBe(204);
    await expect(favorites.names).toHaveCount(0);
  });
  test.describe("Checkout @functional", () => {
    test.beforeEach(async ({ home, product, cart, checkout }) => {
      await cart.add(home, product);
      await cart.open();
      await checkout.billing(cart);
    });
    test("TC-052 billing address edit", async ({ checkout: c, user }) => {
      await c.street.fill(user.address.street);
      await expect(c.street).toHaveValue(user.address.street);
      await expect(c.postcode).toHaveValue(user.address.postal_code);
    });
    test("TC-053 missing postcode @negative", async ({ checkout: c }) => {
      await c.postcode.clear();
      await c.postcode.press("Tab");
      await expect(c.postcode).toHaveValue("");
      await expect(c.third).toBeDisabled();
    });
    test("TC-054 invalid postcode @negative", async ({ checkout: c }) => {
      await c.postcode.fill(data.invalidPostcode);
      await c.postcode.press("Tab");
      await expect(c.third).toBeDisabled();
    });
    test("TC-055 credit card fields", async ({ checkout: c }) => {
      await c.payment(data.card);
      await expect(c.card).toBeVisible();
      await c.finish.click();
      await expect(c.error).toBeVisible();
      await expect(c.success).toBeHidden();
    });
    test("TC-056 cash on delivery purchase @positive", async ({
      checkout: c,
    }) => {
      await c.payment(data.cash);
      await expect(c.finish).toBeEnabled();
      await c.finish.click();
      await expect(c.success).toContainText(/success/i);
    });
  });
});
