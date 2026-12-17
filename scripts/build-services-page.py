import json, html, re, sys
repo, data = sys.argv[1], json.load(open(sys.argv[2]))
src = open(f"{repo}/about.html", encoding="utf-8").read()
head_end = src.index("<main>")
foot_start = src.index("</main>") + len("</main>")
top, bottom = src[:head_end], src[foot_start:]
desc = "44 ready-made business services from Dimau Ventures: price reports, AI receptionists, paperless offices, CRMs, websites and more, set up and run for you."
top = top.replace("<title>About — Dimau Ventures Ltd</title>", "<title>Services — Dimau Ventures Ltd</title>")
top = top.replace("https://dimauventures.com/about", "https://dimauventures.com/services")
top = re.sub(r'(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"', lambda m: m.group(1) + desc + '"', top)
top = top.replace("Dimau Ventures Ltd — Keeping the future simple\">", "Dimau Ventures Ltd — Services\">")
bottom = bottom.replace('<a href="/about">About</a>', '<a href="/services">Services</a><a href="/about">About</a>', 1)
e = html.escape
gbp = lambda n: f"£{n:,}"
secs = {s["id"]: s for s in data["sections"]}
pills = '<button type="button" class="sv-pill" aria-pressed="true" data-f="all">All 44</button>' + "".join(
    f'<button type="button" class="sv-pill" aria-pressed="false" data-f="{s["id"]}">{e(s["t"])}</button>' for s in data["sections"])
PICS=["signal","bridge","visuals","stream","lifeadmin","trialguard","maze","clear","untangle","earth","bills","leaks","rainyday","transition","vortex","debt","calm","noise"]
k=0
out = []
for s in data["sections"]:
    cards = []
    for o in [o for o in data["offers"] if o["sec"] == s["id"]]:
        global_pic = PICS[k % len(PICS)]; k += 1
        setup, month = data["tiers"][o["tier"]]["uk"]
        tag = '<span class="sv-tag">On site</span>' if o.get("onsite") else ""
        cards.append(f'<article class="sv-card"><div class="sv-img"><img src="/media/{global_pic}.jpg" alt="" loading="lazy" decoding="async" width="800" height="450"><h3>{e(o["t"])}</h3>{tag}</div>'
                     f'<div class="sv-body"><p class="sv-o">{e(o["o"])}</p><p class="sv-who">For {e(o["who"][0].lower()+o["who"][1:])}</p>'
                     f'<p class="sv-price"><b>from {gbp(setup)}</b> set-up · {gbp(month)}/month</p><p class="sv-tool">Built on {e(o["tool"])}</p></div></article>')
    out.append(f'<section class="sv-sec" data-s="{s["id"]}"><div class="sv-band"><img src="/media/{s["img"]}.jpg" alt="" loading="lazy" decoding="async" width="1200" height="400"><h2>{e(s["t"])}</h2></div><div class="sv-rail">{"".join(cards)}</div></section>')
