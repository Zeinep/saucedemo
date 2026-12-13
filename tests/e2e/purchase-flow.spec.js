const { test, expect } = require('../../src/fixtures');
const { SortOption } = require('../../src/pages/InventoryPage');
const { cheapest, mostExpensive, sortNamesAscending, namesOf } = require('../../src/utils/products');
const { sumPrices, toCents } = require('../../src/utils/money');

test.describe('Purchase flow', () => {
  test('standard user buys the cheapest item and the last item sorted A to Z', async ({
    loginPage,
    inventoryPage,
    cartPage,
    checkoutInformationPage,
    checkoutOverviewPage,
    checkoutCompletePage,
    customer,
  }) => {
    // what the cart should contain at the current point
    let expectedCart = [];

    const credentials = await test.step('1. Obtain the standard user credentials', async () => {
      await loginPage.open();
      const resolved = await loginPage.resolveStandardUser();
      expect(resolved.username, 'username should be resolved').toBeTruthy();
      return resolved;
    });

    await test.step('2. Log in with the standard user', async () => {
      await loginPage.login(credentials);
      await inventoryPage.expectLoaded();
    });

    const products = await inventoryPage.readProducts();
    const lowest = cheapest(products);
    const highest = mostExpensive(products);

    await test.step(`3. Add the highest (${highest.name}) and lowest (${lowest.name}) priced products`, async () => {
      expect(lowest.name, 'need two different products to compare').not.toBe(highest.name);

      await inventoryPage.addToCart(highest.name);
      await inventoryPage.addToCart(lowest.name);
      expectedCart = [highest, lowest];
      await inventoryPage.header.expectCartCount(expectedCart.length);

      await inventoryPage.header.openCart();
      await cartPage.expectLoaded();
      expect(namesOf(await cartPage.readItems())).toEqual(namesOf(expectedCart));
    });

    await test.step('4. Remove the highest priced item and verify the cart again', async () => {
      await cartPage.removeItem(highest.name);
      expectedCart = [lowest];

      const items = await cartPage.readItems();
      expect(namesOf(items)).toEqual(namesOf(expectedCart));
      expect(items[0].price).toBe(lowest.price);
      expect(items[0].quantity).toBe(1);
      await cartPage.header.expectCartCount(expectedCart.length);
    });

    const lastByName = await test.step('5. Sort by Name (A to Z) and add the last product', async () => {
      await cartPage.continueShopping();
      await inventoryPage.expectLoaded();
      await inventoryPage.sortBy(SortOption.NAME_A_TO_Z);

      const names = await inventoryPage.readProductNames();
      expect(names, 'products should be listed A to Z').toEqual(sortNamesAscending(names));

      const last = (await inventoryPage.readProducts()).at(-1);
      expect(
        expectedCart.map((p) => p.name),
        'the last product should not already be in the cart',
      ).not.toContain(last.name);

      await inventoryPage.addToCart(last.name);
      expectedCart = [...expectedCart, last];
      await inventoryPage.header.expectCartCount(expectedCart.length);
      return last;
    });

    await test.step('6. Go to checkout', async () => {
      await inventoryPage.header.openCart();
      await cartPage.expectLoaded();
      expect(namesOf(await cartPage.readItems())).toEqual(namesOf(expectedCart));

      await cartPage.checkout();
      await checkoutInformationPage.expectLoaded();
      await checkoutInformationPage.submit(customer);
      await checkoutOverviewPage.expectLoaded();

      expect(namesOf(await checkoutOverviewPage.readItems())).toEqual(namesOf(expectedCart));

      const summary = await checkoutOverviewPage.readSummary();
      expect(toCents(summary.itemTotal), 'item total = sum of item prices').toBe(
        toCents(sumPrices(expectedCart.map((p) => p.price))),
      );
      expect(toCents(summary.total), 'total = item total + tax').toBe(
        toCents(sumPrices([summary.itemTotal, summary.tax])),
      );
      test.info().annotations.push({
        type: 'order',
        description: `${lowest.name} + ${lastByName.name} = $${summary.total}`,
      });
    });

    await test.step('7. Finish the order', async () => {
      await checkoutOverviewPage.finish();
    });

    await test.step('8. Verify that the order is placed', async () => {
      await checkoutCompletePage.expectOrderPlaced();
    });

    await test.step('9. Verify that the cart is empty', async () => {
      await checkoutCompletePage.header.expectCartCount(0);
      await checkoutCompletePage.header.openCart();
      await cartPage.expectEmpty();
    });

    await test.step('10. Log out', async () => {
      await cartPage.header.logout();
      await loginPage.expectLoggedOut();
    });
  });
});
