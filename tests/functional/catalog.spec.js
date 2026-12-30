const { test, expect } = require("../../fixtures/login");
test.describe("Catalogue @functional @regression", () => {
  test.beforeEach(async ({ home }) => home.open());
  test("TC-020 product grid @smoke @positive", async ({ home, page }) => {
    await expect(page).toHaveTitle(/Toolshop/);
    await expect(home.names).toHaveCount(9);
    await expect(home.prices).toHaveCount(9);
    await expect(home.prices.first()).toHaveText(/\$\d+\.\d{2}/);
  });
  test("TC-021 navigation history", async ({ page, home, contact }) => {
    await home.contact.hover();
    await home.contact.click();
    await expect(contact.submit).toBeVisible();
    await page.goBack();
    await expect(home.names.first()).toBeVisible();
    await page.goForward();
    await expect(page).toHaveURL(/contact$/);
  });
  test("TC-022 hand tools category link", async ({ home, page }) => {
    await home.categories.click();
    await home.tools.click();
    await expect(page).toHaveURL(/hand-tools/);
    await expect(home.names.first()).toBeVisible();
  });
  test("TC-023 next and previous pages", async ({ home }) => {
    const name = await home.names.first().innerText();
    await home.next.click();
    await expect(home.names.first()).not.toHaveText(name);
    await home.previous.click();
    await expect(home.names.first()).toHaveText(name);
  });
  for (const [i, value] of require("../../test-data/search.json").entries())
    test(
      "TC-0" + (24 + i) + " search " + (value || "empty query"),
      async ({ home, searchFilter: f }) => {
        await f.search(value);
        if (!value) {
          await expect(home.names).toHaveCount(9);
          await expect(f.none).toBeHidden();
        } else if (i === 2) {
          await expect(f.none).toBeVisible();
          await expect(home.names).toHaveCount(0);
        } else
          await expect(home.names.first()).toContainText(
            new RegExp(value, "i"),
          );
      },
    );
  test("TC-028 clear search results", async ({ home, searchFilter: f }) => {
    await f.search("zzNoTool98123");
    await f.none.waitFor();
    await f.reset.click();
    await expect(f.query).toHaveValue("");
    await expect(home.names).toHaveCount(9);
  });
  for (const [i, order] of [
    "price,asc",
    "price,desc",
    "name,asc",
    "name,desc",
  ].entries())
    test(
      "TC-0" + (29 + i) + " sort " + order,
      async ({ home, searchFilter: f }) => {
        const { data } = await f.refresh(() => f.sort.selectOption(order));
        await expect(home.names).toHaveText(data.map((p) => p.name));
        const values = data.map((p) => p[order.split(",")[0]]);
        const sorted = [...values].sort((a, b) =>
          typeof a === "number" ? a - b : a.localeCompare(b),
        );
        expect(values).toEqual(
          order.endsWith("desc") ? sorted.reverse() : sorted,
        );
      },
    );
  for (const [id, field, name] of [
    ["033", "category", "Pliers"],
    ["034", "brand", "ForgeFlex Tools"],
  ])
    test("TC-" + id + " filter " + field, async ({ home, searchFilter: f }) => {
      const box = f.checkbox(name);
      const { data } = await f.refresh(() => box.check());
      await expect(box).toBeChecked();
      expect(data.length).toBeGreaterThan(0);
      for (const p of data) expect(p[field].name).toBe(name);
      await expect(home.names).toHaveText(data.map((p) => p.name));
      await box.uncheck();
      await expect(box).not.toBeChecked();
    });
  test("TC-035 reduce maximum price", async ({ home, searchFilter: f }) => {
    const { data } = await f.refresh(() => f.max.press("ArrowLeft"));
    await expect(f.max).toHaveAttribute("aria-valuenow", "99");
    await expect(home.names).toHaveText(data.map((p) => p.name));
    expect(Math.max(...data.map((p) => p.price))).toBeLessThanOrEqual(99);
  });
  test("TC-036 details match selected card @smoke", async ({
    home,
    product: p,
  }) => {
    const name = await home.choose();
    await expect(p.name).toHaveText(name);
    await expect(p.description).not.toBeEmpty();
    await expect(p.specs).toBeVisible();
  });
  test("TC-037 increment and decrement", async ({ home, product: p }) => {
    await home.choose();
    await p.plus.click();
    await expect(p.quantity).toHaveValue("2");
    await p.minus.click();
    await expect(p.quantity).toHaveValue("1");
  });
  test("TC-038 lower quantity limit", async ({ home, product: p }) => {
    await home.choose();
    await p.quantity.waitFor();
    if (await p.minus.isEnabled()) await p.minus.click();
    await expect(p.quantity).toHaveValue("1");
  });
  test("TC-039 unavailable product", async ({ home, product: p, page }) => {
    await page.getByTestId("out-of-stock").first().click();
    await expect(p.add).toBeDisabled();
  });
});
