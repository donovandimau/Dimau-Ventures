(() => {
  const panel = document.querySelector('.folio-path');
  if (!panel) return;
  const body = panel.querySelector('div');
  const main = panel.closest('main') || document.getElementById('main');
  if (!main || !body) { panel.hidden=true; return; }
  let targets = [...main.querySelectorAll('h2')];
  if (targets.length < 2) targets = [...main.querySelectorAll('h1,h2,h3,section[id],article')];
  if (targets.length < 2) targets = [...main.querySelectorAll('p')].filter(p => p.innerText.length > 28).slice(0,5);
  const items = targets.map(el => ({
    el, text: el.innerText.trim().split('\n')[0].slice(0,125)
  })).filter(row => row.text).slice(0,9);
  if (items.length < 2) {
    body.textContent = document.title.split(' — ')[0];
    return;
  }
  panel.setAttribute('role','navigation');
  panel.setAttribute('aria-label','On this page');
  const title = document.createElement('strong');
  title.textContent = document.title.split(' — ')[0];
  const strip = document.createElement('div');
  strip.className = 'chapter-buttons';
  const summary = document.createElement('output');
  const jump = document.createElement('button');
  jump.className = 'chapter-go';
  jump.type = 'button';
  jump.textContent = 'Read this section ↓';
  const buttons = items.map(({text},index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = String(index + 1);
    button.setAttribute('aria-label',(index + 1) + '. ' + text);
    button.addEventListener('click', () => select(index));
    strip.append(button);
    return button;
  });
  function select(index) {
    const {el,text} = items[index];
    buttons.forEach((btn,i) => btn.setAttribute('aria-pressed',String(index === i)));
    summary.textContent = text;
    jump.onclick = () => {
      if (!el.hasAttribute('tabindex')) {
        el.tabIndex = -1;
        el.addEventListener('blur',()=>el.removeAttribute('tabindex'),{once:true});
      }
      el.focus({preventScroll:true});
      el.scrollIntoView({block:'center'});
    };
  }
  body.append(title,strip,summary,jump);
  select(0);
})();