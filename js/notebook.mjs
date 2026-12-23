const {setText, setAttribute} = window.siteI18n;
const $ = selector => document.querySelector(selector);
const groups = [...document.querySelectorAll('[data-filter]')];
const query = $('input[type=search]');
const languages = [...document.querySelectorAll('[data-read]')];
const list = $('ol');
const savedOnly = $('#saved');
const key = 'charles-notebook-v1';
const saved = new Set();
const normalize = text => text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();
const rows = [...document.querySelectorAll('li[data-id]')].map(row => {
  const {id, group, languageOfWork} = row.dataset;
  const text = [...row.querySelectorAll('h2,.credit>*,.subject>*')].map(el => el.textContent).join(' ');
  return {row, id, group, languageOfWork, text:normalize(text), ordinal: row.querySelector('.ordinal'), button:row.querySelector('[data-save]')};
});
try {
  const ids = JSON.parse(localStorage.getItem(key));
  if (Array.isArray(ids)) ids.forEach(id => saved.add(id));
} catch { /* A private window can still keep bookmarks in memory. */ }

// Static markup is Chinese first. Keep the DOM and keyboard order in sync when the UI changes.
let firstLanguage = 'zh';
function update() {
  const preferred = window.siteI18n.language;
  if (preferred !== firstLanguage) {
    firstLanguage = preferred;
    rows.sort((a,b) => Number(b.languageOfWork===preferred) - Number(a.languageOfWork===preferred));
    list.append(...rows.map(item=>item.row));
  }
  const group = groups.find(btn => btn.dataset.filter === location.hash.slice(1)) || groups[0];
  for (const btn of groups) btn.setAttribute('aria-pressed',String(btn===group));
  const read = new URLSearchParams(location.search).get('read');
  const language = languages.find(btn => btn.dataset.read===read) || languages[0];
  const onlySaved = savedOnly.getAttribute('aria-pressed')==='true';
  const terms = normalize(query.value).split(' ');
  const totals = {zh:0, en:0};
  let count = 0;
  for (const item of rows) {
    const active = saved.has(item.id);
    const matches = (group===groups[0] || group.dataset.filter===item.group)
      && (!onlySaved || active) && terms.every(term=>item.text.includes(term));
    if (matches) totals[item.languageOfWork]++;
    item.row.hidden = !matches || (language!==languages[0] && language.dataset.read!==item.languageOfWork);
    if (!item.row.hidden) item.ordinal.textContent = String(++count).padStart(2,'0');
    item.button.setAttribute('aria-pressed', String(active));
    setAttribute(item.button, 'aria-label', active?'archive.unsave':'archive.save');
  }
  for (const btn of languages) {
    btn.setAttribute('aria-pressed',String(btn===language));
    const tally = btn.querySelector('small');
    if (tally) tally.textContent = totals[btn.dataset.read];
  }
  setText($('#count'),count===1?'archive.single':'archive.count',{count});
  $('#empty').hidden = count>0;
  const noneSaved = onlySaved && !rows.some(({id})=>saved.has(id));
  setText($('#empty p'),noneSaved?'archive.noBookmarks':'archive.empty');
}
function choose({group, read}) {
  const url = new URL(location.href);
  if (group) url.hash = group==='all' ? '' : group;
  if (read==='any') url.searchParams.delete('read');
  else if (read) url.searchParams.set('read',read);
  history.replaceState(history.state,'',url);
  update();
}
for (const btn of groups) btn.onclick = () => choose({group:btn.dataset.filter});
for (const btn of languages) btn.onclick = () => choose({read:btn.dataset.read});
for (const {id,button} of rows) button.onclick = () => {
  if (saved.has(id)) saved.delete(id); else saved.add(id);
  try { localStorage.setItem(key,JSON.stringify([...saved])); }
  catch { $('.temporary').hidden=false; }
  update();
};
savedOnly.onclick=()=>{
  savedOnly.setAttribute('aria-pressed', String(savedOnly.getAttribute('aria-pressed')!=='true'));
  update();
};
$('#empty button').onclick=()=>{
  savedOnly.setAttribute('aria-pressed','false');
  query.value='';
  choose({group:'all', read:'any'});
  query.focus();
};
query.addEventListener('input',update);
window.addEventListener('site:languagechange',update);
window.addEventListener('hashchange',update);
window.addEventListener('pageshow',update);
document.addEventListener('keydown',e=>{
  if (e.key==='/' && !e.ctrlKey && !e.altKey && !e.metaKey && !e.isComposing && e.target!==query) {
    e.preventDefault();
    query.focus();
  }
});
update();
