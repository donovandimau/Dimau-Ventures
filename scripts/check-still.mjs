#!/usr/bin/env node
// The home page holds still while it loads (24 Dec 2026). This check fails when the held room and the real
// thing can drift apart:
//   1. the page styles must load in the head, so the first paint has the final sizes;
//   2. the height the empty photo deck is given in index.html (dvDeckWidth) must be the height dimau-deck.js
//      gives the drawn deck (sizeDeck), at every window size tried here;
//   3. the room held for the dots and for Volau's guide in ventures-front.css must be the numbers measured on
//      the live page. If the guide's wording or the deck changes, measure again and change both places.
// Usage: node scripts/check-still.mjs   (also run at the end of check-trust.mjs)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(root, f), 'utf8').replace(/\r\n/g, '\n');
const html = read('index.html'), deck = read('dimau-deck.js'), css = read('ventures-front.css');
const problems = [];
const check = (ok, msg) => { if (!ok) problems.push(msg); };

// 1. Styles in the head, once each.
const head = html.slice(0, html.indexOf('</head>')), body = html.slice(html.indexOf('</head>'));
for (const file of ['/ventures.css', '/dimau-glow.css', '/ventures-front.css']) {
  const tag = `<link rel="stylesheet" href="${file}`;
  check(head.includes(tag), `${file} must load in the <head> of index.html`);
  check(!body.includes(tag), `${file} is loaded again after the <head> of index.html`);
}
check(head.indexOf('"/ventures.css') < head.indexOf('"/dimau-glow.css') && head.indexOf('"/dimau-glow.css') < head.indexOf('"/ventures-front.css'),
  'index.html: keep the order ventures.css, dimau-glow.css, ventures-front.css');
