module.exports = class SearchFilterPage {
  constructor(page) {
    this.page = page;
    this.query = page.getByPlaceholder("Search", { exact: true });
    this.reset = page.getByTestId("search-reset");
    this.submit = page.getByTestId("search-submit");
    this.none = page.getByTestId("no-results");
    this.sort = page.getByTestId("sort");
    this.max = page.getByRole("slider").last();
    this.eco = page.getByTestId("eco-friendly-filter");
  }
  checkbox(name) {
    return this.page.getByRole("checkbox", { name, exact: true });
  }
  async refresh(action) {
    const pending = this.page.waitForResponse(
      (r) =>
        new URL(r.url()).pathname === "/products" &&
        r.request().method() === "QUERY",
    );
    await action();
    return (await pending).json();
  }
  async search(value) {
    await this.query.fill(value);
    await this.query.press("Enter");
  }
};
