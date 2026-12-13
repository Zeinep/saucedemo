function assertNotEmpty(products) {
  if (!products.length) throw new Error('The product list is empty.');
}

function cheapest(products) {
  assertNotEmpty(products);
  return products.reduce((best, p) => (p.price < best.price ? p : best));
}

function mostExpensive(products) {
  assertNotEmpty(products);
  return products.reduce((best, p) => (p.price > best.price ? p : best));
}

// Same ordering a user expects from "Name (A to Z)"
function sortNamesAscending(names) {
  return [...names].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
}

// Sorted names only, so cart contents can be compared regardless of order
function namesOf(items) {
  return items.map((i) => i.name).sort();
}

module.exports = { cheapest, mostExpensive, sortNamesAscending, namesOf };
