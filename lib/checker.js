'use strict';
/**
 * ThikThak core checker — deterministic, no API key, no network.
 * Input: draft reply text, a fact sheet object, optional previous replies,
 * and an optional "today" (YYYY-MM-DD) so date rules are testable.
 * Output: findings[] each {severity, category, found, expected, explanation, suggestion}
 * plus a summary. The checker never sends anything; a human decides.
 */

const BN_DIGITS = { '০':'0','১':'1','২':'2','৩':'3','৪':'4','৫':'5','৬':'6','৭':'7','৮':'8','৯':'9' };
function normaliseDigits(s) { return String(s ?? '').replace(/[০-৯]/g, d => BN_DIGITS[d]); }
function norm(s) { return normaliseDigits(s).toLowerCase().replace(/\s+/g, ' ').trim(); }

const DEFAULT_FACTS = {
  business: 'Demo Play Zone (synthetic example)',
  address: { road: 'Road #07', house: 'House #5/3', floor: '2nd Floor', area: 'Rupatoli Housing, Barishal' },
  games: ['Ball House','Sliding','Basketball','Horse Ride','Sand Pool','Wall Climbing','Rope Course','Bridging','Jumping','Dart Board'],
  excludedGames: ['Bouncy Castle','Space Ship Ride','Boxing','Football','Ball Pool','Trampoline','Mini Bike','Swing','Doll House','Fishing Game'],
  offer: { priceTaka: 200, durationHours: 2, start: '2026-12-01', end: '2026-12-31', guardianFree: 1, condition: 'follow the Facebook Page and Instagram and show it at the counter' },
  hours: { open: '10:30 AM', close: '10:30 PM' },
  phones: ['01700000000'],
  event: { name: 'Drawing competition', date: '2026-12-17', registrationDeadline: '2026-12-15', feeTaka: 150 },
};

const MONTHS = { january:1,february:2,march:3,april:4,may:5,june:6,july:7,august:8,september:9,october:10,november:11,december:12,
  jan:1,feb:2,mar:3,apr:4,jun:6,jul:7,aug:8,sep:9,sept:9,oct:10,nov:11,dec:12 };
