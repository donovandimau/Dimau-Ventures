#!/usr/bin/env node
// Checks the Trust page (/trust) and the dates on rates.
//   node scripts/check-trust.mjs
// Fails if: trust.html is missing or loses the company facts; a page stops linking to it;
// a rate or figure on the site has no date; or the planner's debt maths stops matching
// the worked answers that /trust promises it is tested against.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(root, f), 'utf8');
const problems = [];
const check = (ok, msg) => { if (!ok) problems.push(msg); };

// 1. The page exists and carries the company facts.
check(existsSync(join(root, 'trust.html')), 'trust.html is missing');
const trust = existsSync(join(root, 'trust.html')) ? read('trust.html') : '';
for (const must of [
  'https://find-and-update.company-information.service.gov.uk/company/17555886',
  '17555886',
  'Who runs it',
  'How our calculations are checked',
  'Rates and figures, and when they were updated',
  '<link rel="canonical" href="https://dimauventures.com/trust">',
]) check(trust.includes(must), `trust.html: missing "${must}"`);

// 2. Every page links to it in the menu and the footer; the sitemap lists it.
for (const page of ['index.html', 'about.html', 'payments.html', 'privacy.html', 'terms.html', 'defence.html', 'trust.html', 'services.html']) {
  const html = read(page);
  const nav = (label) => (html.match(new RegExp(`<nav[^>]*aria-label="${label}"[^>]*>([\\s\\S]*?)</nav>`)) || [])[1] || '';
  check(/href="\/trust"/.test(nav('Main')), `${page}: top menu has no link to /trust`);
  check(/href="\/trust"/.test(nav('Footer')), `${page}: footer has no link to /trust`);
}
check(read('sitemap.xml').includes('<loc>https://dimauventures.com/trust</loc>'), 'sitemap.xml: /trust missing');

// 2b. Companies House shows no group owner (Donovan is the person with significant control), so no page may
// call the company "part of Dimau Group" or mark Dimau Group as its parent in the schema. Say
// "under common ownership with Dimau Group" instead.
for (const page of ['index.html', 'about.html', 'payments.html', 'privacy.html', 'terms.html', 'defence.html', 'trust.html', 'services.html']) {
  const html = read(page);
  check(!/part of Dimau Group/i.test(html), `${page}: says "part of Dimau Group"; use "under common ownership with Dimau Group"`);
  check(!/UK home of Dimau Group/i.test(html), `${page}: says "UK home of Dimau Group"; use "under common ownership with Dimau Group"`);
  check(!/"parentOrganization"/.test(html), `${page}: schema names a parentOrganization; there is no group owner`);
}
// 2c. Owner order 15 Dec 2026: no personal name, title or bio on any public page; company and
// business email only. And every page's header carries the "All apps" menu.
for (const page of ['index.html', 'about.html', 'payments.html', 'privacy.html', 'terms.html', 'defence.html', 'trust.html', 'debt-free-date.html', 'forces-help-to-buy-deposit.html']) {
  const html = read(page).replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/github\.com\/donovandimau/gi, '');
  check(!/Donovan/i.test(html), `${page}: names a person; show the company and hello@dimauventures.com only`);
  check(/<details class="am">[\s\S]*?href="https:\/\/pulse\.dimau-fintech\.com\/"/.test(html), `${page}: header has no "All apps" menu`);
  // Owner 20 Dec 2026: the header dropdown is a Menu, and Dimau apps is its last item.
  check(/<details class="am"><summary><span class="am-w">Menu<\/span>[\s\S]*?<details class="am-apps"><summary>All Dimau apps \(A–Z\)<\/summary>[\s\S]*?<\/ul><\/details><button type="button" class="am-shell" data-dimau-shell-open[^>]*>Dimau apps<\/button><\/div><\/details>/.test(html), `${page}: Dimau apps (shared panel) is not the last item of the header Menu`);
  check(/<script src="\/dimau-shell\.js\?v=[\w-]+" data-app="dimau-ventures" data-launcher="none" data-volau="off" defer><\/script>/.test(html), `${page}: does not load the shared apps panel`);
}
check(trust.includes('<td>Dimau Ventures Ltd, under common ownership with Dimau Group</td>'),
  'trust.html: company row should say "under common ownership with Dimau Group"');

