import { assess } from './retrieval-lab.mjs';
import { pathFor, responsePoints, simulateResponse } from './pid-response.mjs';

const {t, setText, setAttribute} = window.siteI18n;
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const search = $('input[type=search]');
const normalize = text => text.normalize('NFKC').toLowerCase().replace(/\s+/g,' ');
const index = all('[data-id]').map(row => {
  const article = document.getElementById(row.dataset.id);
  const text = [...article.querySelectorAll('h1,h2,p,strong,small,pre,.meta')].map(el=>el.textContent).join(' ');
  const topic = $(`[data-filter="${row.dataset.topic}"]`);
  return {row, terms:normalize([text, row.textContent, row.dataset.topic, topic.textContent].join(' '))};
});
let filter = 'all';
const storage = 'charles-notebook-v1';
const saved = new Set();
try {
  const stored = JSON.parse(localStorage.getItem(storage));
  if (Array.isArray(stored)) stored.forEach(id => saved.add(id));
} catch { /* Still usable in a private session. */ }

function update() {
  const words = normalize(search.value).trim().split(' ');
  let count = 0;
  for (const {row,terms} of index) {
    const {id,topic,kind} = row.dataset;
    const match = filter==='all' || filter===topic || filter===kind || (filter==='saved' && saved.has(id));
    row.hidden = !match || !words.every(word=>terms.includes(word));
    if (!row.hidden) count++;
  }
  for (const button of all('[data-filter]')) button.setAttribute('aria-pressed',String(button.dataset.filter===filter));
  for (const button of all('[data-save]')) {
    const active = saved.has(button.dataset.save);
    button.setAttribute('aria-pressed',String(active));
    setAttribute(button,'aria-label',active?'archive.unsave':'archive.save');
  }
  $('#count').textContent = count;
  $('#empty').hidden = count > 0;
  setText($('#empty p'),filter==='saved' && !saved.size?'archive.noBookmarks':'archive.empty');
}
search.addEventListener('input',update);
for (const button of all('[data-filter]')) button.onclick=()=>{ filter=button.dataset.filter; update(); };
$('#empty button').onclick=()=>{ filter='all'; search.value=''; update(); search.focus(); };
for (const button of all('[data-save]')) button.onclick=()=>{
  const id=button.dataset.save;
  if (saved.has(id)) saved.delete(id); else saved.add(id);
  try { localStorage.setItem(storage,JSON.stringify([...saved])); }
  catch { $('.temporary').hidden=false; }
  update();
};
for (const button of all('[data-copy]')) {
  const code=button.closest('.snippet').querySelector('code');
  let timer;
  button.onclick=async()=>{
    try { await navigator.clipboard.writeText(code.textContent); setText(button,'archive.copied'); }
    catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      setText(button,'archive.copyFailed');
    }
    clearTimeout(timer);
    timer=setTimeout(()=>setText(button,'archive.copy'),2200);
  };
}
for (const element of all('[data-lab]')) {
  const slider=element.querySelector('[type=range]');
  const [a,b]=element.querySelectorAll('.result b');
  function draw() {
    const value=slider.valueAsNumber;
    element.querySelector('output').value=slider.value;
    if (element.dataset.lab==='pid') {
      const trial=simulateResponse(value);
      element.querySelector('.trace').setAttribute('d',pathFor(responsePoints(trial.samples)));
      a.textContent=trial.overshoot.toFixed(1)+'%';
      b.textContent=trial.settlingTime===null?'> 12 s':(Math.round(trial.settlingTime*100)/100).toFixed(2)+' s';
    } else {
      const {rows,hits,risks}=assess(value,element.querySelector('[type=checkbox]').checked);
      element.querySelectorAll('code').forEach((code,i)=>{
        code.replaceChildren(...Array.from(rows[i],mark=>{
          const span=document.createElement('span');
          span.textContent=span.dataset.mark=mark;
          return span;
        }));
      });
      a.textContent=hits+' / 3';
      b.textContent=risks+' / 5';
    }
  }
  element.addEventListener('input',draw);
  draw();
}

// Native fragments make each article linkable. Remember the row, not a page
// number, so returning after a language change also works with new line wraps.
let returnTo, offset;
for (const link of all('.entry')) link.addEventListener('click',event=>{
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  returnTo=link;
  offset=link.getBoundingClientRect().top;
});
let reading;
const progress=$('.progress');
function position() {
  const end=document.documentElement.scrollHeight-innerHeight;
  progress.style.setProperty('--read',reading && end>0 ? Math.min(1,Math.max(0,scrollY/end)) : 0);
}
function title() {
  document.title=reading ? reading.querySelector(window.siteI18n.language==='zh'?'h1 [data-zh]':'h1 [data-en]').textContent+' · '+t('archive.heading') : t('archive.title');
}
function route() {
  const previous=reading;
  // During deferred script execution the browser may not have matched :target yet.
  const target=document.getElementById(location.hash.slice(1));
  reading=target?.matches('article') ? target : null;
  title();
  if (reading) {
    scrollTo({top:0,behavior:'instant'});
    reading.querySelector('h1').focus({preventScroll:true});
  } else if (previous && returnTo && !returnTo.closest('li').hidden) {
    scrollBy({top:returnTo.getBoundingClientRect().top-offset,behavior:'instant'});
    returnTo.focus({preventScroll:true});
  } else if (target?.id==='catalog') {
    target.scrollIntoView();
  }
  position();
}
// A second press on the same hash does not emit hashchange.
$('.browse').onclick=()=>{ if (location.hash==='#catalog') $('#catalog').scrollIntoView(); };
window.addEventListener('site:languagechange',()=>{ title();position(); });
window.addEventListener('hashchange',route);
window.addEventListener('scroll',position,{passive:true});
window.addEventListener('resize',position);
document.addEventListener('keydown',event=>{
  if(event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
  if (event.key==='/' && !reading && event.target!==search) { event.preventDefault();search.focus(); }
  if (event.key==='Escape' && reading) $('.return').click();
});
update();
route();
