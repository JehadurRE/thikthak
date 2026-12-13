# Ready-to-paste Codex prompts — run these in Codex desktop on your PC

Why: Codex's shell tool is broken on the build machine (missing
`codex-code-mode-host`), so Build/Test-stage Codex evidence must come from
genuine runs in Codex desktop, where the shell works. Open the cloned
`thikthak` repo as the Codex project, run each prompt, and save the output
(screenshot + copy the text) into `evidence/codex-runs/` as
`03-build.txt`, `04-refactor.txt`, etc. Then update the Evidence Pack.
Do not edit the outputs to look better — genuine, including failures.

## Prompt 3 — Build stage (add a real rule with tests)
```
Read AGENTS.md and lib/checker.js. Add one new deterministic rule to ThikThak:
flag a draft that states an age/height limit (e.g. "age 2-12" or "under 5")
contradicting a new fact-sheet field limits: { minAge: 2, maxAge: 12 }.
Write failing tests first in test/checker.test.js, including a correct reply
that must not be flagged, then implement until npm test is fully green.
Show me the test output. Do not add dependencies or any network/API calls,
and use only synthetic demo data.
```

## Prompt 4 — Build/refactor stage (keep the suite green)
```
Read AGENTS.md. Refactor lib/checker.js only for readability: extract the
date-rule block into a named helper function without changing behaviour.
Run npm test before and after and show both results. If any test fails,
stop and explain instead of changing the test.
```

## Prompt 5 — Test stage (generate boundary tests)
```
Read lib/checker.js and test/checker.test.js. Add boundary tests for:
offer start/end dates (day before, day of, day after), a deadline written
as "December 15" and as "2026-12-15", and a phone number written with
spaces. Run npm test and show the full result. Fix only genuine bugs the
new tests expose, and tell me exactly what you changed.
```

## Prompt 6 — Review stage (Bengali/mixed-language negation)
```
Review the excluded-games rule in lib/checker.js for Bengali and
mixed-language negation, e.g. a draft saying a game is not available in
Bengali script or Roman Bengali. Add tests for the cases that should and
should not be flagged, implement the smallest fix, and run npm test.
Report false-positive risks of your change honestly.
```

## Prompt 7 — Document/Ship stage
```
Read README.md and evidence/CODEX-EVIDENCE-PACK.md. Check every claim in
the README against the actual code and test output (run npm test and
npm run demo). List any claim that is wrong or overstated, fix the README,
and do not invent features, screenshots, or results.
```

## Prompt 8 — Automate stage
```
Read .github/workflows/ci.yml and pages.yml. Explain what each workflow
does on push, then add a scheduled weekly workflow that runs npm test and
opens no issues and sends nothing. Validate the YAML and show me the diff.
```
