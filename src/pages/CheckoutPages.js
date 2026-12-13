const { expect } = require('@playwright/test');
const { HeaderComponent } = require('../components/HeaderComponent');
const { LineItemList } = require('../components/LineItemList');
const { parsePrice } = require('../utils/money');

// Checkout step one: customer details
class CheckoutInformationPage {
  constructor(page) {
    this.page = page;
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.errorMessage = page.getByTestId('error');
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/checkout-step-one\.html$/);
  }

  async submit({ firstName, lastName, postalCode }) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
    await this.continueButton.click();
  }
}

// Checkout step two: overview and totals
class CheckoutOverviewPage {
  constructor(page) {
    this.page = page;
    this.lineItems = new LineItemList(page);
    this.itemTotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/checkout-step-two\.html$/);
    await expect(this.finishButton).toBeVisible();
  }

  readItems() {
    return this.lineItems.read();
  }

  async readSummary() {
    return {
      itemTotal: parsePrice(await this.itemTotalLabel.innerText()),
      tax: parsePrice(await this.taxLabel.innerText()),
      total: parsePrice(await this.totalLabel.innerText()),
    };
  }

  async finish() {
    await this.finishButton.click();
  }
}

// Confirmation page
class CheckoutCompletePage {
  constructor(page) {
    this.page = page;
    this.header = new HeaderComponent(page);
    this.completeHeader = page.getByTestId('complete-header');
    this.backHomeButton = page.getByTestId('back-to-products');
  }

  async expectOrderPlaced() {
    await expect(this.page).toHaveURL(/\/checkout-complete\.html$/);
    await expect(this.completeHeader).toHaveText('Thank you for your order!');
  }
}

module.exports = { CheckoutInformationPage, CheckoutOverviewPage, CheckoutCompletePage };
