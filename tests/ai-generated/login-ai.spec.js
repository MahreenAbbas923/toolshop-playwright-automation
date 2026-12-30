const { test, expect } = require("../../fixtures/login");

test("TC-080 submit blank login credentials @ai @negative", async ({
  login,
  page,
}) => {
  await login.open();

  await login.submit.click();

  await expect(login.emailError).toHaveText("Email is required");
  await expect(login.passwordError).toHaveText("Password is required");
  await expect(page).toHaveURL(/\/auth\/login$/);
});
