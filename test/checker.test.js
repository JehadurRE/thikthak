'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { checkReply, DEFAULT_FACTS } = require('../lib/checker');
const F = DEFAULT_FACTS, TODAY = '2026-12-13';
const cats = r => r.findings.map(f => f.category);

test('correct reply passes with no errors', () => {
  const r = checkReply({ today: TODAY, facts: F, draft:
    'Assalamu alaikum! Our December offer is 200 taka for 2 full hours, all rides included, 1 guardian free. Please follow our Facebook Page and Instagram and show it at the counter. We are at Road #07, House #5/3, 2nd Floor, open 10:30 AM to 10:30 PM. Call 01700000000.' });
  assert.equal(r.summary.errors, 0, JSON.stringify(r.findings));
});
test('wrong games list is caught (excluded games)', () => {
  const r = checkReply({ today: TODAY, facts: F, draft: 'We have Ball Pool, Trampoline, Swing and Doll House for your baby!' });
  assert.ok(cats(r).filter(c => c === 'wrong-game').length >= 4);
  assert.match(r.summary.verdict, /DO NOT SEND/);
});
test('correctly saying a game is NOT available is not flagged', () => {
  const r = checkReply({ today: TODAY, facts: F, draft: 'Sorry, Bouncy Castle is not available here. We have Ball House and Sliding.' });
  assert.equal(cats(r).includes('wrong-game'), false, JSON.stringify(r.findings));
});
test('wrong game count is caught', () => {
  const r = checkReply({ today: TODAY, facts: F, draft: 'Enjoy all 11 games with the offer, follow us and show it at the counter.' });
  assert.ok(cats(r).includes('wrong-game-count'));
});
test('wrong address house/road/floor are caught', () => {
  const r = checkReply({ today: TODAY, facts: F, draft: 'Visit us at Road #09, House #12, 3rd Floor.' });
  assert.equal(cats(r).filter(c => c === 'wrong-address').length, 3);
});
test('wrong offer price and duration are caught', () => {
  const r = checkReply({ today: TODAY, facts: F, draft: 'Special offer: only 300 taka for 1 hour of rides!' });
  assert.ok(cats(r).includes('wrong-price')); assert.ok(cats(r).includes('wrong-duration'));
});
test('Bengali digits are understood', () => {
  const r = checkReply({ today: TODAY, facts: F, draft: 'অফারে মাত্র ৩০০ টাকা, follow করে counter এ দেখান।' });
  // ৩০০ -> 300, but "taka" is in Bengali script here so price rule needs the latin unit:
  const r2 = checkReply({ today: TODAY, facts: F, draft: 'Offer only ৩০০ taka, follow us and show it at the counter.' });
  assert.ok(cats(r2).includes('wrong-price'));
});
test('wrong registration deadline is caught (16 vs 15 December)', () => {
  const r = checkReply({ today: TODAY, facts: F, draft: 'Drawing competition registration deadline is 16 December, hurry!' });
  assert.ok(cats(r).includes('wrong-deadline'));
  assert.equal(r.findings.find(f => f.category === 'wrong-deadline').expected, '2026-12-15');
});
test('correct deadline passes', () => {
  const r = checkReply({ today: TODAY, facts: F, draft: 'Please register by the deadline, 15 December. The drawing competition is on 17 December.' });
  assert.equal(cats(r).includes('wrong-deadline'), false, JSON.stringify(r.findings));
});
test('stale date is flagged', () => {
  const r = checkReply({ today: TODAY, facts: F, draft: 'Offer valid until 30 November, follow us and show it at the counter.' });
  assert.ok(cats(r).includes('stale-date'));
});
test('guardian fee contradiction is caught', () => {
  const r = checkReply({ today: TODAY, facts: F, draft: 'Entry 200 taka, guardian fee 100 taka per guardian.' });
  assert.ok(cats(r).includes('guardian-fee'));
});
test('wrong phone is caught, correct phone passes', () => {
  assert.ok(cats(checkReply({ today: TODAY, facts: F, draft: 'Call us on 01812345678.' })).includes('wrong-phone'));
  assert.equal(cats(checkReply({ today: TODAY, facts: F, draft: 'Call us on 01700000000.' })).includes('wrong-phone'), false);
});
test('offer without its condition gets an info note', () => {
  const r = checkReply({ today: TODAY, facts: F, draft: 'December offer: 200 taka for 2 hours, all rides!' });
  assert.ok(cats(r).includes('missing-condition'));
});
test('near-duplicate reply is flagged', () => {
  const prev = 'Assalamu alaikum, our December offer is 200 taka for 2 full hours all rides, please follow our page and show it at the counter, thank you so much.';
  const r = checkReply({ today: TODAY, facts: F, draft: prev.replace('thank you so much', 'thanks a lot'), previousReplies: [prev] });
  assert.ok(cats(r).includes('near-duplicate'));
});
test('a genuinely different reply is not a duplicate', () => {
  const r = checkReply({ today: TODAY, facts: F, draft: 'Yes, socks are mandatory for everyone, and babies under 3 need a diaper.',
    previousReplies: ['Our December offer is 200 taka for 2 hours, follow the page and show it at the counter.'] });
  assert.equal(cats(r).includes('near-duplicate'), false);
});
test('event fee is checked against event fee, not offer price', () => {
  const ok = checkReply({ today: TODAY, facts: F, draft: 'Drawing competition registration fee is 150 taka, pay at the counter.' });
  assert.equal(cats(ok).includes('wrong-price'), false, JSON.stringify(ok.findings));
  const bad = checkReply({ today: TODAY, facts: F, draft: 'Drawing competition registration fee is 200 taka.' });
  assert.ok(cats(bad).includes('wrong-price'));
});
test('empty draft is an error', () => {
  assert.equal(checkReply({ draft: '  ', facts: F }).summary.errors, 1);
});
test('findings are sorted errors first and explain expected vs found', () => {
  const r = checkReply({ today: TODAY, facts: F, draft: 'Offer 500 taka at House #99, deadline 16 December for registration.' });
  assert.equal(r.findings[0].severity, 'error');
  for (const f of r.findings) { assert.ok(f.found && f.expected && f.explanation && f.suggestion); }
});

test('review follow-up: short distinct replies with shared words are not duplicates', () => {
  const r = checkReply({ today: TODAY, facts: F, draft: 'Yes, guardian entry is free with every child ticket today.',
    previousReplies: ['Yes, child entry is 200 taka with every guardian ticket today, follow us.'] });
  assert.equal(cats(r).includes('near-duplicate'), false, JSON.stringify(r.findings));
});
test('review follow-up: event fee and offer price in separate sentences attach correctly', () => {
  const r = checkReply({ today: TODAY, facts: F, draft:
    'Drawing competition registration fee is 150 taka. Separately, the December offer is 200 taka for 2 hours, follow us and show it at the counter.' });
  assert.equal(cats(r).includes('wrong-price'), false, JSON.stringify(r.findings));
});
