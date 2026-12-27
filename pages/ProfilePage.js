module.exports = class ProfilePage {
  constructor(page) {
    this.page = page;
    this.menu = page.getByTestId("nav-menu");
    this.logout = page.getByTestId("nav-sign-out");
    this.email = page.getByTestId("email");
    this.first = page.getByTestId("first-name");
    this.edit = page.getByTestId("nav-profile");
    this.save = page.getByTestId("update-profile-submit");
  }
  async open() {
    await this.page.goto("/account", { waitUntil: "domcontentloaded" });
    await this.menu.waitFor();
  }
  async signOut() {
    await this.menu.click();
    await this.logout.click();
  }
};
