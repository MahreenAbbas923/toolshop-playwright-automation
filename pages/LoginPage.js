module.exports = class LoginPage {
  constructor(page) {
    this.page = page;
    this.email = page.getByPlaceholder("Your email", { exact: true });
    this.password = page.getByTestId("password");
    this.submit = page.getByTestId("login-submit");
    this.forgot = page.getByTestId("forgot-password-link");
    this.reset = page.getByTestId("forgot-password-submit");
    this.register = page.getByTestId("register-link");
    this.errors = page.locator(".alert");
    // Locate each field's error independently of the validation message.
    this.emailError = page.getByTestId("email-error");
    this.passwordError = page.getByTestId("password-error");
  }
  async open() {
    await this.page.goto("/auth/login", { waitUntil: "domcontentloaded" });
  }
  async login({ email, password }) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }
};
