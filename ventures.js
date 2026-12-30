const byId = id => document.getElementById(id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const currency = new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',maximumFractionDigits:0});
const money = n => currency.format(n);
const fields = {
  debt:[['debt','Total debt',1000,50000,500,8500],['apr','Average interest (APR)',0,35,1,19],['payment','Monthly payment',100,1500,25,300]],
  home:[['price','Property price',100000,600000,5000,250000],['savings','Current savings',0,100000,1000,10000],['monthly','Monthly savings',100,2500,50,500],['advance','FHTB advance (optional)',0,25000,500,0]]
};
const inputs = Object.fromEntries(Object.values(fields).flat().map(([key,,,,,value]) => [key,value]));

const storageKey = 'ventures.plan.v1';
// A calculator page (/debt-free-date, /forces-help-to-buy-deposit) fixes the mode with data-lock on #planner.
const locked = byId('planner')?.dataset.lock;
let mode = 'debt';
// Usage events (Ops visit script, window.dimauTrack). Names and choices only: never an amount, rate or anything typed.
const page = locked || 'home';
function track(name, props) {
  try { window.dimauTrack?.(name, Object.assign({page, mode}, props)); } catch { /* tracking is optional */ }
}
const adjusted = new Set();
// Set text/href only where the element exists: the calculator pages do not carry every home-page card.
const setText = (id, text) => { const el = byId(id); if (el) el.textContent = text; };
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  for (const [key,,min,max,step] of Object.values(fields).flat()) {
    const n = saved?.inputs?.[key];
    if (Number.isInteger(n) && n >= min && n <= max && (n-min)%step === 0) inputs[key] = n;
  }
  if (saved?.mode === 'home') mode = 'home';
  if (locked === 'debt' || locked === 'home') mode = locked;
} catch { /* Browser storage is optional. */ }
function savePlan() {
  try { localStorage.setItem(storageKey, JSON.stringify({mode, inputs})); } catch { /* Session only. */ }
}
function payoff(debt, apr, payment) {
  // Match My Debt Calculator’s monthly approximation and half-penny tolerance.
  const rate = apr/100/12;
  const balances = [debt];
  let balance = debt, interest = 0;
  while (balance > 0.005) {
    if (balances.length > 600) return null;
    const charge = balance*rate;
    const instalment = payment ?? Math.max(100,balance*.03);
    if (instalment <= charge) return null;
    balance = Math.max(0,balance+charge-instalment);
    balances.push(balance);
    interest += charge;
  }
  return {balances, months:balances.length-1, interest};
}
function monthAfter(months) {
  const today = new Date();
  return new Date(today.getFullYear(),today.getMonth()+months,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'});
}
function chartLine(id, points, duration, amount) {
if (id === 'plan-line') {
    byId('forecast').hidden = false;
    const end = points[points.length - 1];
    const marker = byId('plan-point');
    marker.setAttribute('visibility', end ? 'visible' : 'hidden');
    if (end) {
      const x = 1 + 398 * end[0] / Math.max(1, duration);
      marker.setAttribute('x1', x);
      marker.setAttribute('x2', x);
    }
    byId('graph-high').textContent = money(amount);
    byId('graph-end').textContent = duration ? duration + (duration === 1 ? ' month' : ' months') : '';
  }
  byId(id).setAttribute('d', points.map(([m,b],i) =>
    (i ? 'L' : 'M')+(1+398*m/Math.max(1,duration)).toFixed(2)+' '+(58-56*b/amount).toFixed(2)
  ).join(' '));
}
function toolUrl(type) {
  if (type === 'debt') {
    const figures = new URLSearchParams({'ventures-debt':inputs.debt, apr:inputs.apr, payment:inputs.payment});
    return 'https://mydebtcalculator.app/#'+figures;
  }
  // The FHTB import dialog lets the visitor keep an existing comparison.
  const comparison = {v:1,s:[inputs.advance,0,0,0,0],p:[
    ['Ventures estimate',inputs.price,inputs.savings,0,25,10,0,0,'']
  ]};
  const fragment = btoa(JSON.stringify(comparison)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  return 'https://fhtbcalculator.co.uk/#plan='+fragment;
}
function result(metric,estimate,compare,summary,legend,assumptions) {
  byId('graph-date').textContent = estimate;
  byId('graph-label').textContent = metric;
  for (const [id,text] of Object.entries({metric,estimate,compare,summary,legend,assumptions})) byId(id).textContent = text;
}
function updatePlan() {
  const {debt,apr,payment,price,savings,monthly,advance} = inputs;
  if (mode === 'debt') {
    const baseline = payoff(debt,apr,null), plan = payoff(debt,apr,payment);
    updateReminder(plan?.months);
    const duration = Math.max(baseline?.months ?? 0,plan?.months ?? 0);
    for (const [id,series] of [['base-line',baseline],['plan-line',plan]]) {
      chartLine(id,(series?.balances ?? []).map((b,i)=>[i,b]),duration,debt);
    }
    let comparison = plan ? 'The baseline runs beyond 50 years.' :
      payment <= debt*apr/1200 ? 'The payment does not cover the interest.' : 'This plan runs beyond 50 years.';
    if (plan && baseline) {
      const difference = baseline.interest-plan.interest;
      const months = baseline.months-plan.months;
      comparison = Math.abs(difference)<.5 ? 'Same interest as baseline' : difference > 0 ? 'Save '+money(difference)+' in interest' : money(-difference)+' more interest';
      if (months) comparison += ' · '+Math.abs(months)+' months '+(months > 0 ? 'sooner' : 'later');
    }
    result('Estimated debt-free date',plan ? monthAfter(plan.months) : 'Increase the payment',comparison,
      plan ? money(plan.interest)+' total interest over '+plan.months+' months.' : '',
      (baseline ? 'Baseline (dashed) · '+baseline.months+' months' : 'Baseline beyond 50 years')+'\nYour plan · '+(plan ? plan.months+' months' : 'no payoff within 50 years'),
      'Like My Debt Calculator, we estimate the monthly rate as APR ÷ 100 ÷ 12. The first payment is next month. We show up to 50 years. Each month we add opening balance × monthly rate, then subtract the payment, limited to the amount owed. Baseline pays the greater of £100 or 3% of that month’s opening balance. Your plan pays the chosen amount. Assumes fixed APR, no fees and no new borrowing.');
  } else {
    const target = price*.1, gap = Math.max(0,target-savings-advance), months = Math.ceil(gap/monthly);
    updateReminder(months);
    const points = Array.from({length:months+1},(_,i)=>[i,Math.min(target,savings+advance+i*monthly)]);
    chartLine('base-line',[[0,target],[Math.max(months,1),target]],months,target);
    chartLine('plan-line',points,months,target);
    result('Estimated 10% deposit date',months ? monthAfter(months) : 'Deposit ready',
      money(gap)+' left to save',money(savings)+' saved'+(advance ? ' + '+money(advance)+' repayable advance' : '')+' towards '+money(target)+'.',
      'Deposit target (dashed)\nYour savings · '+months+' months',
      'Target = property price × 10%. Months = remaining deposit after savings and any advance divided by monthly contributions, rounded up. Assumes fixed price, constant contributions and no interest. Buying costs are excluded. The optional Forces Help to Buy advance is an interest-free loan for eligible personnel of up to half their salary, capped at £25,000. Check eligibility before including it.');
  }
  byId('debt-help').hidden = mode !== 'debt';
  byId('home-help').hidden = mode !== 'home';
  byId('full-plan').textContent = mode === 'debt' ? 'Open My Debt Calculator →' : 'Explore Forces Help to Buy →';
  byId('full-plan').href = toolUrl(mode);
  byId('debt-transfer').hidden = mode !== 'debt';
  byId('home-transfer').hidden = mode !== 'home';
  if (byId('home-card')) byId('home-card').href = toolUrl('home');
  if (byId('debt-card')) byId('debt-card').href = toolUrl('debt');
  setText('home-preview', money(price*.1)+' deposit target →');
  setText('debt-preview', money(debt)+' to repay →');
  setText('monthly-preview', money(mode === 'debt' ? payment : monthly)+' per month →');
  for (const button of byId('presets').children) button.setAttribute('aria-pressed',String(+button.value === inputs[fields[mode][0][0]]));
}
function showFields() {
  const host = byId('sliders'), presets = byId('presets');
  host.replaceChildren();
  presets.replaceChildren();
  presets.setAttribute('aria-label',mode === 'debt' ? 'Debt presets' : 'Property price presets');
  for (const [pick,amount] of (mode === 'debt' ? [5000,10000,25000] : [150000,250000,400000]).entries()) {
    const button = document.createElement('button');
    button.textContent = '£'+amount/1000+'k';
    button.value = amount;
    button.onclick = () => {
      const slider = byId('plan-'+fields[mode][0][0]);
      slider.value = amount;
      slider.dispatchEvent(new Event('input'));
      track('planner_preset',{pick:pick+1});
    };
    presets.append(button);
  }
  for (const [key,title,min,max,step] of fields[mode]) {
    const input = document.createElement('input'), label = document.createElement('label'), output = document.createElement('output');
    Object.assign(input,{id:'plan-'+key,type:'range',min,max,step,value:inputs[key]});
    label.htmlFor = input.id; label.textContent = title;
    output.setAttribute('aria-hidden','true');
    function display() {
      output.textContent = key==='apr' ? inputs[key]+'%' : money(inputs[key]);
      input.setAttribute('aria-valuetext',output.textContent);
    }
    input.addEventListener('input',() => {inputs[key]=input.valueAsNumber;display();updatePlan();savePlan();});
    // Once per field per page view, when a person lets go of the slider (not on every step).
    input.addEventListener('change',() => {if (!adjusted.has(mode+key)) {adjusted.add(mode+key);track('planner_adjust',{field:key});}});
    display();label.append(output);host.append(label,input);
  }
  document.querySelectorAll('[data-mode]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.mode===mode)));
  updatePlan();
}
document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click',() => {
  if (mode === button.dataset.mode) return;
  mode=button.dataset.mode;showFields();savePlan();track('planner_mode');
}));
if (locked) document.querySelector('#planner .modes')?.setAttribute('hidden','');
// Hand-offs to the full calculators (figures travel in the link's # part, which is never sent to us or logged).
for (const [id,to,from] of [['full-plan',null,'planner'],['home-card','fhtb','card'],['debt-card','debt','card']]) {
  byId(id)?.addEventListener('click',() => track('planner_handoff',{to:to || (mode === 'debt' ? 'debt' : 'fhtb'),from}));
}
byId('mail-note')?.addEventListener('click',() => track('planner_note',{via:'email'}));
byId('wa-note')?.addEventListener('click',() => track('planner_note',{via:'whatsapp'}));
byId('download-plan').addEventListener('click',() => {
  const now = new Date();
  const first = new Date(now.getFullYear(),now.getMonth()+1,1);
  const start = first.getFullYear()+'-'+String(first.getMonth()+1).padStart(2,'0');
  const plan = {debts:[{name:'Ventures balance',bal:inputs.debt,apr:inputs.apr,min:0}],
    budget:inputs.payment,method:'avalanche',start,example:false,currency:'GBP'};
  const blob = new Blob([JSON.stringify({app:'MyDebtCalculator',version:1,plan})],{type:'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'ventures-debt-plan.json';
  link.click();
  track('planner_download');
  try { window.dimauGoal?.('download_complete'); } catch { /* optional */ }
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
});
// Calendar and draft notes deliberately omit the goal, balance, salary and plan URL.
function updateReminder(months) {
  const now = new Date();
  const due = new Date(now.getFullYear(), now.getMonth() + (months || 1), 1);
  const date = due.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
  const back = 'https://dimauventures.com'+(locked ? location.pathname : '/')+'#sandbox';
  const note = 'Review my plan on '+date+' at '+back;
  byId('reminder-when').textContent = (months ? 'Estimated milestone month' : 'Next check-in')+' · '+date;
  byId('mail-note').href = 'mailto:?subject=Plan%20check-in&body='+encodeURIComponent(note);
  byId('wa-note').href = 'https://wa.me/?text='+encodeURIComponent(note);
  byId('calendar').onclick = () => {
    const day = String(due.getFullYear())+String(due.getMonth()+1).padStart(2,'0')+'01';
    const stamp = new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
    const event = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Dimau Ventures//Planner//EN',
      'BEGIN:VEVENT','UID:review-'+day+'@dimauventures.com','DTSTAMP:'+stamp,
      'DTSTART:'+day+'T090000','DURATION:PT15M','SUMMARY:Review my plan',
      'URL:'+back,'BEGIN:VALARM','TRIGGER:PT0M',
      'ACTION:DISPLAY','DESCRIPTION:Review my plan','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([event],{type:'text/calendar;charset=utf-8'}));
    link.download = 'plan-review.ics';
    link.click();
    track('planner_calendar');
    try { window.dimauGoal?.('export_complete'); } catch { /* optional */ }
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
}
byId('snapshot').addEventListener('click',() => {track('planner_print');window.print();});
showFields();
byId('planner').hidden = false;
/* 13 Dec 2026: the owner's approved "Discover" deck (dimau-deck.js), first on the page. Real Midjourney photos, all 1200x800, so the card shape is the photo shape and nothing is cropped. */
(function(){
  const el = byId('dv-deck');
  if (!el || !window.DimauDeck) return;
  const deck = window.DimauDeck.mount(el, [
    {title:'Two minutes, any phone', sub:'Plain answers on the way to work.', src:'/media/mj/commute.webp', alt:'A young man checking his phone on a train', href:'#sandbox', track:'home-deck-planner'},
    {title:'Yours to keep', sub:'No sign-up. Your figures stay on your device.', src:'/media/mj/paperwork.webp', alt:'An older woman and a young man going through paperwork together at a table', href:'/trust', track:'home-deck-trust'},
    /* 19 Dec 2026: the four app cards shared with the dimau-fintech.com and dimaugroup.com decks, same names and lines.
       20 Dec 2026: the older FHTB and debt cards went to the same two sites, so they were dropped. */
    {title:'FHTB Calculator', sub:'UK Forces: plan a home with Forces Help to Buy, in plain English.', src:'/media/apps/fhtb.webp', alt:'A soldier in uniform and his partner holding the keys outside a brick house', href:'https://fhtbcalculator.co.uk/', track:'home-deck-app-fhtb'},
    {title:'My Debt Calculator', sub:'See your debt-free date and compare ways to clear what you owe.', src:'/media/apps/mydebt.webp', alt:'A couple at their kitchen table with bills, a laptop and a calculator', href:'https://mydebtcalculator.app/', track:'home-deck-app-debt'},
    {title:'Dimau Ventures', sub:'Our UK company: free calculators for debt and buying a home.', src:'/media/apps/ventures.webp', alt:'Two people walking up a bright path towards a city skyline', href:'/about', track:'home-deck-app-ventures'},
    {title:'Dimau Group', sub:'The Fiji company behind these apps for money, homes, transport and learning.', src:'/media/apps/group.webp', alt:'Vanua Levu, Fiji, seen from space', href:'https://dimaugroup.com/', track:'home-deck-app-group'}
  ], {storyRing:true, hoverPeek:false, label: "Dimau Ventures tools"});
  const films = ['planner','clear','maze','debt','transition','bridge'];
  const lines = ["Got two minutes? Try the planner on your phone.","Your figures stay on your device. No sign-up needed.","See how Forces Help to Buy could support your deposit.","Compare repayments and see when you could be debt free.","Dimau Ventures builds free calculators for UK households.","Explore Dimau Group’s apps for travel and learning in Fiji."];
  const cards = el.querySelectorAll('.dd-card');
  const controls = document.createElement('div');
  controls.className = 'film-tools';
  controls.innerHTML = '<button type="button">Hear narration</button><button type="button">Pause stories</button>';
  el.before(controls);
  const [sound, play] = controls.children;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches, visible = false, current = -1, timer, generation = 0;
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.setAttribute('aria-hidden','true');
  video.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none';
  const caption = document.createElement('p');
  caption.className = 'ring-caption';
  el.after(caption);
  function showLine() {
    caption.textContent = lines[deck.index];
    cards.forEach(card => card.style.removeProperty('--played'));
  }
  showLine();
  el.addEventListener('dd:change', showLine);
  function drawProgress() {
    if (current >= 0 && video.duration && !video.hidden) {
      cards[current].style.setProperty('--played', (360 * video.currentTime / video.duration) + 'deg');
    }
  }
  video.addEventListener('timeupdate', drawProgress);
  const running = () => visible && !document.hidden && !paused;
  function advance() {
    if (running()) deck.go(current + 1);
  }
  function update() {
    const id = ++generation;
    clearTimeout(timer);
    play.textContent = paused ? 'Play stories' : 'Pause stories';
    sound.textContent = video.muted ? 'Hear narration' : 'Mute narration';
    if (!running()) { video.pause(); if (current !== deck.index) video.hidden = true; return; }
    if (current !== deck.index) {
      current = deck.index;
      video.pause();
      video.hidden = true;
      cards[current].querySelector('img').after(video);
      video.src = '/media/stories/' + films[current] + '.mp4';
      cards[current].querySelector('small').textContent = lines[current];
    }
    timer = setTimeout(advance, 14000);
    video.play().catch(error => {
      if (generation !== id || !running()) return;
      if (error.name === 'NotAllowedError') {
        if (!video.muted) video.muted = true;
        else paused = true;
        update();
      } else {
        video.hidden = true;
        clearTimeout(timer);
        timer = setTimeout(advance, 5500);
      }
    });
  }
  video.onplaying = () => { video.hidden = false; };
  video.onended = advance;
  play.onclick = () => { paused = !paused; update(); };
  sound.onclick = () => {
    video.muted = !video.muted;
    if (!video.muted) {
      paused = false;
      if (video.readyState) video.currentTime = 0;
    }
    update();
  };
  el.addEventListener('dd:change', update);
  document.addEventListener('visibilitychange', update);
  motion.addListener(e => { paused = e.matches; update(); });
  new IntersectionObserver(entries => {
    visible = entries[entries.length-1].isIntersecting;
    update();
  }, {threshold:0.15}).observe(el);
  update();
})();
