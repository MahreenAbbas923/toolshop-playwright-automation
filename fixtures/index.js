const { test: base, expect } = require("@playwright/test");
const { api, customer } = require("../utils/api");
const objects = {};
for (const name of [
  "Home",
  "Login",
  "Register",
  "Product",
  "Contact",
  "Cart",
  "Checkout",
  "Favorites",
  "Profile",
  "SearchFilter",
]) {
  objects[name[0].toLowerCase() + name.slice(1)] = async ({ page }, use) =>
    use(new (require("../pages/" + name + "Page"))(page));
}
const test = base.extend({
  ...objects,
  // Surface blocked documents separately from missing application controls.
  context: async ({ context }, use, testInfo) => {
    context.on("response", (response) => {
      if (!response.request().isNavigationRequest()) return;
      if (response.headers()["cf-mitigated"] !== "challenge") return;
      const path = new URL(response.url()).pathname;
      const description = `Cloudflare verification on ${path} (HTTP ${response.status()})`;
      testInfo.annotations.push({ type: "Access challenge", description });
      console.warn(description);
    });
    await use(context);
  },
  data: async ({}, use) => use(customer()),
  user: async ({ request, data }, use) => {
    const created = await request.post(api("/users/register"), { data });
    expect(created.status()).toBe(201);
    const { id } = await created.json();
    const auth = await request.post(api("/users/login"), {
      data: { email: data.email, password: data.password },
    });
    expect(auth.status()).toBe(200);
    const { access_token: token } = await auth.json();
    await use({
      ...data,
      id,
      token,
      headers: { Authorization: "Bearer " + token },
    });
  },
  // Keep tokens in memory and scope each state to a single test.
  signedIn: async ({ user, baseURL }, use) =>
    use({
      cookies: [],
      origins: [
        {
          origin: new URL(baseURL).origin,
          localStorage: [{ name: "auth-token", value: user.token }],
        },
      ],
    }),
});
module.exports = { test, expect };
