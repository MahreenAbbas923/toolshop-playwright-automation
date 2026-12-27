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
    for (const [key, value] of Object.entries({ ...fields, ...address }))
      if (key !== "country") await this.field(key).fill(value);
    await this.submit.click();
  }
};
