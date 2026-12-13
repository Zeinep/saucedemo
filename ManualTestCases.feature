# Manual test cases for the SauceDemo purchase flow (https://www.saucedemo.com/)
# For manual execution only, they are not run by a BDD tool.
#
# Test data
#   Usernames and the shared password are shown on the login page.
#   Customer for checkout: First name "Jane", Last name "Tester", Postal code "10001".
#
# What is covered
#   @positive  Buy two products from login to logout
#   @negative  Login is refused (locked-out user, wrong or missing credentials)
#   @negative  Checkout form rejects a missing required field
#   @edge      Checking out with an empty cart (fails today, see BugReport.md)

Feature: Purchase flow on SauceDemo
  As a shopper
  I want to buy products from the store
  So that I get what I selected and pay the right amount

  Background:
    Given I open "https://www.saucedemo.com/"

  @positive
  Scenario: Standard user buys two products
    Given I log in as "standard_user" with the password shown on the login page
    When I add "Sauce Labs Backpack" ($29.99) and "Sauce Labs Bike Light" ($9.99) to the cart
    Then the cart badge shows "2"
    When I open the cart
    Then I see both products with quantity "1"
    When I click "Checkout"
    And I enter First Name "Jane", Last Name "Tester" and Zip/Postal Code "10001"
    And I click "Continue"
    Then the overview lists both products
    And "Item total" is "$39.98"
    And "Tax" is "$3.20"
    And "Total" is "$43.18"
    When I click "Finish"
    Then I see "Thank you for your order!"
    And the cart badge is gone
    When I open the menu and click "Logout"
    Then I am back on the login page

  @negative
  Scenario Outline: Login is refused with an error message
    When I enter Username "<username>" and Password "<password>"
    And I click "Login"
    Then I stay on the login page
    And I see the error "<error>"

    Examples:
      | case               | username        | password     | error                                                                     |
      | locked-out account | locked_out_user | secret_sauce | Epic sadface: Sorry, this user has been locked out.                       |
      | wrong password     | standard_user   | wrong_sauce  | Epic sadface: Username and password do not match any user in this service |
      | empty username     |                 | secret_sauce | Epic sadface: Username is required                                        |

  @negative
  Scenario Outline: Checkout does not continue when a required field is empty
    Given I log in as "standard_user" with the password shown on the login page
    And I have "Sauce Labs Onesie" in the cart
    And I am on the "Checkout: Your Information" page
    When I enter First Name "<first>", Last Name "<last>" and Zip/Postal Code "<zip>"
    And I click "Continue"
    Then I stay on the "Checkout: Your Information" page
    And I see the error "<error>"

    Examples:
      | missing field | first | last   | zip   | error                          |
      | first name    |       | Tester | 10001 | Error: First Name is required  |
      | last name     | Jane  |        | 10001 | Error: Last Name is required   |
      | postal code   | Jane  | Tester |       | Error: Postal Code is required |

  # Fails on the live site at the moment: an empty cart can be checked out (BugReport.md).
  @edge
  Scenario: An order cannot be placed with an empty cart
    Given I log in as "standard_user" with the password shown on the login page
    And I add "Sauce Labs Onesie" to the cart
    And I remove "Sauce Labs Onesie" from the cart
    When I open the cart
    Then the cart is empty
    And the "Checkout" button is disabled, or I see a message that the cart is empty
    When I open "https://www.saucedemo.com/checkout-step-two.html" directly
    Then there is no "Finish" button and no order can be completed
