# Testing notes

Six requests were typed into the deployed page and analysed. The table records what the page reported. The two ends of the range are the point: a fully specified request is confirmed almost everywhere, a three-word request is open almost everywhere, and neither is padded with invented detail.

| Request (summarised) | Confirmed | Unclear | Open | Quotes verified |
| --- | --- | --- | --- | --- |
| 5-page dental clinic site, budget, content date, delivery date, two revisions, React, hosting, payment split, sign-off | 10 | 0 | 2 | 10 of 10 |
| "Need something for our business online soon." | 0 | 1 | 10 | 1 of 1 |
| Gym class booking app: login, class list, payments, deadline end of next month | 2 | 2 | 9 | 4 of 4 |
| Logo: clean, modern, minimal, by Friday, ASAP, references to come | 0 | 6 | 8 | 6 of 6 |
| Furniture shop online store, modern, fast, payment gateway, photos, launch before Diwali | 3 | 1 | 8 | 4 of 4 |
| 12-page WordPress redesign, copy from client, 1.5 lakh, 15 March 2027, one revision, written approval | 7 | 0 | 4 | 7 of 7 |

32 of 32 quotes verified across the six runs.

## Defects found and fixed

- Vague terms in a sentence with no deliverable were highlighted but never labelled, so "look modern and load fast" produced no card. It now becomes an Unclear point.
- The same decision could appear twice with different statuses, for example Definition of done as both Unclear and Missing. Each decision now has one status.
- Several vague terms in one sentence produced one repeated question each. They are now merged into one question naming all the terms.
- The copy button's label was clipped after it changed state. Labels were shortened.
- The Budget check accepted any sentence containing the word "pay", so "with a payment gateway" was recorded as a settled budget. Budget now needs an amount or an explicit budget word.
- The Deadline check took the first sentence containing "by", which was the date the client hands over photos, and cited it as the delivery date. It now prefers an explicit launch, delivery or due date.

## Also checked

- Layout at 320px, 390px and 1280px.
- A final pass on the live URL clicked every control end to end: the three example buttons, a pasted request, the vague-term marking, the three counts, the ask list, all ten decisions with quotes and statuses, the copy buttons with the clipboard read back, editing all eight brief fields, the reset to draft, and the deliverables checklist.