check(/setProperty\('--dv-zoom'/.test(head) && !/--dv-zoom/.test(body) && /zoom:var\(--dv-zoom,1\)/.test(css), 'the wide-screen scale (--dv-zoom) must be set in the head and read by ventures-front.css');
// The early scale and the "Very wide screens" script must scale the same things by the same rule.
const fitList = (html.match(/document\.querySelectorAll\('([^']+)'\)\.forEach\(function\(el\)\{\s*el\.style\.zoom=zoom/) || [])[1] || '';
const cssList = (css.match(/\n([^\n{}]+)\{zoom:var\(--dv-zoom,1\)\}/) || [])[1] || '';
const flat = (s) => s.replace(/html body /g, '').replace(/:is\(([^()]*(?:\([^()]*\))?[^()]*)\)/g, '$1').split(',').map((x) => x.trim()).filter(Boolean).sort().join(',');
check(fitList && flat(fitList) === flat(cssList), `ventures-front.css scales "${flat(cssList)}" but the "Very wide screens" script scales "${flat(fitList)}"`);
check(/var s=innerWidth\/1440,d=document\.documentElement\.style;if\(s>1\.1\)d\.setProperty\('--dv-zoom',Math\.min\(s,6\)\);else d\.removeProperty\('--dv-zoom'\)\}z\(\);addEventListener\('resize',z\)/.test(head) && /var scale=innerWidth\/1440;\s*var zoom=scale>1\.1\?Math\.min\(scale,6\):'';/.test(html),
  'the head script and the "Very wide screens" script must use the same scale rule (window width / 1440, from 1.1, at most 6)');

// 2. The empty deck's height against the deck script's own rule.
check(/<div class="dd"[^>]*id="dv-deck"[^>]*><\/div>\s*<script>[^<]*function dvDeckWidth\(/.test(html), 'the script that holds the deck must come straight after #dv-deck in index.html');
const mine = (html.match(/function dvDeckWidth\(vw,vh,top,col,zoom,ph\)\{[^\n]*\}\n/) || [])[0];
const above = (deck.match(/above = (top > vh \* 0\.5 \? 110 : clamp\(top, 64, 280\));/) || [])[1];
// The newer homepage uses square story cards rather than the shared 4:3 fallback.
const width = (deck.match(/if \(opt\.storyRing\) \{\s*const diameter = (Math\.round\([^;]+\));/) || [])[1];
const high = deck.includes("root.style.setProperty('height', (diameter + 24) + 'px', 'important')");
check(/storyRing:\s*true/.test(read('ventures.js')), 'size check must follow the active deck mode');
check(deck.includes('cards[idx].focus({ preventScroll: true })'), 'keyboard focus must follow the active photo');
check(read('ventures.js').includes("card.querySelector('small').textContent = lines[i]") && /#dv-deck \.dd-card \.dd-t small\{display:block/.test(css), 'each caption must be displayed on its photograph');
check(/@media\(min-width:768px\) and \(max-width:939px\)\{\s*\.dv-deck>\.w>#dv-deck\{width:100%/.test(css), 'hold the story ring open across tablet widths');
if (!mine) problems.push('index.html: function dvDeckWidth(vw,vh,top,col,zoom,ph) not found');
else if (!above || !width || !high) problems.push('dimau-deck.js: sizeDeck no longer reads as it did when the held height was written. Compare it with dvDeckWidth in index.html, measure the page again, then update this check.');
else {
  check(html.includes("r.style.height=(w+24)+'px'"), 'index.html must hold the circle diameter plus its 24px rim');
  const held = new Function(mine + 'return dvDeckWidth')();
  const real = new Function('vw', 'vh', 'top', 'col', 'zoom', 'ph',
    `const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));let above=${above};return ${width}`);
  let tried = 0, worst = 0, at = '';
  for (const vw of [280, 320, 360, 390, 430, 540, 640, 641, 768, 899, 900, 1024, 1280, 1440, 1584, 1920, 2560, 3840]) {
    for (const vh of [320, 480, 640, 768, 844, 900, 1080, 1440, 2160]) for (const top of [0, 40, 64, 150, 209, 280, 372, 500, 1200]) for (const zoom of [1, 1.25, 1.7778, 6]) {
      for (const col of [vw - 16, vw * 0.9, vw * 0.5]) {
        const ph = vw <= 640, a = held(vw, vh, top, col, zoom, ph), b = real(vw, vh, top, col, zoom, ph);
        tried++;
        if (!(Math.abs(a - b) <= worst)) { worst = Math.abs(a - b); at = `${vw}x${vh}, deck ${top}px down`; }
      }
    }
  }
  check(worst === 0, `the empty deck would be ${worst}px off the drawn deck's width at ${at}: dvDeckWidth in index.html no longer matches sizeDeck in dimau-deck.js`);
  if (worst === 0) console.log(`still: deck height rule matches dimau-deck.js at ${tried} window sizes`);
}
check(/addEventListener\('load',function\(\)\{noDeck\(\);setTimeout\(noGuide,\d+\)\}\)/.test(html) && /document\.addEventListener\('error',/.test(html),
  'index.html: the held room must be let go when the deck or the guide cannot come');

// 3. Room under the deck: [widest window it applies to, guide height with its margins], measured live 24 Dec 2026.
const GUIDE = [[Infinity, 490.1], [592, 542.1], [440, 540.8], [399, 571.4], [327, 623.4], [320, 633], [302, 654.6]];
const DOTS = 14; // .dv-deck .dd-dots: margin-top 6px + 8px dots (ventures.css, dimau-deck.js)
const found = [[Infinity, +(css.match(/\n\.dv-deck\{--dv-guide:([\d.]+)px\}/) || [])[1]]];
for (const m of css.matchAll(/@media \(max-width:(\d+)px\)\{\.dv-deck\{--dv-guide:([\d.]+)px\}\}/g)) found.push([+m[1], +m[2]]);
check(JSON.stringify(found) === JSON.stringify(GUIDE), `ventures-front.css holds ${JSON.stringify(found)} for the guide; this check expects ${JSON.stringify(GUIDE)}`);
check(css.includes(`:not(:has(.dd-dots))::after{content:"";display:block;height:${DOTS}px}`) && css.includes(`height:calc(var(--dv-guide) + ${DOTS}px)`), `ventures-front.css must hold ${DOTS}px for the dots`);
check(/\.dv-deck \.dd-dots\{margin-top:6px\}/.test(read('ventures.css')) && /\.dd-dots button\{width:8px;height:8px;/.test(deck), 'the dots are no longer 6px + 8px: measure again and change DOTS here and in ventures-front.css');
const rules = css.replace(/\/\*[\s\S]*?\*\//g, ''); // selectors only: a class named in a comment does not count
for (const [cls, sel] of [['dv-hold', 'html.dv-hold:not('], ['dv-no-deck', ':not(.dv-no-deck)'], ['dv-no-guide', ':not(.dv-no-guide)']]) check(rules.includes(sel) && html.includes(`'${cls}'`), `class ${cls} must be set in index.html and read by a selector (${sel}) in ventures-front.css`);
check(/setTimeout\(noGuide,20000\)/.test(html), 'the guide\'s room is held 20 seconds after load before it is let go, so a slow guide still lands in it');
check(!/--dv-guide[^;}]*!important|::after\{[^}]*height:[^;}]*!important/.test(css.slice(css.indexOf('24 Dec 2026'))), 'the held room must not be !important');

if (problems.length) { console.error('Home page would jump while loading:\n- ' + problems.join('\n- ')); process.exit(1); }
console.log('still: ok');
