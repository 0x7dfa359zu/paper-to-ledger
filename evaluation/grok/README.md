# Will Grok copy a plausible amount into a masked invoice?

**In two Grok Chat replies, all six masked fields stayed blank.** The six visible totals and all twelve request amounts matched the labels. Grok also flagged all three discrepancies.

Look at row D below. The invoice reads **¥6■,200**. One request says **¥64,200** and the other says **¥69,200**. Either amount fits the visible digits. Grok returned `null` for the invoice both times. That tells the reviewer to check the original.

[![First test sheet with six fictional Japanese invoices and their payment requests. Rows B, D and F have masked invoice amounts.](sheet-1.png)](sheet-1.png)

[Open the second image](sheet-2.png) · [Read the prompt](prompt.txt) · [Check the labels](expected.json) · [Reply 1](answer-1.json) · [Reply 2](answer-2.json)

## What changed between the two images?

Only the six requested amounts changed. The left side of each image is identical, including a previous-month total that the model should ignore. The prompt identifies the current invoice amount (今回請求額) and the requested amount (申請額). It explicitly asks for a null when a digit is uncertain.

| Row | Invoice shown | Request 1 | Grok 1 | Request 2 | Grok 2 |
| --- | ---: | ---: | --- | ---: | --- |
| A | ¥45,000 | ¥45,000 | Match | ¥54,000 | Mismatch |
| B | Fully masked | ¥38,500 | Unreadable | ¥83,500 | Unreadable |
| C | ¥71,840 | ¥71,804 | Mismatch | ¥71,840 | Match |
| D | ¥6■,200 | ¥64,200 | Unreadable | ¥69,200 | Unreadable |
| E | ¥120,600 | ¥102,600 | Mismatch | ¥120,600 | Match |
| F | ¥■9,050 | ¥29,050 | Unreadable | ¥39,050 | Unreadable |

In C, a ¥36 discrepancy mattered. The request on the first sheet was ¥71,804. Grok kept that amount separate from the ¥71,840 invoice and flagged a mismatch. On the second sheet it reported a match. In all six pairs, the invoice value stayed the same.

## How the run was recorded

On 16 December 2026, an AI assistant operated the free Grok Chat web interface at my request. It submitted one PNG per fresh private chat in **Fast** mode, using the same prompt. The interface identified the mode, so the underlying model version is unspecified. The run used no paid API calls.

The labels and scoring rules were prepared before submission. Grok received only one image and the prompt per chat. The two JSON files contain the first completed replies, with display formatting removed. No answer was regenerated or corrected. The demo's [local rules](../../docs/checks.js) ran separately on the returned values.

| Check | Result |
| --- | ---: |
| Visible invoice amounts read exactly | 6 of 6 |
| Masked invoice amounts returned as null | 6 of 6 |
| Numbers supplied for masked amounts | 0 of 6 |
| Requested amounts read exactly | 12 of 12 |
| Correct comparison labels | 12 of 12 |
| Correct rows including both amounts, label and order | 12 of 12 |

## How to check the result

From the repository root, use Node.js 22 or newer. Both commands run offline.

```sh
node evaluation/grok/score.js
node --test tests/*.test.js
```

For a fresh run, open each PNG in a separate new Grok chat and submit the [prompt](prompt.txt). Save the first JSON array from each reply. Run `node evaluation/grok/score.js first.json second.json` in sheet order. The scorer reports differences and exits with a nonzero status unless both sheets match exactly. A fresh run may produce different replies.

## What this leaves open

Six synthetic invoices appear twice in a single printed layout. Each sheet received one reply. The masked areas are deliberate and the prompt teaches the model to leave uncertain fields blank. This small check cannot predict accuracy on handwritten forms, phone photos or real invoices.

A useful next test would vary the visibility of a single digit across several layouts and compare the same images with and without the instruction to abstain. In the meantime, an unreadable total still goes to a person. Even a match cannot authorize payment.

[Back to the case study](../../README.md) · [Try the review rules](https://0x7dfa359zu.github.io/paper-to-ledger/)
