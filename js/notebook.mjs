const {setText, setAttribute} = window.siteI18n;
const $ = selector => document.querySelector(selector);
const groups = [...document.querySelectorAll('[data-filter]')];
const query = $('input[type=search]');
const language = $('#language');
const savedOnly = $('#saved');
const key = 'charles-notebook-v1';
const saved = new Set();
const normalize = text => text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();
const rows = [...document.querySelectorAll('li[data-id]')].map(row => {
  const {id, group, languageOfWork} = row.dataset;
  const text = [...row.querySelectorAll('h2,.credit>*,.subject>*')].map(el => el.textContent).join(' ');
  return {row, id, group, languageOfWork, text:normalize(text), button:row.querySelector('[data-save]')};
});
try {
  const ids = JSON.parse(localStorage.getItem(key));
  if (Array.isArray(ids)) ids.forEach(id => saved.add(id));
} catch { /* A private window can still keep bookmarks in memory. */ }

function update() {
  const group = groups.find(btn => btn.dataset.filter === location.hash.slice(1)) || groups[0];
  for (const btn of groups) btn.setAttribute('aria-pressed',String(btn===group));
  const onlySaved = savedOnly.getAttribute('aria-pressed')==='true';
  const terms = normalize(query.value).split(' ');
  let count = 0;
  for (const item of rows) {
    const active = saved.has(item.id);
    item.row.hidden = (group!==groups[0] && group.dataset.filter!==item.group)
      || (language.value!=='any' && language.value!==item.languageOfWork)
      || (onlySaved && !active) || !terms.every(term=>item.text.includes(term));
    if (!item.row.hidden) count++;
    item.button.setAttribute('aria-pressed', String(active));
    setAttribute(item.button, 'aria-label', active?'archive.unsave':'archive.save');
  }
  setText($('#count'),count===1?'archive.single':'archive.count',{count});
  $('#empty').hidden = count>0;
  const noneSaved = onlySaved && !rows.some(({id})=>saved.has(id));
  setText($('#empty p'),noneSaved?'archive.noBookmarks':'archive.empty');
}
function choose(group) {
  const url = new URL(location.href);
  url.hash = group==='all' ? '' : group;
  history.replaceState(history.state,'',url);
  update();
}
for (const btn of groups) btn.onclick = () => choose(btn.dataset.filter);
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
  language.value='any';
  savedOnly.setAttribute('aria-pressed','false');
  query.value='';
  choose('all');
  query.focus();
};
query.addEventListener('input',update);
language.addEventListener('change',update);
window.addEventListener('hashchange',update);
window.addEventListener('pageshow',update);
document.addEventListener('keydown',e=>{
  if (e.key==='/' && !e.ctrlKey && !e.altKey && !e.metaKey && !e.isComposing && e.target!==query && e.target!==language) {
    e.preventDefault();
    query.focus();
  }
});
update();
