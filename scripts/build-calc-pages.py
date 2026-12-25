#!/usr/bin/env python3
"""Build the two calculator pages (/debt-free-date, /forces-help-to-buy-deposit) from index.html.

They reuse the home page's own head styles, header, planner and footer, so a change there
carries over: after editing index.html, run  python scripts/build-calc-pages.py  and commit
the two .html files. Each page fixes the planner to one goal (data-lock) and adds a short
plain-English explainer, so Google has a page per calculator. Added 14 Dec 2026.
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = (ROOT / 'index.html').read_text(encoding='utf-8')
BASE = 'https://dimauventures.com'


def cut(start, end, text=SRC):
    i = text.index(start)
    j = text.index(end, i) + len(end)
    return text[i:j]


head = SRC[:SRC.index('</head>')]
# Home page only (24 Dec 2026): it loads its own look and its early wide-screen scale in the head, so nothing moves
# while it loads. These pages keep their own order: dimau-glow.css at the end, no ventures-front.css.
head = re.sub(r'<link rel="stylesheet" href="/(?:dimau-glow|ventures-front)\.css[^>]*>\r?\n', '', head)
head = re.sub(r'<script>/\* Wide screens, before the first paint.*?</script>\r?\n', '', head, flags=re.S)
header = cut('<header class="hd dk" id="hd">', '</div></header>').replace('href="#brands"', 'href="/#brands"').replace('href="#gx"', 'href="/#pulse"')
footer = cut('<footer class="ft">', '</div></footer>')
planner = cut('<section id="sandbox"', '  </section>')
forecast = cut('<figure id="forecast"', '</figure>')
tail_scripts = '\n'.join([
    cut('<script>document.getElementById(\'y\')', '</script>'),
    '<script src="/dimau-pwa.js" data-install="off" data-sw="/sw.js"></script>',
    cut('<link rel="stylesheet" href="/dimau-glow.css', '>'),
    cut('<script src="/dimau-glow.js', '</script>'),
    cut('<script src="https://volau.dimau-fintech.com/dimau-consistency.js"', '</script>'),
    cut('<script src="/ventures.js', '</script>'),
    cut('<script>/* Very wide screens', '</script>'),
])

PAGES = [
    {
        'file': 'debt-free-date.html',
        'path': '/debt-free-date',
        'lock': 'debt',
        'title': 'Debt-free date calculator (UK) | Dimau Ventures',
        'desc': 'Find the month you could be debt-free and how much interest a bigger monthly payment saves. Free UK calculator, no sign-up, figures stay in your browser.',
        'eyebrow': 'Free UK debt calculator',
        'h1': 'When will you be <span>debt-free?</span>',
        'lead': 'Enter what you owe, the interest rate and what you can pay each month. See the month you clear it, and how much interest you save against paying only the minimum.',
        'deck_img': ('/media/mj/kitchen.webp', '/media/mj/kitchen-m.webp', 'A couple at their kitchen table looking at a phone together, relieved'),
        'steps': [
            ('Enter your debt', 'Total balance, average APR and the monthly payment you can afford. Or tap £5k, £10k or £25k to start.'),
            ('Compare two timelines', 'The dashed line is paying the minimum (the greater of £100 or 3% each month). The solid line is your plan.'),
            ('Take it further', 'Open My Debt Calculator to list each debt separately and compare paying the highest rate first with the smallest balance first.'),
        ],
        'faq': [
            ('How is the debt-free date worked out?', 'Each month we add interest at APR ÷ 12 on the opening balance, then take off your payment, starting next month. The date is the month the balance reaches zero. It assumes a fixed rate, no fees and no new borrowing, so treat it as an estimate.'),
            ('Why does paying a little more save so much?', 'Interest is charged on what is left. Every extra pound clears balance that would otherwise keep collecting interest for months or years, so the saving grows over time.'),
            ('What if my payment does not cover the interest?', 'The calculator tells you. The balance would never fall, so the payment needs to go up, or it is worth talking to a free debt adviser about other options.'),
            ('Do you store my figures?', 'No. There is no sign-up and the figures stay in this browser. They only leave it if you choose to open the full calculator, share a note or download a file.'),
        ],
        'help': [
            ('Free debt advice near you (MoneyHelper)', 'https://www.moneyhelper.org.uk/en/money-troubles/dealing-with-debt/debt-advice-locator'),
            ('StepChange debt charity', 'https://www.stepchange.org/'),
        ],
        'full': ('Open My Debt Calculator', 'https://mydebtcalculator.app/'),
        'other': ('/forces-help-to-buy-deposit', 'Saving for a home instead? Plan a deposit with Forces Help to Buy →'),
    },
    {
        'file': 'forces-help-to-buy-deposit.html',
        'path': '/forces-help-to-buy-deposit',
        'lock': 'home',
        'title': 'Forces Help to Buy deposit calculator | Dimau Ventures',
        'desc': 'Work out a 10% home deposit and when you could reach it, with or without a Forces Help to Buy advance of up to £25,000. Free, no sign-up.',
        'eyebrow': 'Forces Help to Buy · free calculator',
        'h1': 'When could you have your <span>home deposit?</span>',
        'lead': 'For UK regular service personnel. Enter the price of the home you want, what you have saved and what you can put away each month. Add a Forces Help to Buy advance to see how much sooner you get there.',
        'deck_img': ('/media/mj/home.webp', '/media/mj/home-m.webp', 'A smiling family holding the keys outside their new brick home'),
        'steps': [
            ('Pick a price', 'Enter the home price, or tap £150k, £250k or £400k. The target is a 10% deposit.'),
            ('Add your savings', 'What you have now and what you can save each month. Add your Forces Help to Buy advance if you plan to use one.'),
            ('Compare properly', 'Open the full FHTB Calculator to compare homes, mortgage rates and buying costs side by side.'),
        ],
        'faq': [
            ('What is Forces Help to Buy?', 'A Ministry of Defence scheme that lets eligible regular service personnel borrow up to 50% of their salary, to a maximum of £25,000, interest free, towards buying a home. Since 1 January 2023 it has been a permanent (enduring) policy.'),
            ('What can the advance be used for?', 'GOV.UK says it can go towards a deposit and other costs such as solicitor’s and estate agent’s fees.'),
            ('Who can apply?', 'Regular personnel who have completed the required length of service, have more than six months left to serve when they apply and meet the medical categories. Reservists and the Military Provost Guard Service are not eligible. You apply through JPA. Check the current rules on GOV.UK before you rely on it.'),
            ('How is the date worked out?', 'Target = price × 10%. We take off your savings and any advance, divide what is left by your monthly saving and round up. It assumes the price stays the same and leaves out interest and buying costs, so treat it as an estimate. The advance is a loan you repay.'),
            ('Do you store my figures?', 'No. There is no sign-up and the figures stay in this browser unless you choose to open the full calculator or share a note.'),
        ],
        'help': [
            ('Forces Help to Buy rules (GOV.UK)', 'https://www.gov.uk/guidance/forces-help-to-buy'),
            ('Lifetime ISA rules (GOV.UK)', 'https://www.gov.uk/lifetime-isa'),
        ],
        'full': ('Open the FHTB Calculator', 'https://fhtbcalculator.co.uk/'),
        'other': ('/debt-free-date', 'Clearing debt first? Find your debt-free date →'),
    },
]


def esc(s):
    return s.replace('&', '&amp;').replace('"', '&quot;').replace('<', '&lt;').replace('>', '&gt;')


def build(p):
    url = BASE + p['path']
    h = head
    h = re.sub(r'<title>.*?</title>', f"<title>{esc(p['title'])}</title>", h)
    for attr in ('name="description"', 'property="og:description"', 'name="twitter:description"'):
        h = re.sub(rf'<meta {attr} content="[^"]*">', f'<meta {attr} content="{esc(p["desc"])}">', h)
    for attr in ('property="og:title"', 'name="twitter:title"'):
        h = re.sub(rf'<meta {attr} content="[^"]*">', f'<meta {attr} content="{esc(p["title"])}">', h)
    h = h.replace('<link rel="canonical" href="https://dimauventures.com/">', f'<link rel="canonical" href="{url}">')
    h = h.replace('<meta property="og:url" content="https://dimauventures.com/">', f'<meta property="og:url" content="{url}">')
    h = re.sub(r'<link rel="modulepreload"[^>]*>\n?', '', h)  # no 3D globe on these pages
    schema = [
        {'@context': 'https://schema.org', '@type': 'WebApplication', 'name': p['title'].split(' | ')[0], 'url': url,
         'applicationCategory': 'FinanceApplication', 'operatingSystem': 'Any (web browser)', 'isAccessibleForFree': True,
         'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'GBP'},
         'provider': {'@type': 'Organization', 'name': 'Dimau Ventures Ltd', 'url': BASE + '/',
                      'logo': BASE + '/app-icons/icon-512.png'}},
        {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in p['faq']]},
        {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Dimau Ventures', 'item': BASE + '/'},
            {'@type': 'ListItem', 'position': 2, 'name': p['title'].split(' | ')[0], 'item': url}]},
    ]
    h = re.sub(r'<script type="application/ld\+json">.*?</script>',
               lambda m: '\n'.join(f'<script type="application/ld+json">{json.dumps(s, ensure_ascii=False)}</script>' for s in schema),
               h, count=1, flags=re.S)
    h += '<link rel="stylesheet" href="/calc-pages.css?v=calc1">\n'

    pl = planner.replace('<div id="planner" hidden>', f'<div id="planner" data-lock="{p["lock"]}" hidden>')
    pl = re.sub(r'\s*<div class="modes"[^\n]*</div>', '', pl)
    pl = pl.replace('<h2 id="planner-title">Choose your goal</h2>', '<h2 id="planner-title">Your figures</h2>')
    img, img_m, alt = p['deck_img']
    steps = ''.join(f'<li><b>{i}</b><h3>{t}</h3><p>{d}</p></li>' for i, (t, d) in enumerate(p['steps'], 1))
    faq = ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in p['faq'])
    help_links = ''.join(f'<a rel="noreferrer" href="{u}">{t} ↗</a>' for t, u in p['help'])
    body = f'''</head>
<body>
{header}
<main>
<section class="gl-below calc-top" aria-label="Calculator">
 <div class="journey w">
  <div class="intro">
    <p class="crumb"><a href="/">Dimau Ventures</a> › Calculator</p>
    <div class="ey">{p['eyebrow']}</div>
    <h1>{p['h1']}</h1>
    <p class="hs">{p['lead']}</p>
{forecast}
    <p class="privacy-line">No sign-up. Your figures stay in this browser until you choose to share or open a full plan.</p>
  </div>
{pl}
 </div>
</section>
<section class="calc-info"><div class="w">
 <div class="ci-how">
  <img src="{img}" srcset="{img_m} 640w, {img} 1200w" sizes="(max-width:767px) 90vw, 520px" alt="{alt}" width="1200" height="800" loading="lazy" decoding="async">
  <div><p class="ey">How it works</p><h2>Three steps, about two minutes.</h2><ol class="ci-steps">{steps}</ol>
  <p class="ci-go"><a class="bt" href="{p['full'][1]}" data-track="calc-page-full">{p['full'][0]} <span class="ar">→</span></a></p></div>
 </div>
 <div class="ci-faq"><p class="ey">Questions</p><h2>Good to know</h2>{faq}</div>
 <aside class="ci-help" aria-label="Independent guidance"><strong>Independent help</strong><div>{help_links}</div><small>General information, not financial advice. These links pay us no commission.</small></aside>
 <p class="ci-other"><a href="{p['other'][0]}">{p['other'][1]}</a></p>
</div></section>
</main>

{footer}
{tail_scripts}
</body>
</html>
'''
    out = h + body
    (ROOT / p['file']).write_text(out, encoding='utf-8', newline='\n')
    return p['file'], len(out)


if __name__ == '__main__':
    for page in PAGES:
        print(*build(page))
    sys.exit(0)
