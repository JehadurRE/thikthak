# AGENTS.md — ThikThak

Reply fact-checker for small Facebook Pages. Paste a draft reply + a small
source-of-truth fact sheet; ThikThak flags contradictions before sending.

## Commands
- `npm start` — local web app at http://localhost:4173 (zero dependencies)
- `npm test` — node:test suite in `test/` (must stay green)
- `npm run demo` — prints the worked wrong-reply example
- `npm run build:static` — builds `dist/` for GitHub Pages

## Layout
- `lib/checker.js` — the whole deterministic checker (browser + Node, UMD)
- `public/index.html` — single-page UI, no build step, no external calls
- `server.js` — zero-dependency static server + `POST /api/check`
- `test/checker.test.js` — rule tests; add a failing test before a new rule
- `evidence/` — Codex Evidence Pack and genuine Codex run logs

## Rules for contributors (human or AI)
1. Synthetic demo data only. Never add real customer names, messages, or
   phone numbers. The demo phone is `01700000000`.
2. The core checker stays deterministic and offline: no API key, no network,
   no reply generation, no auto-sending. A human always decides.
3. Every finding must say what was found, what was expected, why it matters,
   and how to fix it. No flag must never be presented as proof of correctness.
4. New rule = new tests first, including a correct-reply case that must NOT
   be flagged (false positives destroy trust faster than missed flags).
5. Keep `lib/checker.js` dependency-free so the static build keeps working.
6. Be honest in `evidence/`: record which tool actually did each stage.
   Never claim a Codex session, model, or screenshot that did not happen.
