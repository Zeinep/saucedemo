# SauceDemo QA homework

My solution for the QA homework on [SauceDemo](https://www.saucedemo.com/).

| Part | Where |
|---|---|
| 1. Manual test cases | [`ManualTestCases.feature`](ManualTestCases.feature): one positive, two negative and one edge-case scenario in Gherkin |
| 2. Exploratory testing | [`BugReport.md`](BugReport.md): an order can be placed with an empty cart |
| 3. UI automation | Playwright with JavaScript, in `src/` and `tests/` |

## Running the tests

You need Node.js 18 or newer.

```bash
npm ci
npx playwright install chromium firefox
npm test
```

| Command | What it does |
|---|---|
| `npm test` | Runs the purchase flow in Chromium and Firefox |
| `npm run test:e2e` | Chromium only |
| `npm run test:headed` | Chromium with the browser window visible |
| `npm run report` | Opens the HTML report from the last run |

## The automated scenario

`tests/e2e/purchase-flow.spec.js` is the 10-step scenario from the task. Each step is a `test.step`, so the HTML report reads like the task description.

1. Get the standard user's credentials.
2. Log in.
3. Add the most expensive and the cheapest product.
4. Remove the most expensive one and check the cart again.
5. Sort by Name (A to Z) and add the last product.
6. Go to checkout, fill in the details and check the overview.
7. Finish the order.
8. Check that the order is placed.
9. Check that the cart is empty.
10. Log out.

Nothing about the products is hard-coded. The cheapest, most expensive and last-by-name products are worked out from the page while the test runs, so it still works if prices or the catalogue change.

### Credentials

The task says the username and password can change, so the test never hard-codes them. It looks for them in this order:

1. The `SAUCE_USERNAME` and `SAUCE_PASSWORD` environment variables, if both are set (a `.env` file or CI secrets).
2. Otherwise the list of accepted usernames and the password that SauceDemo shows on its own login page. The user is picked with a pattern (`STANDARD_USER_PATTERN`, default `standard`), so a renamed user like `standard_user_v2` or a new password still works.

If no user matches, the test fails straight away and says which users it did find.

## Project layout

```
ManualTestCases.feature     part 1
BugReport.md                part 2 (screenshots are in screenshots/)
playwright.config.js        base URL, data-test as the test id, browsers, reporters
.env.example                optional settings
test-data/customer.json     customer details for checkout
src/
  fixtures/                 gives each test its page objects and test data
  pages/                    one page object per screen
  components/               header and the item list, shared between pages
  utils/                    credentials, price maths, product helpers
tests/e2e/                  the purchase flow test
.github/workflows/          runs the tests on GitHub Actions
```

## A few decisions

- **Page objects and fixtures.** The test only describes the scenario. Selectors live in the page objects.
- **Locators.** SauceDemo puts `data-test` on its elements, so I use `getByTestId` for most things and role-based locators for buttons like "Add to cart" and "Remove". No CSS classes or XPath.
- **No sleeps.** Only Playwright's auto-waiting and `expect` assertions. Where a helper reads a list, it waits for the list to appear first.
- **Prices in cents.** SauceDemo adds prices as floats and can show `$57.980000000000004`, so I compare totals in whole cents.
- **Checks after each action.** The cart badge and contents are checked as the test goes, so a failure points at the step that broke.
- **Failures.** Traces, screenshots and video are kept when a test fails. CI retries once.

## What I'd do next

- Automate the negative and edge scenarios from the feature file. The empty-cart one would be marked as a known failure until SD-001 is fixed.
- Log in once with `storageState` for the tests that don't need the login screen.
- Try the same flow with `problem_user` and `error_user`.
