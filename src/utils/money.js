// Prices are compared in whole cents so float noise (0.1 + 0.2 !== 0.3) can't break an assertion.

// "$29.99" -> 29.99, "Item total: $57.98" -> 57.98
function parsePrice(text) {
  const match = String(text).match(/-?\d+(?:\.\d+)?/);
  if (!match) throw new Error(`Cannot read a price from "${text}"`);
  return Number(match[0]);
}

const toCents = (amount) => Math.round(amount * 100);

function sumPrices(amounts) {
  return amounts.reduce((cents, amount) => cents + toCents(amount), 0) / 100;
}

module.exports = { parsePrice, toCents, sumPrices };
