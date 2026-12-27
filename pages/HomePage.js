module.exports = class HomePage {
  constructor(page) {
    this.page = page;
    this.names = page.getByTestId("product-name");
    this.prices = page.getByTestId("product-price");
    this.cards = page.locator("a.card");
    this.menu = page.getByRole("button", { name: "Toggle navigation" });
    this.contact = page.getByTestId("nav-contact");
    this.login = page.getByTestId("nav-sign-in");
    this.categories = page.getByTestId("nav-categories");
    this.tools = page.getByTestId("nav-hand-tools");
    this.next = page.getByTestId("pagination-next");
    this.previous = page.getByTestId("pagination-prev");
  }
  async open() {
    await this.page.goto("/", { waitUntil: "domcontentloaded" });
    await this.names.first().waitFor();
  }
  async choose(index = 0) {
    const available = this.cards
      .filter({ hasNot: this.page.getByTestId("out-of-stock") })
      .getByTestId("product-name");
    const item =
      typeof index === "string"
        ? available.filter({ hasText: index })
        : available.nth(index);
    const name = (await item.innerText()).trim();
    await item.scrollIntoViewIfNeeded();
    const box = await item.boundingBox();
    await this.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await item.click();
    await this.page.waitForURL("**/product/*", {
      waitUntil: "domcontentloaded",
    });
    return name;
  }
  async reveal() {
    await this.login.waitFor({ state: "attached" });
    if (await this.menu.isVisible()) await this.menu.click();
  }
};
