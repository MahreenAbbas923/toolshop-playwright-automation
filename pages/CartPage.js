module.exports = class CartPage {
  constructor(page) {
    this.page = page;
    this.billingStep = page.locator(
      "xpath=//*[normalize-space(text())='Billing Address']",
    );
    this.link = page.getByTestId("nav-cart");
    this.badge = page.getByTestId("cart-quantity");
    this.title = page.getByTestId("product-title");
    this.qty = page.getByTestId("product-quantity");
    this.price = page.getByTestId("product-price");
    this.line = page.getByTestId("line-price");
    this.total = page.getByTestId("cart-total");
    this.remove = page.locator("table .btn-danger");
    this.next = page.getByTestId("proceed-1");
    this.empty = page.getByText(/cart is empty|no items in your cart/i);
  }
  async open() {
    await this.link.click();
    await this.title.first().waitFor();
  }
  async add(home, product, index = 0) {
    await home.open();
    const name = await home.choose(index);
    this.selectedName = name;
    await product.add.waitFor();
    const [response] = await Promise.all([
      this.page.waitForResponse(
        (r) =>
          r.request().method() === "POST" && /\/carts\/[^/?]+$/.test(r.url()),
      ),
      product.add.click(),
    ]);
    if (!response.ok())
      throw new Error(`Adding ${name} failed (HTTP ${response.status()})`);
    await this.badge.waitFor({ state: "attached" });
    return name;
  }
  async update(n) {
    await this.qty.fill(String(n));
    await this.qty.press("Tab");
  }
};
