const { test, expect } = require("../../fixtures/login");
test.describe("Basket @functional @regression", () => {
  test("TC-044 empty checkout", async ({ page, cart }) => {
    await page.goto("/checkout");
    await expect(cart.billingStep.first()).toBeVisible();
    await expect(cart.title).toHaveCount(0);
    await expect(cart.next).toBeHidden();
  });
  test.describe("With products", () => {
    test.beforeEach(async ({ cart, home, product }) => {
      await cart.add(home, product);
      await cart.open();
    });
    test("TC-045 single item @smoke", async ({ cart: c }) => {
      await expect(c.title).toContainText(c.selectedName);
      await expect(c.qty).toHaveValue("1");
      await expect(c.total).toHaveText((await c.line.innerText()).trim());
    });
    test("TC-046 update line amount and total", async ({ cart: c }) => {
      const price = Number((await c.price.innerText()).replace("$", ""));
      await c.update(3);
      const expected = (3 * price).toFixed(2);
      await expect(c.line).toContainText(expected);
      await expect(c.total).toContainText(expected);
    });
    test("TC-047 remove last item", async ({ cart: c }) => {
      await c.remove.click();
      await expect(c.title).toHaveCount(0);
      await expect(c.empty).toBeVisible();
    });
    test("TC-048 refresh keeps cart", async ({ cart: c, page }) => {
      await page.reload();
      await expect(c.title).toContainText(c.selectedName);
      await expect(c.qty).toHaveValue("1");
    });
    test("TC-049 multiple items sum", async ({ cart: c, home, product }) => {
      await c.add(home, product, 1);
      await c.open();
      await expect(c.title).toHaveCount(2);
      const sum = (await c.line.allInnerTexts()).reduce(
        (s, v) => s + Number(v.replace("$", "")),
        0,
      );
      await expect(c.total).toContainText(sum.toFixed(2));
    });
    test("TC-050 guest sign in step", async ({ cart, login }) => {
      await cart.next.click();
      await expect(login.submit).toBeVisible();
    });
  });
});
