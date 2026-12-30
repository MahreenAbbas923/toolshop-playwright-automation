const { defineConfig, devices } = require("@playwright/test");
const demo = process.env.DEMO === "1";
const ci = process.env.CI === "true";
module.exports = defineConfig({
  testDir: "tests",
  timeout: 90000,
  expect: { timeout: 15000 },
  workers: demo ? 1 : ci ? 2 : 3,
  retries: ci ? 1 : 0,
  forbidOnly: ci,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.TOOLSHOP_URL || "https://practicesoftwaretesting.com",
    actionTimeout: ci ? 20000 : 0,
    navigationTimeout: ci ? 30000 : 0,
    testIdAttribute: "data-test",
    headless: !demo,
    launchOptions: { slowMo: demo ? 800 : 0 },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    video: "off",
  },
  projects: [
    // Use full Chromium in CI, matching the browser used for desktop demos.
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        ...(ci && {
          channel: "chromium",
          launchOptions: { args: ["--disable-quic"] },
        }),
      },
    },
    ...["firefox", "webkit"].map((browserName) => ({
      name: browserName,
      use: { browserName },
      testIgnore: /\/(api|visual|network)\//,
    })),
    ...Object.entries({
      android: "Pixel 5",
      iphone: "iPhone 13",
      tablet: "iPad Pro 11",
    }).map(([name, d]) => ({
      name,
      use: devices[d],
      testMatch: "**/responsive/*.spec.js",
    })),
  ],
});
