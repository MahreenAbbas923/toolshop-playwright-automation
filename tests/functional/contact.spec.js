const { test, expect } = require("../../fixtures/login");
const data = require("../../test-data/contact.json");
test.describe("Contact @functional @regression", () => {
  test.beforeEach(async ({ contact }) => contact.open());
  test("TC-040 require subject and message @negative", async ({
    contact: c,
  }) => {
    await c.submit.click();
    await expect(
      c.alert.filter({ hasText: /subject is required/i }),
    ).toBeVisible();
    await expect(
      c.alert.filter({ hasText: /message is required/i }),
    ).toBeVisible();
  });
  test("TC-041 short message @negative", async ({ contact: c }) => {
    await c.fill({ ...data, message: "a".repeat(49) });
    await c.submit.click();
    await expect(c.alert.first()).toContainText(/50/);
  });
  test("TC-042 upload invalid extension @negative", async ({ contact: c }) => {
    await c.upload.setInputFiles({
      name: "test.csv",
      mimeType: "text/csv",
      buffer: Buffer.alloc(0),
    });
    await c.submit.click();
    await expect(c.alert.filter({ hasText: /txt/i })).toBeVisible();
  });
  test("TC-043 submit with empty text attachment @positive", async ({
    contact: c,
    page,
  }) => {
    await c.fill(data);
    await c.upload.setInputFiles({
      name: "test.txt",
      mimeType: "text/plain",
      buffer: Buffer.alloc(0),
    });
    const pending = page.waitForRequest(
      (r) => r.method() === "POST" && r.url().endsWith("/messages"),
    );
    await c.submit.click();
    expect((await pending).postDataJSON().subject).toBe(data.subject);
    await expect(c.alert.first()).toContainText(/success|thank/i);
  });
});
