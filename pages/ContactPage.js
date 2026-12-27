module.exports = class ContactPage {
  constructor(page) {
    this.page = page;
    this.message = page.getByLabel(/^Message/);
    this.submit = page.getByTestId("contact-submit");
    this.upload = page.getByTestId("attachment");
    this.subject = page.getByTestId("subject");
    this.alert = page.locator(".alert");
  }
  async open() {
    await this.page.goto("/contact", { waitUntil: "domcontentloaded" });
  }
  async fill(data) {
    for (const key of ["first-name", "last-name", "email"])
      await this.page.getByTestId(key).fill(data[key]);
    await this.subject.selectOption(data.subject);
    await this.message.fill(data.message);
  }
};
