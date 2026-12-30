const { test: base, expect } = require("./index");

// Opt in to live request forwarding only for headed Chromium.
const test = base.extend({
  forwardToolshop: async ({ browserName, headless }, use) => {
    await use(async (target) => {
      if (browserName !== "chromium" || headless) return;

      // Avoid intermittent QUIC errors without mocking Toolshop responses.
      await target.route(
        /^https:\/\/(api\.)?practicesoftwaretesting\.com\//,
        async (route) => {
          const response = await route.fetch({ maxRedirects: 0 });
          await route.fulfill({ response });
        },
      );
    });
  },
  page: async ({ page, forwardToolshop }, use) => {
    await forwardToolshop(page);
    await use(page);
    await page.unrouteAll({ behavior: "wait" });
  },
});

module.exports = { test, expect };