function iso(y,m,d){ return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`; }
function parseDates(text, fallbackYear) {
  const t = normaliseDigits(text); const out = [];
  let m;
  const re1 = /\b(\d{1,2})(?:st|nd|rd|th)?\s+(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec)\b(?:\s*,?\s*(\d{4}))?/gi;
  while ((m = re1.exec(t))) out.push({ raw:m[0], date: iso(m[3]||fallbackYear, MONTHS[m[2].toLowerCase()], +m[1]), index:m.index });
  const re2 = /\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec)\s+(\d{1,2})(?:st|nd|rd|th)?\b(?:\s*,?\s*(\d{4}))?/gi;
  while ((m = re2.exec(t))) out.push({ raw:m[0], date: iso(m[3]||fallbackYear, MONTHS[m[1].toLowerCase()], +m[2]), index:m.index });
  const re3 = /\b(\d{4})-(\d{2})-(\d{2})\b/g;
  while ((m = re3.exec(t))) out.push({ raw:m[0], date: m[0], index:m.index });
  return out.sort((a,b)=>a.index-b.index);
}
function contextAround(text, index, span=70){
  const t = norm(text);
  // Prefer the sentence containing the match, so a deadline in one sentence
  // does not contaminate an event date in the next sentence.
  const start = Math.max(t.lastIndexOf('.', index), t.lastIndexOf('!', index), t.lastIndexOf('?', index)) + 1;
  let end = t.length;
  for (const ch of ['.','!','?']) { const i = t.indexOf(ch, index); if (i !== -1) end = Math.min(end, i + 1); }
  const sentence = t.slice(start, end);
  return sentence.length >= 12 ? sentence : t.slice(Math.max(0,index-span), index+span);
}
function tokens(s){ return new Set(norm(s).replace(/[^a-z0-9\u0980-\u09FF ]/g,' ').split(/\s+/).filter(w=>w.length>2)); }
function jaccard(a,b){ const A=tokens(a),B=tokens(b); if(!A.size||!B.size) return 0; let i=0; for(const x of A) if(B.has(x)) i++; return i/(A.size+B.size-i); }

function checkReply({ draft='', facts=DEFAULT_FACTS, previousReplies=[], today=null }={}) {
  const findings = [];
  const add = (severity, category, found, expected, explanation, suggestion) =>
    findings.push({ severity, category, found, expected, explanation, suggestion });
  const text = normaliseDigits(draft); const low = norm(draft);
  const todayIso = today || new Date().toISOString().slice(0,10);
  const year = +todayIso.slice(0,4);
  if (!low) { add('error','empty','(empty draft)','a reply with text','The draft is empty.','Write the reply first, then check it.'); return finish(findings); }

  // --- Games: excluded items presented as available ---
  for (const g of facts.excludedGames || []) {
    if (low.includes(norm(g))) {
      // "not available / not included" is a correct clarification, not an error
      const idx = low.indexOf(norm(g)); const ctx = contextAround(low, idx, 60);
      if (!/\b(not|no|isn'?t|aren'?t|excluded|unavailable)\b[^.]{0,40}$/.test(ctx.slice(0,60)) && !ctx.includes('not included') && !ctx.includes('not available')) {
        add('error','wrong-game', g, `one of: ${(facts.games||[]).join(', ')}`,
          `"${g}" is not in the fact sheet's games list, so promising it will mislead the customer.`,
          `Remove "${g}" or replace it with a game from the list.`);
      }
    }
  }
  // --- Games: wrong count ---
  let m;
  const countRe = /\b(\d{1,2})\s*(?:ta\s*)?(games|rides|items)\b/gi;
  while ((m = countRe.exec(text))) {
    if (+m[1] !== (facts.games||[]).length)
      add('error','wrong-game-count', m[0], `${(facts.games||[]).length} games`,
        `The draft says ${m[1]} games/rides but the fact sheet lists ${(facts.games||[]).length}.`,
        `Say ${(facts.games||[]).length} games, or better, name the games without a count.`);
  }
  // --- Address: house / road / floor ---
  const addr = facts.address || {};
  const houseRe = /house\s*#?\s*([0-9]+(?:\/[0-9]+)?)/gi;
  while ((m = houseRe.exec(text))) {
    const expected = (addr.house||'').replace(/[^0-9/]/g,'');
    if (expected && m[1] !== expected)
      add('error','wrong-address', m[0], addr.house, `House number in the draft does not match the fact sheet (${addr.house}).`, `Change it to ${addr.house}.`);
  }
  const roadRe = /road\s*#?\s*0*(\d{1,2})\b/gi;
  while ((m = roadRe.exec(text))) {
    const expected = (addr.road||'').replace(/[^0-9]/g,'').replace(/^0+/,'');
    if (expected && m[1] !== expected)
      add('error','wrong-address', m[0], addr.road, `Road number in the draft does not match the fact sheet (${addr.road}).`, `Change it to ${addr.road}.`);
  }
  const floorRe = /\b(\d)(?:st|nd|rd|th)\s*floor\b/gi;
  while ((m = floorRe.exec(text))) {
    const expected = (addr.floor||'').match(/\d/)?.[0];
    if (expected && m[1] !== expected)
      add('error','wrong-address', m[0], addr.floor, `Floor in the draft does not match the fact sheet (${addr.floor}).`, `Change it to ${addr.floor}.`);
  }
  // --- Money: offer / entry / fee amounts in taka ---
  const takaRe = /\b(\d{2,5})\s*(?:taka|tk|৳)\b/gi; const seenMoney = new Set();
  while ((m = takaRe.exec(text))) {
    const amount = +m[1]; if (seenMoney.has(amount)) continue; seenMoney.add(amount);
    const ctx = contextAround(text, m.index, 80);
    const isEventFee = /competition|registration|entry fee for the event/.test(ctx) && facts.event;
    const expected = isEventFee ? facts.event.feeTaka : facts.offer?.priceTaka;
    const label = isEventFee ? 'event fee' : 'offer/entry price';
    if (expected != null && amount !== expected)
      add('error','wrong-price', m[0], `${expected} taka`,
        `The draft gives ${amount} taka for the ${label}, but the fact sheet says ${expected} taka.`,
        `Change it to ${expected} taka, or update the fact sheet if the price really changed.`);
  }
  // --- Offer duration ---
  const durRe = /\b(\d{1,2})\s*(?:full\s*)?(hours?|hrs?|ghonta)\b/gi;
  while ((m = durRe.exec(text))) {
    const ctx = contextAround(text, m.index, 80);
    if (/offer|taka|ride|play|entry/.test(ctx) && facts.offer && +m[1] !== facts.offer.durationHours)
      add('error','wrong-duration', m[0], `${facts.offer.durationHours} hours`,
        `The draft promises ${m[1]} hours but the offer in the fact sheet is ${facts.offer.durationHours} hours.`,
        `Change it to ${facts.offer.durationHours} hours.`);
  }
  // --- Guardian fee contradiction ---
  if (facts.offer?.guardianFree >= 1 && /guardian[^.]{0,60}\b(\d{2,4})\s*(?:taka|tk)\b/i.test(text)) {
    const g = text.match(/guardian[^.]{0,60}\b(\d{2,4})\s*(?:taka|tk)\b/i);
    add('error','guardian-fee', g[0], `${facts.offer.guardianFree} guardian free`,
      `The fact sheet says ${facts.offer.guardianFree} guardian is free per child, but the draft charges a guardian fee.`,
      'Remove the guardian fee, or state clearly that one guardian is free.');
  }
  // --- Dates: deadline / event / offer window / stale ---
  for (const d of parseDates(text, year)) {
    const ctx = contextAround(text, d.index, 90);
    if (/deadline|register|registration|last date|apply/.test(ctx) && facts.event && d.date !== facts.event.registrationDeadline) {
      add('error','wrong-deadline', d.raw, facts.event.registrationDeadline,
        `Registration deadline in the draft is ${d.date}, but the fact sheet says ${facts.event.registrationDeadline}. A wrong deadline turns families away (or lets them arrive too late).`,
        `Change the deadline to ${facts.event.registrationDeadline}.`);
    } else if (/competition|event|drawing/.test(ctx) && facts.event && d.date !== facts.event.date && d.date !== facts.event.registrationDeadline) {
      add('warning','wrong-event-date', d.raw, facts.event.date,
        `A date near the event mention (${d.date}) does not match the event date ${facts.event.date} or its deadline ${facts.event.registrationDeadline}.`,
        'Check which date you meant and make it explicit.');
    }
    if (d.date < todayIso && /offer|deadline|register|valid|until|till/.test(ctx))
      add('warning','stale-date', d.raw, `on/after ${todayIso}`,
        `${d.date} is already in the past (today is ${todayIso}), so this looks like a stale offer/deadline copied from an old reply.`,
        'Update the date, or remove the expired offer.');
  }
  // Offer claimed as running outside its window
  if (facts.offer && /offer/.test(low) && (todayIso < facts.offer.start || todayIso > facts.offer.end))
    add('warning','offer-window', `today ${todayIso}`, `${facts.offer.start} to ${facts.offer.end}`,
      `The draft mentions the offer, but today (${todayIso}) is outside the offer window ${facts.offer.start}–${facts.offer.end}.`,
      'Check whether the offer is still running before sending.');
  // Offer mentioned without its condition
  if (facts.offer?.condition && /offer/.test(low) && !/follow|show (it )?at the counter|screenshot/.test(low))
    add('info','missing-condition', 'offer mentioned', facts.offer.condition,
      'The draft mentions the offer but not its condition, so customers may arrive without qualifying.',
      `Add the condition: ${facts.offer.condition}.`);
  // --- Phones ---
  const phoneRe = /\b01[3-9]\d{8}\b/g;
  while ((m = phoneRe.exec(text.replace(/(\d)[\s-](?=\d)/g,'$1')))) {
    if ((facts.phones||[]).length && !facts.phones.includes(m[0]))
      add('error','wrong-phone', m[0], (facts.phones||[]).join(' / '),
        'This phone number is not in the fact sheet — a single wrong digit sends customers to a stranger.',
        `Change it to ${(facts.phones||[])[0]}.`);
  }
  // --- Hours ---
  const hourRe = /\b(\d{1,2}(?::\d{2})?\s*(?:am|pm))\b/gi; const allowed = new Set([norm(facts.hours?.open||''), norm(facts.hours?.close||'')]);
  while ((m = hourRe.exec(text))) {
    const v = norm(m[1]).replace(/^(\d)\b/,'0$1');
    const ok = [...allowed].some(a => norm(a).replace(/^(\d)\b/,'0$1') === v || norm(a) === norm(m[1]));
    const ctx = contextAround(text, m.index, 70);
    if (!ok && /open|close|hour|am|pm|from|to|-|–/.test(ctx) && facts.hours)
      add('warning','wrong-hours', m[1], `${facts.hours.open} – ${facts.hours.close}`,
        `This time does not match the opening hours in the fact sheet (${facts.hours.open} – ${facts.hours.close}). It may be an event time — check before sending.`,
        'Confirm the time, or label it clearly as an event time.');
  }
  // --- Near-duplicate of a previous reply ---
  (previousReplies||[]).forEach((prev, i) => {
    const sim = jaccard(draft, prev);
    if (sim >= 0.75)
      add('warning','near-duplicate', `similarity ${sim.toFixed(2)} to previous reply #${i+1}`, 'a reply tailored to this customer',
        'This draft is almost identical to a reply already sent. Sending the same text again looks automated and may repeat an old mistake.',
        'Personalise it: answer the actual question first, then add the offer/address only if relevant.');
  });
  return finish(findings);
}
function finish(findings){
  const rank = { error:0, warning:1, info:2 };
  findings.sort((a,b)=>rank[a.severity]-rank[b.severity]);
  const summary = { errors: findings.filter(f=>f.severity==='error').length,
    warnings: findings.filter(f=>f.severity==='warning').length,
    info: findings.filter(f=>f.severity==='info').length,
    verdict: findings.some(f=>f.severity==='error') ? 'DO NOT SEND — fix the errors first'
      : findings.some(f=>f.severity==='warning') ? 'CHECK — warnings to review before sending'
      : 'OK — no contradictions found against the fact sheet' };
  return { findings, summary };
}
const ThikThak = { checkReply, DEFAULT_FACTS, normaliseDigits, parseDates, jaccard };
if (typeof module !== 'undefined' && module.exports) module.exports = ThikThak;
if (typeof window !== 'undefined') window.ThikThak = ThikThak;
