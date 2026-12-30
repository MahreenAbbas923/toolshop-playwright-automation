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
    this.houseNumber = page.getByTestId("house_number");
    this.country = page.getByTestId("country");
    this.city = page.getByTestId("city");
    this.state = page.getByTestId("state");
    this.confirmation = page.getByText(
      /Thanks for your order! Your invoice number is/i,
    );
    this.postcode = page.getByTestId("postal_code");
    this.error = page.getByTestId("payment-error-message");
    this.card = page.getByTestId("credit_card_number");
  }
  async billing(cart) {
    await cart.next.click();
    await this.second.click();
    await this.street.waitFor();
  }
  async completeAddress(address) {
    // The postcode lookup can overwrite the street, city and state.
    await this.postcode.clear();
    await this.houseNumber.fill(address.house_number);
    const lookup = this.page.waitForResponse("**/postcode-lookup*");
    await this.postcode.fill(address.postal_code);
    await this.postcode.press("Tab");
    const response = await lookup;
    return response.json();
  }
  async payment(method) {
    await this.third.click();
    await this.method.selectOption(method);
  }
};
