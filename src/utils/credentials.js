// Works out the standard user's login. Nothing is hard-coded because the task says it can change.
//   1. SAUCE_USERNAME + SAUCE_PASSWORD from the environment, if both are set
//   2. Otherwise the list SauceDemo shows on its login page
// The user is picked by a pattern (default /standard/), so a rename like "standard_user_v2" still works.

const DEFAULT_USER_PATTERN = /standard/i;

// Splits a credentials block into its lines and drops the heading (the line ending in a colon)
function valuesFromBlock(blockText) {
  return String(blockText || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.endsWith(':'));
}

function parsePublishedCredentials(usernamesText, passwordText, userPattern = DEFAULT_USER_PATTERN) {
  const usernames = valuesFromBlock(usernamesText);
  const username = usernames.find((name) => userPattern.test(name));
  if (!username) {
    throw new Error(
      `No username matching ${userPattern} on the login page. Found: [${usernames.join(', ')}]`,
    );
  }

  const [password] = valuesFromBlock(passwordText);
  if (!password) {
    throw new Error('No password found in the login page credentials panel.');
  }
  return { username, password };
}

function credentialsFromEnv(env = process.env) {
  const { SAUCE_USERNAME, SAUCE_PASSWORD } = env;
  return SAUCE_USERNAME && SAUCE_PASSWORD
    ? { username: SAUCE_USERNAME, password: SAUCE_PASSWORD }
    : null;
}

function userPatternFromEnv(env = process.env) {
  return env.STANDARD_USER_PATTERN ? new RegExp(env.STANDARD_USER_PATTERN, 'i') : DEFAULT_USER_PATTERN;
}

module.exports = {
  parsePublishedCredentials,
  credentialsFromEnv,
  userPatternFromEnv,
  DEFAULT_USER_PATTERN,
};
