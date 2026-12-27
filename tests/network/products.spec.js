const { test, expect } = require("../../fixtures");
const listing = (url) => url.pathname === "/products";
test.describe("Catalogue interception @network", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("**/*", (route) => route.continue());
  });
  for (const [i, mode] of ["single", "empty", "modified"].entries())
    test(
      "TC-0" + (66 + i) + " " + mode + " response",
      async ({ page, home, searchFilter }) => {
        await page.route(listing, async (route) => {
          const response = await route.fetch();
          const json = await response.json();
          if (mode === "modified") json.data[0].name = "QA Precision Pliers";
          else json.data = json.data.slice(0, mode === "empty" ? 0 : 1);
          json.total = json.data.length;
          json.last_page = 1;
          await route.fulfill({ response, json });
        });
        await page.goto("/", { waitUntil: "domcontentloaded" });
        if (mode === "empty") {
          await expect(searchFilter.none).toBeVisible();
          await expect(home.names).toHaveCount(0);
        }
        if (mode === "single") {
          await expect(home.names).toHaveCount(1);
          await expect(home.names.first()).not.toBeEmpty();
        }
        if (mode === "modified")
          await expect(home.names.first()).toHaveText("QA Precision Pliers");
      },
    );
  for (const [i, status] of [404, 500, 0].entries())
    test(
      "TC-0" + (69 + i) + " catalogue " + (status || "offline") + " @negative",
      async ({ page, home, searchFilter: f }) => {
        await page.route(listing, (route) =>
          status
            ? route.fulfill({
                status,
                json: { message: "Catalogue unavailable" },
              })
            : route.abort("failed"),
        );
        const event = status
          ? page.waitForResponse((r) => listing(new URL(r.url())))
          : page.waitForEvent("requestfailed", (r) =>
              listing(new URL(r.url())),
            );
        await page.goto("/", { waitUntil: "domcontentloaded" });
        const result = await event;
        if (status) expect(result.status()).toBe(status);
        else expect(result.failure()).toBeTruthy();
        await expect(f.submit).toBeEnabled();
        await expect(home.names).toHaveCount(0);
        await page.unroute(listing);
        await home.open();
        await expect(home.names.first()).toBeVisible();
      },
    );
  test("TC-072 delayed products", async ({ page, home, searchFilter }) => {
    // Release the response only after checking the intermediate state.
    const gate = Promise.withResolvers();
    await page.route(listing, async (route) => {
      await gate.promise;
      await route.continue();
    });
    const sent = page.waitForRequest((r) => listing(new URL(r.url())));
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await sent;
    try {
      await expect(searchFilter.query).toBeVisible();
      await expect(home.names).toHaveCount(0);
    } finally {
      gate.resolve();
    }
    await expect(home.names.first()).toBeVisible();
  });
  test("TC-073 text catalogue without images", async ({ page, home }) => {
    let blocked = 0;
    await page.route("**/*", (route) => {
      if (route.request().resourceType() === "image") {
        blocked++;
        return route.abort();
      }
      return route.continue();
    });
    await home.open();
    await expect(home.names.first()).not.toBeEmpty();
    await expect.poll(() => blocked).toBeGreaterThan(0);
  });
});
