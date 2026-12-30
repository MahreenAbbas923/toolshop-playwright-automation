const { test, expect } = require("../../fixtures/login");
test.describe("Registration @functional @regression", () => {
  test.beforeEach(async ({ register }) => register.open());
  test("TC-014 mandatory fields @negative", async ({ register: r }) => {
    await r.submit.click();
    for (const key of [
      "first-name",
      "last-name",
      "country",
      "phone",
      "email",
      "password",
    ])
      await expect(r.error(key)).toContainText(/required/i);
  });
  for (const [id, key, value, re] of [
    ["015", "email", "abc", /valid|format|incorrect/i],
    ["016", "password", "Ab1!x", /6 characters/],
    ["017", "phone", "abc", /number|numeric|digits/i],
  ])
    test(
      "TC-" + id + " invalid " + key + " @negative",
      async ({ register: r }) => {
        await r.field(key).fill(value);
        await r.submit.click();
        await expect(r.error(key)).toContainText(re);
      },
    );
  test("TC-018 create account @positive", async ({ register, data, page }) => {
    await register.register(data);
    await expect(page).toHaveURL(/auth\/login/);
  });
  test("TC-019 duplicate email @negative", async ({ register, user, data }) => {
    await register.register(data);
    await expect(register.error("register")).toContainText(
      /already|exists|taken/i,
    );
  });
});