// 2d. The shared apps panel is a byte-for-byte copy of dimau-platform-standard super-app/dimau-shell.js (#67).
check((await import('node:crypto')).createHash('sha256').update(await (await import('node:fs/promises')).readFile(new URL('../dimau-shell.js', import.meta.url))).digest('hex') === 'c07ee7374a6cbb672edc5ed23b3ad6a4123aa23d426b6e532e0578e1a78b286d', 'dimau-shell.js is not the master copy');

// 3. Every rate on /trust has a date (a <time> or the live note).
const rows = trust.match(/<tr class="rate">[\s\S]*?<\/tr>/g) || [];
check(rows.length >= 10, `trust.html: expected at least 10 rate rows, found ${rows.length}`);
for (const row of rows) {
  const name = row.replace(/<[^>]+>/g, ' ').trim().slice(0, 60);
  check(/<time datetime="\d{4}-\d{2}-\d{2}">/.test(row) || row.includes('Live: date shown with the figure'),
    `trust.html: rate row has no date: ${name}`);
}

// 4. Every figure on the home page shows a date.
const index = read('index.html');
const tStart = index.indexOf("var T={"), tEnd = index.indexOf('var CATT=', tStart);
check(tStart > 0 && tEnd > tStart, 'index.html: fact list (var T) not found');
const block = index.slice(tStart, tEnd);
const tuples = block.match(/\[('(?:[^'\\]|\\.)*',?){3,}\]/g) || [];
check(tuples.length >= 10, `index.html: expected at least 10 fact tiles, found ${tuples.length}`);
for (const t of tuples) {
  const fields = t.match(/'(?:[^'\\]|\\.)*'/g) || [];
  check(fields.length === 4 && /^'\d{1,2} [A-Z][a-z]{2} \d{4}'$/.test(fields[3]),
    `index.html: fact tile has no "checked" date: ${t.slice(0, 70)}`);
  // Each fixed fact must also be listed on /trust with its date.
  const figure = fields[0].slice(1, -1).replace(/\\'/g, "'");
  check(trust.includes(figure), `trust.html: fact ${figure} is not listed`);
}
for (const fn of ['kpi', 'fig', 'big', 'gauge', 'versus']) {
  const m = index.match(new RegExp(`function ${fn}\\([^)]*\\)\\{[\\s\\S]*?\\n(?=function |var )`));
  check(m && /upd\(/.test(m[0]), `index.html: live figure ${fn}() does not show the date of its reading (upd())`);
}
check(/'Frankfurter',upd\('gbp-usd'\)\]/.test(index) && /'Frankfurter',upd\('gbp-eur'\)\]/.test(index),
  'index.html: exchange-rate tiles do not show their date');

// 5. The planner's debt maths matches the worked answers on /trust.
const js = read('ventures.js');
const src = (js.match(/function payoff\(debt, apr, payment\) \{[\s\S]*?\n\}/) || [])[0];
check(src, 'ventures.js: payoff() not found');
if (src) {
  const payoff = new Function(`${src}; return payoff;`)();
  const near = (a, b) => Math.abs(a - b) < 1e-6;
  const a = payoff(1200, 0, 100);
  check(a && a.months === 12 && near(a.interest, 0), '£1,200 at 0% paying £100 should take 12 months with no interest');
  const monthly1pc = 12; // The full calculator uses annual rate divided by twelve.
  const b = payoff(100, monthly1pc, 101);
  const handoff = payoff(8500, 19, 300);
  check(handoff?.months === 38 && Math.round(handoff.interest) === 2869, 'Ventures must match the full calculator on the default plan');
  check(payoff(50000, 35, null) === null, 'A baseline longer than 50 years should be excluded');
  check(b && b.months === 1 && near(b.interest, 1), '£100 at 1% a month paying £101 should clear in 1 month with £1 interest');
  check(payoff(1000, 19, 10) === null, '£1,000 at 19% APR paying £10 a month should be flagged as never paid off');
}

if (problems.length) {
  console.error(`Trust check failed (${problems.length}):\n - ` + problems.join('\n - '));
  process.exit(1);
}
// Check the shared public branding and PWA icon references on every branded page.
await import("./check-icons.mjs");
 agent/claude/top-deck-arrow-keys-keep-working/1
// The home page must hold still while it loads; only then is the whole check passed.
await import("./check-still.mjs");

// Phones and computers from before 2022 must be able to run every script.
await import("./check-old-browsers.mjs");
 main
console.log(`Trust check passed: /trust linked from 7 pages, ${rows.length} rates on /trust dated, ${tuples.length} home-page facts dated, debt maths and calculator handoff checked.`);
