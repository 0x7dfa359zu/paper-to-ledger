# Paper to Ledger

**How I used AI to cut retyping while keeping handwritten payment requests and human approval.**

[Try four review cases](https://0x7dfa359zu.github.io/paper-to-ledger/) · [Inspect the checks](docs/checks.js) · [Run the tests](#run-the-walkthrough-locally)

Two invoices arrive from the same vendor. Both are for ¥48,000. One says **INV-041**, the other **INV-042**. If a system treats the second as a repeat scan, a legitimate payment request can disappear.

That fictional example captures one of my acceptance criteria. **Matching amounts alone must never cause two records to merge.**

[![Two fictional invoices for ¥48,000 with different invoice numbers. The walkthrough asks a reviewer to compare the originals.](docs/review.png)](https://0x7dfa359zu.github.io/paper-to-ledger/)

## Why we kept the paper

I run a business in Japan. Our accounting team reviewed requests, chased down discrepancies and typed the same information into another system. Some colleagues preferred to fill in a paper form by hand. Others sent photos. Requiring everyone to switch to a new digital form would have moved some of the work back to the people making the requests.

I kept both ways of submitting a request. I defined the workflow, decided which actions needed human approval and handled acceptance testing. AI assistants wrote the code.

## What the internal workflow does

| Stage | What happens |
| --- | --- |
| Intake | A scan or phone photo arrives in a Google Drive inbox. |
| Extraction | A language model reads the document. Google Apps Script routes the request and records the data in a Google Sheets ledger. |
| Review | The workflow flags possible duplicates and differences between invoice and request amounts. A person decides what to do with each exception. |
| Approval | We keep daily paper sign-off. Changes to bank details require two approvers. |
| Accounting | The system prepares journal entries for import into our accounting software. |

## What changed

We reassigned **three staff members** to other work. At eight hours per day and twenty workdays per month, those roles represent about **480 staff-hours of monthly capacity**. That figure comes from staffing arithmetic. Actual time saved on payment processing may differ.

These are my observations as the operator. I have left out identifying details, internal documents and production code.

## Try the review decisions

The [browser walkthrough](https://0x7dfa359zu.github.io/paper-to-ledger/) starts **after** document extraction. It uses fictional records and simplified JavaScript rules. It makes no model requests and cannot approve or send payments.

| Example | What the reviewer sees | Expected behavior |
| --- | --- | --- |
| Same amount | One vendor, two invoice numbers, identical totals | Preserve both records for comparison. |
| Repeat scan | Vendor, invoice number and total all match | Flag a possible repeat. Ask a person to confirm. |
| Amount mismatch | Invoice says ¥45,000 and request says ¥54,000 | Show both amounts and ask for clarification. |
| Unclear handwriting | The request says ¥38,500 and the invoice total is unreadable | Leave the unknown total blank. Copying the request amount would defeat the check. |

The [tests](tests/checks.test.js) also cover combinations such as a repeated invoice number **and** an amount mismatch. One warning should never hide the other. An empty warning list does not authorize a payment.

## What I would evaluate with Grok

My first question is whether a model can resist a plausible wrong answer. If the invoice total is obscured but the payment request is legible, will it copy the request amount into the missing field?

I would test Grok on pairs of fictional Japanese forms. For each pair, I would keep the invoice unchanged and vary only the amount on the accompanying request. A reviewer would label the invoice total as readable or unreadable before the test.

- **Readable totals:** measure exact matches against the labels, in yen.
- **Unreadable totals:** count cases where the model supplied an amount anyway.
- **Conflicting documents:** check whether the output preserved both source values and surfaced the mismatch.

This is a proposed evaluation. The internal workflow uses AI, and the Grok document-reading experiment has yet to run. The public examples demonstrate review logic only.

## Run the walkthrough locally

Open `docs/index.html` in a browser, or run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` and visit [localhost](http://127.0.0.1:8000/). Run the checks with Node.js 22 or newer.

```sh
node --test tests/checks.test.js
```

## Related work

[Post2Test](https://github.com/0x7dfa359zu/post2test) applies the same distinction between evidence and inference to software reports. It uses Grok to draft GitHub issues and acceptance tests while keeping the original report in view.
