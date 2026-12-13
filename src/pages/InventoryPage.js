const { expect } = require('@playwright/test');
const { HeaderComponent } = require('../components/HeaderComponent');
const { parsePrice } = require('../utils/money');

// Labels as they appear in the sort dropdown
const SortOption = Object.freeze({
  NAME_A_TO_Z: 'Name (A to Z)',
  NAME_Z_TO_A: 'Name (Z to A)',
  PRICE_LOW_TO_HIGH: 'Price (low to high)',
  PRICE_HIGH_TO_LOW: 'Price (high to low)',
});

class InventoryPage {
  constructor(page) {
    this.page = page;
    this.header = new HeaderComponent(page);
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.sortDropdown = page.getByTestId('product-sort-container');
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/inventory\.html$/);
    await expect(this.title).toHaveText('Products');
    await expect(this.items.first()).toBeVisible();
  }

  item(name) {
    return this.items.filter({
      has: this.page.getByTestId('inventory-item-name').getByText(name, { exact: true }),
    });
  }

  // All products, in the order shown on the page
  async readProducts() {
    const products = [];
    for (const card of await this.items.all()) {
      products.push({
        name: (await card.getByTestId('inventory-item-name').innerText()).trim(),
        price: parsePrice(await card.getByTestId('inventory-item-price').innerText()),
      });
    }
    return products;
  }

  async readProductNames() {
    return (await this.items.getByTestId('inventory-item-name').allInnerTexts()).map((n) => n.trim());
  }

  async addToCart(name) {
    const card = this.item(name);
    await card.getByRole('button', { name: 'Add to cart' }).click();
    await expect(card.getByRole('button', { name: 'Remove' })).toBeVisible();
  }

  async sortBy(label) {
    await this.sortDropdown.selectOption({ label });
  }
}

module.exports = { InventoryPage, SortOption };
