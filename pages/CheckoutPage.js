module.exports = class CheckoutPage {
  constructor(page) {
    this.page = page;
    this.signIn = page.getByTestId("login-form");
    this.second = page.getByTestId("proceed-2");
    this.third = page.getByTestId("proceed-3");
    this.method = page.getByTestId("payment-method");
    this.finish = page.getByTestId("finish");
    this.success = page.getByTestId("payment-success-message");
    this.street = page.getByTestId("street");
    this.postcode = page.getByTestId("postal_code");
    this.error = page.getByTestId("payment-error-message");
    this.card = page.getByTestId("credit_card_number");
  }
  async billing(cart) {
    await cart.next.click();
    await this.second.click();
    await this.street.waitFor();
  }
  async payment(method) {
    await this.third.click();
    await this.method.selectOption(method);
  }
};
