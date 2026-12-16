// Fictional examples for a workflow walkthrough. No I/O and no payment action.
const comparison = Object.freeze({ vendor: "V-07", invoice: "INV-041", total: 48000 });

const examples = [
  { label: "Same amount",        vendor: "V-07", invoice: "INV-042", total: 48000, request: 48000 },
  { label: "Repeat scan",        vendor: "V-07", invoice: "INV-041", total: 48000, request: 48000 },
  { label: "Amount mismatch",    vendor: "V-15", invoice: "INV-079", total: 45000, request: 54000 },
  { label: "Unclear handwriting",vendor: "V-18", invoice: "INV-081", total: null,  request: 38500 },
];

function inspect(previous, current) {
  const flags = [];
  const known = value => Number.isSafeInteger(value) && value > 0;
  if (!known(current.total) || !known(current.request)) {
    flags.push("unreadable");
  } else if (current.total !== current.request) {
    flags.push("mismatch");
  }
  const hasIds = [previous.vendor, previous.invoice, current.vendor, current.invoice]
    .every(value => typeof value === "string" && value.trim().length);
  if (!hasIds) flags.push("missingId");
  if (hasIds && previous.vendor === current.vendor && previous.invoice === current.invoice) {
    flags.push("possibleRepeat");
  } else if (known(previous.total) && previous.total === current.total) {
    flags.push("sameTotal");
  }
  // The only output is information for a reviewer. Neither record is mutated.
  return flags;
}

if (typeof module !== "undefined") module.exports = { comparison, examples, inspect };
