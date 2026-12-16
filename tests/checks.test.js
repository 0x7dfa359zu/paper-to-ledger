const { test } = require("node:test");
const assert = require("node:assert/strict");
const { comparison, examples, inspect } = require("../docs/checks.js");

for (const [index, expected] of ["sameTotal", "possibleRepeat", "mismatch", "unreadable"].entries()) {
  test(examples[index].label, () => {
    const incoming = Object.freeze({ ...examples[index] });
    assert.deepEqual(inspect(comparison, incoming), [expected]);
  });
}
test("Vendor IDs scope invoice numbers", () => {
  const other = { ...examples[1], vendor: "V-99" };
  assert.deepEqual(inspect(comparison, other), ["sameTotal"]);
});
test("A repeated number cannot hide an amount discrepancy", () => {
  assert.deepEqual(inspect(comparison, { ...examples[1], request: 49000 }),
    ["mismatch", "possibleRepeat"]);
});
test("Missing identifiers never establish a repeated invoice", () => {
  const incomplete = { ...examples[0], invoice: "" };
  assert.deepEqual(inspect(incomplete, incomplete), ["missingId", "sameTotal"]);
});
test("Unknown, fractional or invalid values require review", () => {
  for (const total of [null, undefined, 0, -1, NaN, Infinity, 1.5, "48000"]) {
    assert.deepEqual(inspect(comparison, { ...examples[0], total }), ["unreadable"]);
  }
});
test("No flags means only that these checks found nothing", () => {
  assert.deepEqual(inspect(comparison, { ...examples[2], request: 45000 }), []);
});
