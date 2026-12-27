module.exports = class FavoritesPage {
  constructor(page) {
    this.page = page;
    this.names = page.getByTestId("product-name");
    this.remove = page.getByTestId("delete");
  }
  async open() {
    await this.page.goto("/account/favorites", {
      waitUntil: "domcontentloaded",
    });
  }
};
