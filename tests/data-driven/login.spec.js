const { test, expect } = require("../../fixtures/login");
const cases = require("../../test-data/login.json");

test.describe("Login matrix @ddt @authentication @functional", () => {
  test.beforeEach(async ({ login }) => {
    await login.open();
  });

  for (const scenario of cases) {
    const { id, email, password, expectedResult } = scenario;
    const title = `${id} ${email} email, ${password} password — ${expectedResult}`;

    // Only server-side login checks need a registered customer.
    if (expectedResult === "Successful login") {
      test(title + " @positive", async ({ login, user, page, profile }) => {
        await login.login(user);
        await expect(page).toHaveURL(/\/account$/);
        await expect(profile.menu).toContainText(user.first_name);
      });
    } else if (expectedResult === "Invalid credentials") {
      test(title + " @negative", async ({ login, user, page }) => {
        await login.login({ email: user.email, password: "Wrong!234" });
        await expect(login.errors).toContainText(/invalid email or password/i);
        await expect(page).toHaveURL(/\/auth\/login$/);
      });
    } else {
      test(title + " @negative", async ({ login, data }) => {
        await login.login(getCredentials(scenario, data));
        await checkFieldErrors(login, scenario);
      });
    }
  }
});

// Start with valid data and change only the fields specified in JSON.
function getCredentials(scenario, data) {
  let email = data.email;
  let password = data.password;

  if (scenario.email === "blank") email = "";
  else if (scenario.email === "invalid") email = "invalid";

  if (scenario.password === "blank") password = "";
  else if (scenario.password === "invalid") password = "Wrong!234";

  return { email, password };
}

async function checkFieldErrors(login, scenario) {
  if (scenario.email === "blank") {
    await expect(login.emailError).toHaveText(/email is required/i);
  } else if (scenario.email === "invalid") {
    await expect(login.emailError).toHaveText(/valid|format|incorrect/i);
  } else {
    await expect(login.emailError).toBeHidden();
  }

  if (scenario.password === "blank") {
    await expect(login.passwordError).toHaveText(/password is required/i);
  } else {
    await expect(login.passwordError).toBeHidden();
  }
}
