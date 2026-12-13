# ThikThak ঠিকঠাক — check the reply before you send it

![ThikThak banner](docs/banner.svg)

A reply fact-checker for small Facebook Pages. Paste a draft reply and keep
one small **fact sheet** as the source of truth (games, address, offer,
dates, hours, phone). ThikThak flags contradictions **before** you send:
wrong games lists, wrong address, wrong price, wrong registration deadline,
stale dates, and near-duplicate replies.

It is deterministic, runs entirely in your browser or locally, needs **no
API key**, sends nothing anywhere, and never sends a reply for you. A human
always decides. Demo data is synthetic — no customer data anywhere.

![How ThikThak works](docs/how-it-works.svg)

## Why

Small Pages answer fast, often from memory or a copied old reply. One wrong
games list, one wrong house number, or a deadline copied a day late quietly
costs real customers — and the mistake is only noticed after it is sent,
when it cannot be edited. ThikThak is the check-before-sending step: every
flag shows **what was found, what the fact sheet says, why it matters, and
how to fix it**.

**Live demo:** http://gh.jehadurre.me/thikthak/  ·  **Repo:** https://github.com/JehadurRE/thikthak

## Quick start

```bash
npm start          # http://localhost:4173  (Node 18+, zero dependencies)
npm test           # 20 tests, node:test
npm run demo       # the worked example below, in your terminal
npm run build:static   # dist/ for GitHub Pages / any static host
```

Or use the checker as a library:

```js
const { checkReply, DEFAULT_FACTS } = require('./lib/checker');
const result = checkReply({ draft: 'Offer only 300 taka!', facts: DEFAULT_FACTS });
console.log(result.summary.verdict); // DO NOT SEND — fix the errors first
```

There is also `POST /api/check` on the local server with
`{ draft, facts, previousReplies, today }`.

## Worked example (real output of `npm run demo`)

Draft reply (synthetic, deliberately wrong in the ways real replies go wrong):

> Assalamu alaikum! We have Ball Pool, Trampoline and Swing — all 11 games!
> December offer only 300 taka for 1 hour, guardian fee 100 taka. Visit us at
> Road #09, House #12, 3rd Floor. Drawing competition registration deadline
> is 16 December. Call 01812345678.

Real output (13 errors, 1 note — abridged to one finding per category):

```text
VERDICT: DO NOT SEND — fix the errors first (13 errors, 0 warnings, 1 notes)

[ERROR] wrong-game: found "Ball Pool", expected "one of: Ball House, Sliding, Basketball, Horse Ride, Sand Pool, Wall Climbing, Rope Course, Bridging, Jumping, Dart Board"
  "Ball Pool" is not in the fact sheet's games list, so promising it will mislead the customer.
[ERROR] wrong-game-count: found "11 games", expected "10 games"
[ERROR] wrong-address: found "House #12", expected "House #5/3"
[ERROR] wrong-address: found "Road #09", expected "Road #07"
[ERROR] wrong-address: found "3rd Floor", expected "2nd Floor"
[ERROR] wrong-price: found "300 taka", expected "200 taka"
[ERROR] wrong-duration: found "1 hour", expected "2 hours"
[ERROR] guardian-fee: found "guardian fee 100 taka", expected "1 guardian free"
[ERROR] wrong-deadline: found "16 December", expected "2026-12-15"
  Registration deadline in the draft is 2026-12-16, but the fact sheet says 2026-12-15.
[ERROR] wrong-phone: found "01812345678", expected "01700000000"
[INFO]  missing-condition: the draft mentions the offer but not its condition
```

And a correct reply passes cleanly — the test suite asserts 0 errors for a
reply with the right price, duration, address, hours, phone, and offer
condition, and also asserts that correctly saying *"Bouncy Castle is not
available here"* is **not** flagged.

## What it checks

| Category | Example mistake caught |
|---|---|
| Wrong game | Promising a game/ride that is not in the fact sheet |
| Wrong game count | "all 11 games" when the sheet lists 10 |
| Wrong address | House / road / floor that differ from the sheet |
| Wrong price | Offer or event-fee amount in taka that differs (Bengali digits understood: ৩০০ = 300) |
| Wrong duration | "1 hour" when the offer is 2 hours |
| Guardian fee | Charging a guardian when the sheet says one is free |
| Wrong deadline | Registration deadline a day late (16 vs 15 December) |
| Stale date / offer window | Copying last month's expired offer |
| Missing condition | Mentioning the offer without "follow + show at counter" |
| Wrong phone / hours | One wrong digit; a time that is not opening hours |
| Near-duplicate | Sending almost the same reply again (token similarity ≥ 0.75) |

## Honest limits

Deterministic rules catch contradictions against the fact sheet; they cannot
catch a wrong fact sheet, a paraphrase they do not recognise, or a reply that
is factually right but rude. **No flag does not prove a reply is correct** —
it means no contradiction was found. See the Review stage in
[`evidence/CODEX-EVIDENCE-PACK.md`](evidence/CODEX-EVIDENCE-PACK.md) for the
false-positive/false-negative analysis.

## Project structure

```text
lib/checker.js        the whole deterministic checker (Node + browser)
public/index.html     single-page UI, no build step, no external calls
server.js             zero-dependency local server + POST /api/check
test/checker.test.js  20 tests (node:test)
scripts/demo.js       worked example   ·   scripts/build-static.js  dist/
evidence/             Codex Evidence Pack + genuine Codex run logs
AGENTS.md             contributor/agent rules
```

## Build with Codex challenge

Built as a new solo project for the GeeksforGeeks × OpenAI Build with Codex
1-month challenge (workshop 11 Dec 2026), through the eight stages:
Understand, Plan, Build, Test, Review, Document, Ship, Automate. The
[Codex Evidence Pack](evidence/CODEX-EVIDENCE-PACK.md) documents each stage
honestly, including exactly where Codex was used and where it could not be
(its shell tool is broken on the build machine — see the pack), plus
ready-to-paste prompts for genuine Codex desktop runs.

## Licence

MIT — see [LICENSE](LICENSE). Author: Md. Jehadur Rahman Emran.
