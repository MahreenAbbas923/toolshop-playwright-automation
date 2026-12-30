const { test, expect } = require("../../fixtures/login");
const [searchTerm] = require("../../test-data/search.json");
const { cash } = require("../../test-data/checkout.json");

test("TC-079 Complete Customer Shopping Journey @e2e @positive", async ({
  page,
  data,
  register,
  login,
  profile,
  home,
  searchFilter,
  product,
  cart,
  checkout,
}) => {
  test.setTimeout(180_000);

  // Register a unique customer and sign in through the login form.
  await register.open();
  const [registration] = await Promise.all([
    page.waitForResponse("**/users/register", { timeout: 60000 }),
    register.register(data),
  ]);
  expect(registration.status()).toBe(201);
  await expect(page).toHaveURL(/\/auth\/login$/);
  await login.login(data);
  await expect(page).toHaveURL(/\/account$/);
  await expect(profile.menu).toContainText(data.first_name);

  // Wait for the search results before choosing an in-stock product.
  await home.open();
  const results = page.waitForResponse("**/products/search*");
  await searchFilter.search(searchTerm);
  const response = await results;
  const products = await response.json();
  await expect(home.names).toHaveText(products.data.map((item) => item.name));
  const name = await home.choose();
  await expect(product.name).toHaveText(name);
  await expect(product.price).toHaveText(/^\d+\.\d{2}$/);
  const price = "$" + (await product.price.innerText()).trim();

  // Compare the basket with the product page.
  await product.add.click();
  await expect(cart.badge).toHaveText("1");
  await cart.open();
  await expect(cart.title).toContainText(name);
  await expect(cart.qty).toHaveValue("1");
  await expect(cart.price).toHaveText(price);
  await expect(cart.total).toHaveText(price);

  // Verify the saved postcode and complete the billing address.
  const address = data.address;
  await checkout.billing(cart);
  await expect(checkout.country).toHaveValue(address.country);
  await expect(checkout.postcode).toHaveValue(address.postal_code);
  // Toolshop assigns its own street, city and state for this postcode.
  const billing = await checkout.completeAddress(address);
  expect(billing).toMatchObject({
    street: expect.stringMatching(/\S/),
    city: expect.stringMatching(/\S/),
    state: expect.stringMatching(/\S/),
  });
  await expect(checkout.postcode).toHaveValue(address.postal_code);
  await expect(checkout.street).toHaveValue(billing.street);
  await expect(checkout.city).toHaveValue(billing.city);
  await expect(checkout.state).toHaveValue(billing.state);
  await expect(checkout.houseNumber).toHaveValue(address.house_number);

  // Confirm payment, then place the order and verify the invoice.
  await checkout.payment(cash);
  await expect(checkout.method).toHaveValue(cash);
  await checkout.finish.click();
  await expect(checkout.success).toHaveText("Payment was successful");
  const invoice = page.waitForResponse("**/invoices");
  await checkout.finish.click();
  const order = await invoice;
  expect(order.status(), await order.text()).toBe(201);
  await expect(checkout.confirmation).toContainText(/INV-\d+/);

  // A signed-out customer must be redirected away from the account.
  await profile.signOut();
  await page.goto("/account", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveURL(/\/auth\/login$/);
  await expect(home.login).toBeVisible();
  await expect(login.submit).toBeVisible();
});
