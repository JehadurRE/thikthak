# Codex Evidence Pack — ThikThak

**Project:** ThikThak, reply fact-checker for small Facebook Pages
**Author:** Md. Jehadur Rahman Emran (emran.jehadur@gmail.com)
**Challenge:** GeeksforGeeks × OpenAI Build with Codex, 1-month build
challenge; workshop attended 11 Dec 2026; submission due within one month.
**Honesty statement (read first):** This pack records which tool actually
did each stage. BanglaFix was deliberately NOT used (already built earlier
and entered in another hackathon). ThikThak is a genuinely new solo project
started 13 Dec 2026. Where Codex was used, the genuine run log is in
`evidence/codex-runs/`. Where Codex could not be used, that is stated, with
ready-to-paste prompts in `evidence/CODEX-PROMPTS-FOR-DESKTOP.md` so the
author can produce genuine Codex evidence on his own PC before submitting.
No Codex session, model, or screenshot in this pack is invented.

## Codex availability on the build machine (verified, 13 Dec 2026)

- `codex-cli 0.164.0-alpha.9`, logged in using ChatGPT as
  emran.jehadur@gmail.com.
- **Codex's shell/code tool does not work on this machine.** Re-verified
  13 Dec 2026: `codex exec` asking it to run `node --version` failed with
  `failed to spawn code-mode host /opt/hatch-image/bin/codex-code-mode-host:
  No such file or directory (os error 2)` (session
  `01a2708f-8c1a-7b01-8f72-3efcf5edab48`). Same root cause as the 11 Dec
  activation failure. So Codex could not read/write files or run tests here.
- **Codex text reasoning does work** via `codex exec -s read-only`
  (model reported by the CLI: `gpt-6-luna`, reasoning effort: none).
  It was used genuinely for Understand/Plan and Review below.
- Model/reasoning discipline: a small/fast model with no extended reasoning
  was used for two bounded text tasks (planning summary, risk review) where
  the output is checked by a human and by tests; no model was used to
  generate customer-facing text, and the shipped checker uses **no AI at
  runtime at all** — deterministic rules only, so behaviour is reproducible
  and testable. That is the deliberate discipline choice: AI where judgement
  helps (planning, review), deterministic code where correctness matters.

## The eight stages

### 1. Understand — Codex (genuine) + author
Prompt and full output: `evidence/codex-runs/01-understand-plan.txt`
(session `01a2708f-d286-7fc2-b913-e2be6163d7f6`, model `gpt-6-luna`).
Codex framed the problem as catching plausible-but-wrong replies before
sending, and named the failure modes that shaped the design: stale offers,
number/date format variants, false alarms, and false confidence. The
author's real incidents behind the project (wrong games list, wrong
address, wrong deadline sent to customers) are the problem source; all demo
data in the repo is synthetic.

### 2. Plan — Codex (genuine) + author
Same run as above. Codex proposed: explicit fact schema, deterministic
normalisation/comparison rules, findings showing rule + matched text +
source fact, synthetic examples, unit tests per rule including boundaries,
CI, and explicitly NOT building reply generation, Facebook integration,
customer-data storage, external APIs, accounts, or ML classification. The
shipped project follows that plan, including every "do not build" item.

### 3. Build — Muse + direct shell/Node (Codex shell unavailable)
Stated plainly: the code (`lib/checker.js`, `public/index.html`,
`server.js`, scripts) was written with Muse and direct shell/Node on
13 Dec 2026, because Codex's shell tool cannot start on this machine
(above). Zero dependencies, Node ≥ 18, checker shared between browser and
Node (UMD), optional AI layer: none — deliberately not needed for the core.
Pending genuine Codex build evidence: prompts 3–4 in
`CODEX-PROMPTS-FOR-DESKTOP.md` (run in Codex desktop, where the shell works,
against this repo; e.g. add a rule with tests, or refactor with the suite
green). Those runs must happen before final submission for full Build-stage
Codex evidence; they are not claimed here.

### 4. Test — direct Node (results real, reproduced in CI)
`npm test` (`node --test`): **20 tests, 20 pass, 0 fail** (13 Dec 2026).
The suite first ran 15 pass / 3 fail; the 3 failures exposed real bugs
(sentence-scoped date context, phone extraction across spaces, duplicate
threshold) which were fixed, not hidden. Tests cover every rule, a correct
reply passing, negation ("not available" not flagged), Bengali digits,
event-fee vs offer-price attachment, and duplicate vs distinct replies.
CI (`.github/workflows/ci.yml`) reruns tests + demo + static build on every
push/PR. Pending: Codex desktop test-generation run (prompt 5).

### 5. Review — Codex (genuine) + acted on
Prompt and full output: `evidence/codex-runs/02-review.txt`
(session `01a27090-dff8-7600-a825-907b9438f289`, model `gpt-6-luna`).
Codex named the top risks: context attachment in multi-event sentences,
negation/phrasing, Jaccard false positives on short templates;
paraphrase/format false negatives. Two of its three suggested tests were
added immediately and pass (short distinct replies; event fee and offer
price in separate sentences), taking the suite from 18 to 20 tests. The
third (Bengali/mixed-language negation boundaries) is queued as prompt 6.

### 6. Document — Muse, from real outputs
README with banner/how-it-works diagrams, worked example using the actual
`npm run demo` output (13 errors on a deliberately wrong synthetic reply),
honest-limits section, AGENTS.md, and this pack. No screenshot is faked;
diagrams are hand-written SVG in `docs/`.

### 7. Ship — GitHub via `gh` CLI; GitHub Pages workflow
Public repo: https://github.com/JehadurRE/thikthak (pushed via `gh` CLI,
13 Dec 2026). Live URL: http://gh.jehadurre.me/thikthak/ (GitHub Pages,
verified HTTP 200; CI and Pages workflows both succeeded on first push). Static build
(`npm run build:static` → `dist/index.html` + `dist/checker.js`) is deployed
by `.github/workflows/pages.yml`. The Google Form submission is deliberately
NOT done yet: it happens after the author reviews the project and completes
the genuine Codex desktop runs below.

### 8. Automate — GitHub Actions (real, in repo)
- `ci.yml`: tests + demo + static build on push/PR.
- `pages.yml`: test, build, and deploy to GitHub Pages on push to `main`.
Automation is the safety net for the check-before-sending idea itself: a
rule change that breaks a correct-reply test cannot ship silently.

## Judging map
- Lifecycle coverage/depth (30): all eight stages above, with artefacts.
- Codex capability use/fit (25): genuine Codex planning + review now;
  desktop build/test/review runs queued with exact prompts; runtime uses no
  AI where deterministic rules fit better — fit, not decoration.
- Model/reasoning discipline (20): small model, bounded prompts, human +
  tests verify outputs; no runtime model cost or nondeterminism.
- Working result/craft (15): zero-dependency app, 20/20 tests, CI, live
  static build, worked example with real output.
- Problem worth/originality (10): a real, repeated small-Page failure mode
  (wrong facts sent to customers) with no existing tool in the author's
  portfolio overlapping it.

## What remains before submitting the form
1. Author redeems/activates ChatGPT Plus if not already done (may need a
   payment method — author's step, never entered by an agent).
2. Author runs prompts in `CODEX-PROMPTS-FOR-DESKTOP.md` in Codex desktop
   on his PC, saves outputs/screenshots into `evidence/codex-runs/`, and
   updates stages 3–5 of this pack with those genuine runs.
3. Author reviews the live site and repo, then submits the Build with Codex
   form (GitHub repo link, this Evidence Pack link, live URL) within one
   month of 11 Dec 2026.