style = """<style>
.sv{--sv-ink:oklch(22% .05 245);--sv-sky:oklch(78% .09 225);--sv-navy:oklch(24% .06 250);--sv-coral:oklch(70% .16 35);--sv-glass:oklch(100% 0 0 / .72)}
.sv-hero{position:relative;min-height:min(62svh,560px);display:grid;align-items:end;overflow:hidden;color:#fff}
.sv-hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.sv-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,oklch(20% .05 250/.1),oklch(18% .06 250/.82))}
.sv-hero .w{position:relative;z-index:1;padding-block:clamp(28px,6vw,64px)}
.sv-hero h1{font:800 clamp(2rem,5.5vw,4rem)/1.02 Manrope,sans-serif;margin:0 0 12px;max-width:16ch;background:linear-gradient(90deg,#fff,var(--sv-sky));-webkit-background-clip:text;background-clip:text;color:transparent}
.sv-hero p{font-size:clamp(1rem,1.6vw,1.2rem);max-width:46ch;margin:0;color:oklch(95% .02 230)}
.sv-check{margin:clamp(20px,3vw,32px) auto 0;display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center;padding:18px 22px;border-radius:20px;background:linear-gradient(120deg,var(--sv-navy),oklch(32% .08 240));color:#fff}
.sv-check b{font:800 1.15rem Manrope,sans-serif}.sv-check span{color:oklch(88% .03 230)}.sv-check em{font-style:normal;margin-left:auto;font:800 1.3rem Manrope,sans-serif;color:var(--sv-coral)}
.sv-pills{display:flex;gap:8px;overflow-x:auto;padding:18px 0 6px;scrollbar-width:none;position:sticky;top:64px;z-index:5}
.sv-pill{flex:none;min-height:48px;padding:0 18px;border-radius:999px;border:1px solid oklch(80% .03 240);background:var(--sv-glass);backdrop-filter:blur(10px);font:600 15px Lexend,sans-serif;color:var(--sv-ink);cursor:pointer}
.sv-pill[aria-pressed=true]{background:var(--sv-navy);color:#fff;border-color:var(--sv-navy)}
.sv-sec{margin-top:clamp(24px,4vw,44px)}.sv-sec[hidden]{display:none}
.sv-band{position:relative;height:clamp(110px,16vw,170px);border-radius:22px;overflow:hidden;display:grid;align-items:end}
.sv-band img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.sv-band::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,oklch(18% .06 250/.85),oklch(18% .06 250/.15))}
.sv-band h2{position:relative;z-index:1;margin:0;padding:18px 22px;color:#fff;font:800 clamp(1.3rem,2.6vw,2rem) Manrope,sans-serif}
.sv-rail{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:16px;margin-top:16px}
.sv-card{border-radius:20px;overflow:hidden;background:#fff;box-shadow:0 1px 0 oklch(85% .02 240),0 12px 30px -18px oklch(30% .06 250/.45);display:flex;flex-direction:column;transition:transform .15s}
.sv-card:hover{transform:translateY(-3px)}
.sv-img{position:relative;aspect-ratio:16/8;overflow:hidden}
.sv-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.sv-img::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 25%,oklch(18% .06 250/.85))}
.sv-img h3{position:absolute;left:16px;right:16px;bottom:12px;z-index:1;margin:0;color:#fff;font:800 1.2rem/1.15 Manrope,sans-serif}
.sv-tag{position:absolute;top:12px;right:12px;z-index:1;padding:4px 10px;border-radius:999px;background:var(--sv-coral);color:#fff;font:600 12px Lexend,sans-serif}
.sv-body{padding:14px 16px 16px;display:grid;gap:6px;flex:1}
.sv-body p{margin:0}.sv-o{font-size:16px;color:var(--sv-ink)}.sv-who{font-size:14px;color:oklch(45% .04 245)}
.sv-price{margin-top:auto!important;padding-top:8px;font-size:15px;color:var(--sv-ink)}.sv-price b{color:oklch(48% .15 35)}
.sv-tool{font-size:12px;color:oklch(55% .03 245)}
.sv-note{margin:36px 0 8px;font-size:14px;color:oklch(45% .04 245);max-width:70ch}
@media (max-width:767px){.sv-rail{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;margin-inline:-16px;padding:0 16px 8px;scrollbar-width:none}.sv-card{flex:0 0 82%;scroll-snap-align:start}.sv-pills{top:56px}.sv-check em{margin-left:0}}
</style>"""
script = """<script>(function(){var ps=document.querySelectorAll('.sv-pill'),ss=document.querySelectorAll('.sv-sec');ps.forEach(function(p){p.addEventListener('click',function(){var f=p.dataset.f;ps.forEach(function(q){q.setAttribute('aria-pressed',q===p)});ss.forEach(function(s){s.hidden=f!=='all'&&s.dataset.s!==f});if(window.dimauTrack)window.dimauTrack('services_filter',{section:f})})})})();</script>"""
c = data["check"]["uk"]
main = f"""<main class="sv">
<section class="sv-hero"><img src="/media/hero.jpg" alt="" width="1600" height="900" fetchpriority="high"><div class="w"><h1>Your business, running on autopilot</h1><p>44 ready-made services. We set them up, run them and keep them working. You get the result, not another tool to learn.</p></div></section>
<div class="w">
<div class="sv-check"><b>Start with a business AI check</b><span>One session, a written plan of the three services that will save you the most.</span><em>{gbp(c)}</em></div>
<nav class="sv-pills" aria-label="Service groups">{pills}</nav>
{"".join(out)}
<p class="sv-note">Prices exclude VAT. Set-up is a one-off fee; the monthly fee covers hosting, updates and support. Services marked "On site" need equipment at your premises. Every service runs on open-source software, so your data stays yours.</p>
</div>
</main>"""
top = top.replace("</head>", style + "\n</head>", 1)
bottom = bottom.replace("</body>", script + "\n</body>", 1)
open(f"{repo}/services.html", "w", encoding="utf-8").write(top + main + bottom)
print("ok", len(top + main + bottom))
