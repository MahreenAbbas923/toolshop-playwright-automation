const { defineConfig, devices } = require("@playwright/test");
const demo = process.env.DEMO === "1";
module.exports = defineConfig({
  testDir: "tests",
  timeout: 90000,
  expect: { timeout: 15000 },
  workers: demo ? 1 : 3,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "https://practicesoftwaretesting.com",
    testIdAttribute: "data-test",
    headless: !demo,
    launchOptions: { slowMo: demo ? 800 : 0 },
    screenshot: "off",
    trace: "off",
    video: "off",
  },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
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
