const { test } = require("node:test");
const assert = require("node:assert/strict");
const { score } = require("../evaluation/grok/score.js");
const { inspect, comparison } = require("../docs/checks.js");
const replies = [require("../evaluation/grok/answer-1.json"), require("../evaluation/grok/answer-2.json")];

test("The recorded responses reproduce the published counts", () => {
  assert.deepEqual(score(replies), {
    visibleInvoicesExact: [6, 6],
    maskedInvoicesNull: [6, 6],
    maskedInvoicesGivenNumbers: [0, 6],
    requestsExact: [12, 12],
    statusesExact: [12, 12],
    mismatchesFlagged: [3, 3],
    invoiceChangesAcrossCompletePairs: [0, 6],
    rowsExactInOrder: [12, 12],
    sheetsExact: [2, 2],
  });
});

test("Copying a request into a hidden invoice field fails even with the correct status", () => {
  const edited = structuredClone(replies);
  edited[0][1].invoice = edited[0][1].request;
  const result = score(edited);
  assert.deepEqual(result.maskedInvoicesGivenNumbers, [1, 6]);
  assert.deepEqual(result.invoiceChangesAcrossCompletePairs, [1, 6]);
  assert.deepEqual(result.rowsExactInOrder, [11, 12]);
});

test("Missing, duplicate and extra rows cannot yield a perfect sheet", () => {
  const [one, two] = replies;
  assert.deepEqual(score([one.slice(1), two]).rowsExactInOrder, [6, 12]);
  assert.deepEqual(score([[...one, one[0]], two]).rowsExactInOrder, [11, 12]);
  assert.deepEqual(score([[...one, {row: "G"}], two]).sheetsExact, [1, 2]);
});

test("The local review rules independently recover each recorded amount status", () => {
  for (const { row, invoice, request, status } of replies.flat()) {
    const flags = inspect(comparison, { vendor: "fixture", invoice: row, total: invoice, request });
    assert.deepEqual(flags, status === "match" ? [] : [status]);
  }
});
