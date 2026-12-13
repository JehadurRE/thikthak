'use strict';
const { checkReply, DEFAULT_FACTS } = require('../lib/checker');
const draft = "Assalamu alaikum! We have Ball Pool, Trampoline and Swing — all 11 games! December offer only 300 taka for 1 hour, guardian fee 100 taka. Visit us at Road #09, House #12, 3rd Floor. Drawing competition registration deadline is 16 December. Call 01812345678.";
const r = checkReply({ draft, facts: DEFAULT_FACTS, today: '2026-12-13' });
console.log('DRAFT:\n' + draft + '\n\nVERDICT: ' + r.summary.verdict +
  ` (${r.summary.errors} errors, ${r.summary.warnings} warnings, ${r.summary.info} notes)\n`);
for (const f of r.findings) console.log(`[${f.severity.toUpperCase()}] ${f.category}: found "${f.found}", expected "${f.expected}"\n  ${f.explanation}\n  Fix: ${f.suggestion}`);
