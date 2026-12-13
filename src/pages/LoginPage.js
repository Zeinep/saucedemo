const { expect } = require('@playwright/test');
const {
  parsePublishedCredentials,
  credentialsFromEnv,
  userPatternFromEnv,
} = require('../utils/credentials');

class LoginPage {
  constructor(page) {
    this.page = page;
    this.usernameInput = page.getByTestId('username');
    this.passwordInput = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-button');
    this.errorMessage = page.getByTestId('error');
    this.publishedUsernames = page.getByTestId('login-credentials');
    this.publishedPassword = page.getByTestId('login-password');
  }

  async open() {
    await this.page.goto('/');
    await expect(this.loginButton).toBeVisible();
  }

  // Env variables first, otherwise read what the login page shows.
  async resolveStandardUser() {
    const fromEnv = credentialsFromEnv();
    if (fromEnv) return fromEnv;

    await expect(this.publishedUsernames).toBeVisible();
    return parsePublishedCredentials(
      await this.publishedUsernames.innerText(),
      await this.publishedPassword.innerText(),
      userPatternFromEnv(),
    );
  }

  async login({ username, password }) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async expectLoggedOut() {
    await expect(this.page).toHaveURL(/\/$/);
    await expect(this.loginButton).toBeVisible();
  }
}

module.exports = { LoginPage };
