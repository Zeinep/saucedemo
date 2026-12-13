const { expect } = require('@playwright/test');
const { HeaderComponent } = require('../components/HeaderComponent');
const { LineItemList } = require('../components/LineItemList');

class CartPage {
  constructor(page) {
    this.page = page;
    this.header = new HeaderComponent(page);
    this.lineItems = new LineItemList(page);
    this.title = page.getByTestId('title');
    this.checkoutButton = page.getByTestId('checkout');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/cart\.html$/);
    await expect(this.title).toHaveText('Your Cart');
  }

  readItems() {
    return this.lineItems.read();
  }

  async removeItem(name) {
    const row = this.lineItems.row(name);
    await row.getByRole('button', { name: 'Remove' }).click();
    await expect(row).toHaveCount(0);
  }

  async expectEmpty() {
    await expect(this.lineItems.rows).toHaveCount(0);
  }

  async continueShopping() {
    await this.continueShoppingButton.click();
  }

  async checkout() {
    await this.checkoutButton.click();
  }
}

module.exports = { CartPage };
