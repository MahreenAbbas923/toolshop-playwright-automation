module.exports = class RegisterPage {
  constructor(page) {
    this.page = page;
    this.submit = page.getByTestId("register-submit");
    this.form = page.getByTestId("register-form");
  }
  field(key) {
    return this.page.getByTestId(key.replace(/^(first|last)_name$/, "$1-name"));
  }
  error(key) {
    return this.page.getByTestId(key + "-error");
  }
  async open() {
    await this.page.goto("/auth/register", { waitUntil: "domcontentloaded" });
  }
  async register({ address, ...fields }) {
    await this.field("country").selectOption(address.country);
    for (const [key, value] of Object.entries(fields))
      await this.field(key).fill(value);
    // Let the asynchronous postcode lookup finish before editing its fields.
    await this.field("postal_code").fill(address.postal_code);
    const lookup = this.page.waitForResponse("**/postcode-lookup*");
    await this.field("house_number").fill(address.house_number);
    await this.field("house_number").press("Tab");
    const response = await lookup;
    await response.finished();
    for (const key of ["street", "city", "state"])
      await this.field(key).fill(address[key]);
    await this.submit.click();
  }
};
