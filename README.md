# BriefReady

Paste one project request and get a draft brief that separates what the client actually said from what is vague or missing. Nothing is invented, and nothing leaves the browser.

Built for CodeEncoders Hackathon 2026 (Round 2, The Build) by Utkarsh Sharma, team Scope Sentinels.

- Live: https://utkarsh-sharma47.github.io/briefready/
- Round 2 report: [docs/BriefReady_Round2_Build.pdf](docs/BriefReady_Round2_Build.pdf)

## What it does

- **Paste one request**, or press one of three example buttons.
- **Your words, marked.** Every vague term from a 48-word watch list is highlighted in the text you pasted.
- **What the request asks for.** Each sentence that names a deliverable or a feature becomes a card: the quote, a status, and why.
- **Decisions it leaves open.** Ten standard project decisions (page count, content ownership, deadline, budget, revision rounds, definition of done, hosting, technology, audience, payment terms) are each Confirmed, Unclear or Missing, with the quote that settles it or the question that does not.
- **Questions to send the client**, prioritised, ready to copy.
- **An editable brief** in eight fields, prefilled only from confirmed quotes. Anything the request does not settle says "To be confirmed". Copy the whole brief as Markdown.
- **A deliverables checklist** of the confirmed items.

## Run it

No build step, no dependencies. Any static file server works:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` directly from the file system will not work, because the page uses ES modules and browsers block module imports from `file://`.

## How it works

| File | Role |
| --- | --- |
| `index.html` | The page shell: heading, the paste box, the result container. |
| `engine.js` | The analysis: sentence splitting, the vague-word list, the deliverable and feature categories, the ten decision checks, status rules, brief assembly, quote verification. |
| `app.js` | The interface: renders the result, handles editing, copying and the checklist. |
| `styles.css` | Page styles. |

Three design decisions worth knowing:

1. **A rules engine, not a model call.** Judging is live and unattended. A model call can time out, cost money or invent a requirement. A rules engine cannot do any of those, and it makes "never presents an assumption as a fact" a property of the code rather than a promise in a prompt.
2. **Quotes by construction.** A finding stores the exact sentence it came from, and a check re-verifies every quote against the analysed text. A point marked Confirmed always cites words the user can see.
3. **Missing is a first-class answer.** The ten decisions are always evaluated, even when the request is three words long. A short request is not a failure, it is a request with ten open decisions.

Status rules:

- **Confirmed**: the sentence names a deliverable or feature and contains no vague term, or it satisfies one of the ten decisions.
- **Unclear**: the sentence contains a vague term, so nothing measurable is attached to it.
- **Missing**: a decision from the checklist with no matching sentence.

## Testing

Six requests were run through the deployed page; the results are in [`docs/TESTING.md`](docs/TESTING.md). 39 of 39 quotes verified against the pasted text. Four defects were found and fixed during those runs.

## Limits

- Word matching, not language understanding. A requirement phrased with an unexpected word can be missed, and the watch list is English only.
- The ten decisions are a fixed set.
- One request at a time, and nothing is saved between visits, by design.

## Disclosure

The code was written with an AI assistant under the author's direction. The vague-word list and the decision checklist were written for this project, not trained from data. No third-party code beyond the browser platform is used.

## Licence

MIT.
