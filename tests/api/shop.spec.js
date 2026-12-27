const { test, expect } = require("../../fixtures");
const { api } = require("../../utils/api");
test.describe("Toolshop @api @regression", () => {
  let product, client;
  test.beforeAll(async ({ playwright }) => {
    client = await playwright.request.newContext({ baseURL: api("/") });
    const response = await client.get("/products");
    expect(response.status()).toBe(200);
    product = (await response.json()).data[0];
  });
  test.afterAll(async () => client.dispose());
  test("TC-101 paginated catalogue contract @smoke", async ({ request }) => {
    const r = await request.get(api("/products?page=1"));
    expect(r.status()).toBe(200);
    expect(r.headers()["content-type"]).toMatch(/application\/json/);
    const body = await r.json();
    expect(body.total).toBeGreaterThan(0);
    expect(body.data).toHaveLength(body.per_page);
    for (const item of body.data)
      expect(item).toMatchObject({
        id: expect.any(String),
        name: expect.any(String),
        price: expect.any(Number),
      });
  });
  test("TC-102 product detail matches listing", async ({ request }) => {
    const r = await request.get(api("/products/" + product.id));
    expect(r.status()).toBe(200);
    expect(await r.json()).toMatchObject({
      name: product.name,
      price: product.price,
      description: expect.any(String),
    });
  });
  test("TC-103 related products exclude original", async ({ request }) => {
    const r = await request.get(api("/products/" + product.id + "/related"));
    expect(r.status()).toBe(200);
    let items = await r.json();
    expect(items.length).toBeGreaterThan(0);
    expect(items.map((i) => i.id)).not.toContain(product.id);
  });
  test("TC-104 unknown product @negative", async ({ request }) =>
    expect(
      (await request.get(api("/products/" + crypto.randomUUID()))).status(),
    ).toBe(404));
  test("TC-105 search matches query", async ({ request }) => {
    const r = await request.get(api("/products/search?q=pliers"));
    expect(r.status()).toBe(200);
    const { data } = await r.json();
    expect(data.some((p) => /pliers/i.test(p.name))).toBe(true);
  });
  for (const [id, path] of [
    ["106", "users/me"],
    ["107", "favorites"],
    ["108", "messages"],
  ])
    test(
      "TC-" + id + " guest denied " + path + " @negative",
      async ({ request }) =>
        expect((await request.get(api("/" + path))).status()).toBe(401),
    );
  test("TC-109 registration rejects missing fields @negative", async ({
    request,
  }) => {
    const r = await request.post(api("/users/register"), { data: {} });
    expect(r.status()).toBe(422);
    expect(await r.text()).toMatch(/email.*required/i);
  });
  test("TC-110 authenticated identity", async ({ request, user }) => {
    const r = await request.get(api("/users/me"), { headers: user.headers });
    expect(r.status()).toBe(200);
    expect(await r.json()).toMatchObject({ email: user.email, id: user.id });
  });
  test("TC-111 PATCH own profile", async ({ request, user }) => {
    const headers = user.headers;
    const r = await request.patch(api("/users/" + user.id), {
      headers,
      data: { first_name: "Taylor" },
    });
    expect(r.status()).toBe(200);
    expect(
      (await (await request.get(api("/users/me"), { headers })).json())
        .first_name,
    ).toBe("Taylor");
  });
  test("TC-115 request password reset for new account @authentication", async ({
    request,
    user,
  }) => {
    const r = await request.post(api("/users/forgot-password"), {
      data: { email: user.email },
    });
    expect(r.status()).toBe(200);
    expect((await r.json()).success).toBeTruthy();
  });
  test.describe("Disposable cart", () => {
    let url;
    test.beforeEach(async ({ request }) => {
      const r = await request.post(api("/carts"));
      expect(r.status()).toBe(201);
      const { id } = await r.json();
      expect(id).toBeTruthy();
      url = api("/carts/" + id);
    });
    test.afterEach(async ({ request }) => {
      if (url) {
        const r = await request.delete(url);
        url = null;
        expect(r.status()).toBe(204);
      }
    });
    test("TC-112 POST add and PUT quantity", async ({ request }) => {
      const data = { product_id: product.id, quantity: 1 };
      expect((await request.post(url, { data })).status()).toBe(200);
      expect(
        (
          await request.put(url + "/product/quantity", {
            data: { ...data, quantity: 3 },
          })
        ).status(),
      ).toBe(200);
      const r = await request.get(url);
      expect(r.status()).toBe(200);
      expect((await r.json()).cart_items[0].quantity).toBe(3);
    });
    test("TC-113 missing product lookup @negative", async ({ request }) =>
      expect(
        (await request.post(url, { data: { quantity: 1 } })).status(),
      ).toBe(404));
    test("TC-116 negative quantities rejected @negative", async ({
      request,
    }) => {
      const r = await request.post(url, {
        headers: { Accept: "application/json" },
        data: { product_id: product.id, quantity: -1 },
      });
      expect(r.status()).toBe(422);
      expect((await r.json()).errors.quantity[0]).toContain("at least 1");
    });
    test("TC-114 DELETE cart invalidates lookup", async ({ request }) => {
      const target = url;
      expect((await request.delete(target)).status()).toBe(204);
      url = null;
      expect((await request.get(target)).status()).toBe(404);
    });
  });
});
