const { test, expect } = require("../../fixtures/login");
test.describe("Accounts @authentication @regression", () => {
  test("TC-005 valid login @positive @smoke", async ({
    login,
    user,
    page,
    profile,
  }) => {
    await login.open();
    await login.login(user);
    await expect(page).toHaveURL(/\/account$/);
    await expect(profile.menu).toContainText(user.first_name);
  });
  test("TC-006 wrong password @negative", async ({ login, user }) => {
    await login.open();
    await login.login({ ...user, password: "Wrong!234" });
    await expect(login.errors.first()).toContainText(
      /invalid email or password/i,
    );
  });
  test("TC-007 redirect guest from account", async ({ page, login }) => {
    await page.goto("/account", { waitUntil: "domcontentloaded" });
    await expect(login.submit).toBeVisible();
    await expect(page).toHaveURL(/auth\/login/);
  });
  test("TC-008 forgot password requires email", async ({ login, page }) => {
    await login.open();
    await login.forgot.click();
    await login.reset.click();
    await expect(page).toHaveURL(/forgot-password/);
    await expect(login.errors.first()).toContainText(/required/i);
  });
  test("TC-009 registration link", async ({ login, register }) => {
    await login.open();
    await login.register.click();
    await expect(register.form).toBeVisible();
  });
  test.describe("Customer session", () => {
    test.use({ storageState: async ({ signedIn }, use) => use(signedIn) });
    test.beforeEach(async ({ profile }) => profile.open());
    test("TC-010 logout revokes access", async ({ profile, home, page }) => {
      await profile.signOut();
      await expect(home.login).toBeVisible();
      await page.goto("/account");
      await expect(page).toHaveURL(/login/);
    });
    test("TC-011 reload retains identity", async ({ page, profile, user }) => {
      await page.reload();
      await expect(profile.menu).toContainText(user.first_name);
    });
    test("TC-012 new context isolated", async ({
      browser,
      context,
      baseURL,
      profile,
      forwardToolshop,
    }) => {
      const guest = await browser.newContext({
        baseURL,
        storageState: { cookies: [], origins: [] },
      });
      try {
        const tab = await guest.newPage();
        await forwardToolshop(guest);
        await tab.goto("/account");
        await expect(tab).toHaveURL(/login/);
        await expect(profile.menu).toBeVisible();
        expect(guest).not.toBe(context);
      } finally {
        await guest.unrouteAll({ behavior: "wait" });
        await guest.close();
      }
    });
    test("TC-013 profile identity", async ({ profile, user }) => {
      await profile.edit.click();
      await expect(profile.first).toHaveValue(user.first_name);
      await expect(profile.email).toHaveValue(user.email);
    });
  });
});
