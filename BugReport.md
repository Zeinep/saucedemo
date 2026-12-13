# SD-001: An order can be placed with an empty cart

| | |
|---|---|
| **Application** | Swag Labs, https://www.saucedemo.com/ |
| **Area** | Cart / Checkout |
| **Environment** | Windows 11, Chromium 160 (Playwright build), 1280x800 |
| **User** | `standard_user` |
| **Date found** | 2026-12-13 |
| **Reproducible** | Always, I hit it every time I tried |
| **Severity** | Major |
| **Priority** | High |

## What happens

While looking around the purchase flow I opened the cart without adding anything. The cart is empty, but the **Checkout** button is still enabled. I carried on to see how far it would go: it lets me fill in my details, shows an overview with a $0 total, and when I press **Finish** it says "Thank you for your order!". So the shop accepts an order with no products in it.

## Steps to reproduce

1. Go to https://www.saucedemo.com/ and log in as `standard_user` (password from the login page).
2. Don't add anything. Click the cart icon in the top right.
3. Click **Checkout**.
4. Enter First Name `Jane`, Last Name `Tester`, Zip `10001` and click **Continue**.
5. On the overview page, click **Finish**.

If the cart isn't empty to begin with, use the menu and choose *Reset App State* first.

## Expected

On step 3 **Checkout** should be disabled, or it should tell the user the cart is empty. Either way, an order with no items should never go through.

## Actual

- Step 3 opens "Checkout: Your Information" as if everything were fine.
- Step 4 opens the overview with no items in the list and:
  ```
  Item total: $0
  Tax: $0.00
  Total: $0.00
  ```
  The **Finish** button is enabled.
- Step 5 goes to `/checkout-complete.html` and shows "Thank you for your order!".

## Screenshots

- [Empty cart with an enabled Checkout button](screenshots/SD-001-empty-cart.png)
- [Overview with $0 totals](screenshots/SD-001-overview-zero-total.png)
- [Order confirmation](screenshots/SD-001-confirmation.png)

## Why Major

It breaks a basic rule of a shop: an order has to contain something. In a real system every one of these would create an empty order that payment, shipping and reporting would have to deal with. I didn't rate it Critical because nothing crashes, no money is taken, no data is lost and normal orders still work. It's more than Minor because the problem is in the checkout transaction itself, not in wording or layout.

## Why High priority

Checkout is where the shop makes its money, and any logged-in user can get here in a few clicks with no special data. Empty orders would clutter order history and could trigger emails or shipping jobs for nothing. The fix is small (disable Checkout on an empty cart and check again on the overview/finish step), so I'd put it in the current sprint.

## Note for the developer

Disabling the button isn't enough on its own. `/checkout-step-two.html` can be opened directly, so the overview and **Finish** need to refuse an empty cart too.

## Other things I noticed

I haven't written these up as separate bugs, but I did see all three:

| Observation | How to see it | Suggested severity |
|---|---|---|
| Item total shows floating-point noise: `$57.980000000000004` | Add *Sauce Labs Onesie* ($7.99) and *Sauce Labs Fleece Jacket* ($49.99), go to the checkout overview | Minor, but very visible |
| With an empty cart, Item total is `$0` while Tax and Total show `$0.00` | Same steps as above | Trivial |
| Checkout information accepts fields that contain only spaces | Type three spaces in each field and click Continue | Minor |
