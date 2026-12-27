module.exports = class ProductPage {
  constructor(page) {
    this.page = page;
    for (const [key, id] of Object.entries({
      name: "product-name",
      price: "unit-price",
      description: "product-description",
      plus: "increase-quantity",
      minus: "decrease-quantity",
      quantity: "quantity",
      add: "add-to-cart",
      favorite: "add-to-favorites",
      specs: "product-specs",
    }))
      this[key] = page.getByTestId(id).first();
  }
  async changeQuantity(value) {
    await this.quantity.clear();
    await this.quantity.fill(String(value));
  }
};
