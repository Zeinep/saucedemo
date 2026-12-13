const { expect } = require('@playwright/test');
const { parsePrice } = require('../utils/money');

// Item rows. The cart and the checkout overview use the same markup, so both pages share this.
class LineItemList {
  constructor(page) {
    this.page = page;
    this.rows = page.getByTestId('inventory-item');
  }

  row(name) {
    return this.rows.filter({
      has: this.page.getByTestId('inventory-item-name').getByText(name, { exact: true }),
    });
  }

  async read() {
    // rows.all() doesn't wait, so wait for the first row before reading
    await expect(this.rows.first()).toBeVisible();
    const items = [];
    for (const row of await this.rows.all()) {
      items.push({
        name: (await row.getByTestId('inventory-item-name').innerText()).trim(),
        price: parsePrice(await row.getByTestId('inventory-item-price').innerText()),
        quantity: Number(await row.getByTestId('item-quantity').innerText()),
      });
    }
    return items;
  }
}

module.exports = { LineItemList };
