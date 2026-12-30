const { test, expect } = require("../../fixtures/login");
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
      async ({ page, home, login, contact, cart, product, headless }) => {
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
          await expect(cart.title).toContainText("Bolt Cutters");
          await cart.total.waitFor();
          await page.locator(".ngx-toastr").waitFor({ state: "hidden" });
        }
        // Match the scrollbar-free viewport used by the headless baselines.
        await page.addStyleTag({ content: "html { scrollbar-width: none; }" });
        await page.evaluate(() => document.fonts.ready);
        // These two layouts render differently in full Chromium and headless shell.
        let baseline = name;
        if (!headless && (name === "home" || name === "cart")) {
          baseline += "-headed";
        }
        await expect(page).toHaveScreenshot(baseline + ".png", {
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
