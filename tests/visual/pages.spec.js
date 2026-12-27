const { test, expect } = require("../../fixtures");
test.describe("Page baselines @visual", () => {
  for (const [id, name] of [
    "home",
    "login",
    "product",
    "cart",
    "contact",
  ].entries())
    test(
      "TC-0" + (61 + id) + " " + name,
      async ({ page, home, login, contact, cart, product }) => {
        if (name === "login") {
          await login.open();
          await login.submit.waitFor();
        }
        if (name === "contact") {
          await contact.open();
          await contact.submit.waitFor();
        }
        if (name === "home") {
          await home.open();
          await expect(home.names).toHaveCount(9);
        }
        if (name === "product") {
          await home.open();
          await home.choose("Bolt Cutters");
          await product.add.waitFor();
        }
        if (name === "cart") {
          await cart.add(home, product, "Bolt Cutters");
          await cart.open();
          await cart.total.waitFor();
          await page.locator(".ngx-toastr").waitFor({ state: "hidden" });
        }
        await page.evaluate(() => document.fonts.ready);
        await expect(page).toHaveScreenshot(name + ".png", {
          animations: "disabled",
          mask: [
            page.getByTestId("live-activity-toggle"),
            page.locator(".toast"),
          ],
          maxDiffPixelRatio: 0.003,
        });
      },
    );
});
