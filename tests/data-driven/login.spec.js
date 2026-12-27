const { test, expect } = require("../../fixtures");
test.describe("Login validation @authentication @functional @negative", () => {
  test.beforeEach(async ({ login }) => login.open());
  for (const [
    id,
    title,
    email,
    password,
    error,
  ] of require("../../test-data/login.json"))
    test(id + " " + title, async ({ login }) => {
      await login.login({ email, password });
      await expect(login.errors.first()).toContainText(new RegExp(error, "i"));
      if (!email && !password) await expect(login.errors).toHaveCount(2);
    });
});
