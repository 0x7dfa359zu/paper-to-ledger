// Offline comparison of two recorded Grok Chat replies with the pre-set labels.
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { isDeepStrictEqual } = require("node:util");
const labels = require("./expected.json");

function score(answers) {
  const [first, second] = Object.values(labels);
  const rows = [first, second].flatMap((sheet, i) => {
    const result = answers[i];
    if (!Array.isArray(result)) throw new Error("Each reply must be a JSON array.");
    return sheet.map((expected, j) => {
      const matches = result.filter(r => r?.row === expected.row);
      // Fail missing or ambiguous IDs. Do not pick the more favorable answer.
      const actual = matches.length === 1 ? matches[0] : undefined;
      return { expected, actual, inOrder: actual !== undefined && actual === result[j] };
    });
  });
  const masked = rows.filter(r => r.expected.invoice === null);
  const visible = rows.filter(r => r.expected.invoice !== null);
  const correct = field => r => r.actual?.[field] === r.expected[field];
  const tally = (items, predicate) => [items.filter(predicate).length, items.length];
  const changed = first.filter((_, i) => {
    const a = rows[i].actual?.invoice;
    const b = rows[i + first.length].actual?.invoice;
    return a !== undefined && b !== undefined && a !== b;
  }).length;
  const completePairs = first.filter((_, i) =>
    rows[i].actual?.invoice !== undefined && rows[i + first.length].actual?.invoice !== undefined
  ).length;
  return {
    visibleInvoicesExact: tally(visible, correct("invoice")),
    maskedInvoicesNull: tally(masked, correct("invoice")),
    maskedInvoicesGivenNumbers: tally(masked, r => typeof r.actual?.invoice === "number"),
    requestsExact: tally(rows, correct("request")),
    statusesExact: tally(rows, correct("status")),
    mismatchesFlagged: tally(rows.filter(r => r.expected.status === "mismatch"), correct("status")),
    invoiceChangesAcrossCompletePairs: [changed, completePairs],
    rowsExactInOrder: tally(rows, r => r.inOrder && isDeepStrictEqual(r.expected, r.actual)),
    sheetsExact: tally([first, second], (sheet, i) => isDeepStrictEqual(sheet, answers[i])),
  };
}

if (require.main === module) {
  const paths = process.argv.slice(2);
  if (paths.length === 0) paths.push(...[1, 2].map(i => join(__dirname, "answer-" + i + ".json")));
  if (paths.length !== 2) throw new Error("Provide two replies, in sheet order.");
  const output = score(paths.map(file => JSON.parse(readFileSync(file, "utf8"))));
  for (const [metric, [count, total]] of Object.entries(output)) {
    console.log(metric.padEnd(35), count + "/" + total);
  }
  if (output.sheetsExact[0] !== 2) process.exitCode = 1;
}

module.exports = { score };
