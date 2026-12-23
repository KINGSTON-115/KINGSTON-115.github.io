import { signature } from './charles-mark.mjs';
import { assetUrl } from './asset-url.mjs';
import { languagePicker } from './i18n-markup.mjs';
import { entries } from './notebook-data.mjs';
import { cases, assess } from '../js/retrieval-lab.mjs';
import { initialKd, pathFor, responsePoints, simulateResponse } from '../js/pid-response.mjs';

const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pair = ([zh,en], renderZh = esc) => `<span data-zh lang="zh-CN">${renderZh(zh)}</span><span data-en lang="en">${esc(en)}</span>`;
// Keep short phrases together when a Chinese title wraps at phone widths.
const heading = title => pair(title, text=>esc(text).replace(/^([^，]{1,10}，)([^，]{1,10})$/, '<span class="clause">$1</span><span class="clause">$2</span>'));
const ui = key => `<span data-i18n="archive.${key}"></span>`;
const icon = d => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const arrow = icon('M3 12h18m-7 -7 7 7-7 7');
const external = icon('M5 19 19 5M6 5h13v13');
const ribbon = icon('M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z');
const star = '<svg aria-hidden="true" width="20" height="26" viewBox="0 0 20 26"><path fill="currentColor" d="M10 0Q11 12 20 13Q11 14 10 26Q9 14 0 13Q9 12 10 0"/></svg>';
const repeat = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('');

// A red thread sews two facing pages into a hull. The mast rises from the fold.
const vessel = `<svg class="vessel" viewBox="0 0 400 320" aria-hidden="true">
  <defs>
    <linearGradient id="silk" x2="1" y2=".4"><stop stop-color="#d19556"/><stop offset=".52" stop-color="#fff2b9"/><stop offset="1" stop-color="#ffdf94"/></linearGradient>
    <linearGradient id="paper" x2="0" y2="1"><stop stop-color="#fff6cc"/><stop offset=".5" stop-color="#ebb575"/><stop offset="1" stop-color="#8d4130"/></linearGradient>
    <radialGradient id="gleam"><stop stop-color="#ffce69" stop-opacity=".7"/><stop offset="1" stop-color="#ffb548" stop-opacity="0"/></radialGradient>
    <g id="leaf">
      <path fill="#662e24" stroke="#ffc268" stroke-width="2" d="M200 247Q146 198 23 201L43 223Q133 221 200 260"/>
      <path fill="url(#paper)" d="M200 255Q154 216 43 218L20 182Q151 176 200 244"/>
      ${repeat(11,i=>`<path d="M200 ${253-i}Q153 ${214-i*3.7} ${42-i*2} ${217-i*3.5}" stroke="#803e2c" opacity=".72" fill="none"/>`)}
      <path fill="url(#silk)" stroke="#fff6c5" d="M200 244Q152 175 21 182Q83 169 138 188Q185 205 200 244"/>
      <path fill="url(#paper)" d="M200 244Q166 187 48 167Q169 174 200 244"/>
    </g>
  </defs>
  <ellipse cx="200" cy="253" rx="150" ry="10" fill="#081725" opacity=".62"/>
  <g stroke="#ffe7a3" fill="none" opacity=".78" class="wake"><path d="M7 247H75M24 250H102M244 249h115m-32 4h46M81 260h55M159 264h56m-35 4h39"/><ellipse cx="200" cy="252" rx="185" ry="9" stroke-width=".7"/></g>
  <g class="hull">
    <circle cx="200" cy="205" r="120" fill="url(#gleam)"/>
    <g class="sails">
    <path fill="none" stroke="#fac57a" stroke-width="2" d="M196 22V239"/>
    <path d="M196 25Q164 12 146 36T96 45Q132 60 153 42T196 34Z" fill="#e95533"/>
    <path d="M194 52Q125 112 73 196Q124 154 182 203Z" fill="url(#paper)" stroke="#ffecb0"/>
    <path d="M191 57Q158 135 181 202Q132 157 75 194Q151 142 191 57" fill="url(#silk)"/>
    <path d="M202 43Q247 86 353 181Q302 157 206 213Q244 135 202 43Z" fill="url(#silk)" stroke="#fff4cb" stroke-width="1.4"/>
    <path d="M202 43Q285 150 353 181Q305 155 206 213Q278 147 202 43" fill="url(#paper)"/>
    <g fill="none" stroke="#99562f" opacity=".72">
      <path d="M208 51Q289 144 343 176Q299 155 215 206M188 65Q130 120 81 188Q129 152 178 196"/>
      <path d="M235 167l22-25 18 10 11-14M257 142l-9-15"/>
      ${[[235,167],[257,142],[275,152],[286,138],[248,127]].map(([x,y])=>`<circle fill="#fff8d6" cx="${x}" cy="${y}" r="2.7"/>`).join('')}
    </g>
    </g>
    <use href="#leaf"/><use href="#leaf" transform="translate(400 0) scale(-1 1)"/>
    <path d="M198 246Q198 264 167 272Q145 279 139 292L135 284L121 287Q134 274 157 268T188 241Z" fill="#cf482c"/>
    <path d="M192 243Q186 265 159 270T130 284" stroke="#ffb66b" fill="none"/>
  </g>
</svg>`;

const range = (name, min, max, step, value) => `<label class="range">${name} <input type="range" min="${min}" max="${max}" step="${step}" value="${value}"><output>${value}</output></label>`;
function lab(kind) {
  const trial = simulateResponse(initialKd);
  const {rows, hits, risks} = assess(3,false);
  const content = kind === 'pid' ? `
    ${range('Kd',0,9,.1,initialKd)}
    <svg role="img" viewBox="0 0 520 292" aria-label="" data-i18n-aria-label="archive.chart">
      <path d="M48 19V252H495 M197 19V252 M346 19V252 M495 19V252" stroke="currentColor" opacity=".23" fill="none"/>
      <path d="M48 121H495" stroke="currentColor" stroke-dasharray="5 6"/>
      <path class="trace" d="${pathFor(responsePoints(trial.samples))}" fill="none" stroke="currentColor" stroke-width="3"/>
      <g fill="currentColor" font-size="16" text-anchor="middle"><text x="24" y="127">1</text><text x="48" y="278">0</text><text x="197" y="278">4</text><text x="346" y="278">8</text><text x="488" y="278">12 s</text></g>
    </svg>
    <div class="result">${ui('overshoot')} <b>${trial.overshoot.toFixed(1)}%</b> ${ui('settling')} <b>${trial.settlingTime} s</b></div>` : `
    ${range('K',1,3,1,3)}<label class="guard"><input type="checkbox"> ${ui('guard')}</label>
    <div class="rankings">${cases.map(({name},i)=>`<div>${pair(name)}<code>${rows[i]}</code></div>`).join('')}</div>
    <div class="key">${pair(['+ 正确依据　· 无关　! 不应出现','+ Relevant　· Irrelevant　! Ineligible'])}</div>
    <div class="result">${ui('hits')} <b>${hits} / 3</b> ${ui('risk')} <b>${risks} / 5</b></div>`;
  return `<section class="lab" data-lab="${kind}">${content}</section>`;
}
function block(b) {
  if(b.lab) return lab(b.lab);
  if(b.heading) return `<h2>${pair(b.heading)}</h2>`;
  if(b.formula) return `<pre class="formula">${esc(b.formula)}</pre>`;
  if(b.code) return `<div class="snippet"><div>${esc(b.file)}<button type="button" data-copy>${ui('copy')}</button></div><pre tabindex="0"><code>${esc(b.code)}</code></pre></div>`;
  return `<p>${pair(b)}</p>`;
}
const bookmark = id => `<button class="bookmark" data-save="${id}" aria-describedby="title-${id}" type="button" aria-label="" data-i18n-aria-label="archive.save" aria-pressed="false">${ribbon}</button>`;
function meta(entry) {
  const kind = entry.guide ? 'guide' : 'note';
  return `<div class="meta ${kind}">${ui(kind)}<i></i>${esc(entry.tag)}${entry.body.some(b=>b.lab)?`<em>${ui('interactive')}</em>`:''}</div>`;
}
function item(entry,i) {
  const {id,cover,title,lead,topic,guide,refs} = entry;
  return `<li data-id="${id}" data-topic="${topic}" data-kind="${guide?'guides':'note'}">
    <a href="#${id}" class="entry">
      <div class="plate"><img src="assets/notes-${cover}.webp" alt="" width="496" height="280" loading="${i<3?'eager':'lazy'}"><small>${String(i+1).padStart(2,'0')}</small></div>
      <div class="summary">${meta(entry)}<h3 id="title-${id}">${heading(title)}</h3><p>${pair(lead)}</p>${guide?`<small>${esc(refs[0].publication)}</small>`:''}</div>
      ${arrow}
    </a>${bookmark(id)}
  </li>`;
}
function references(entry) {
  return `<section class="sources"><h2>${ui(entry.guide?'source':'sources')}</h2>${entry.refs.map(ref=>`
    <a href="${esc(ref.url)}" target="_blank" rel="noopener noreferrer">
      <span><strong lang="en">${esc(ref.title)}</strong><small>${esc(ref.by)} · ${esc(ref.publication)}</small></span>
      <span>${ui('read')}${external}</span>
    </a>`).join('')}</section>`;
}
function page(entry) {
  const {id,cover,title,lead,original,guide,next,body} = entry;
  const related = entries.find(e=>e.id===next);
  const content = body.map(block);
  if (guide) content.unshift(references(entry));
  else content.push(references(entry));
  if (original) content.unshift(`<small>${ui('edition')} · ${esc(original)}</small>`);
  return `<article id="${id}">
    <div class="art" style="background-image:url('assets/${cover}.webp')"></div>
    <div class="paper">
      <div class="byline">${meta(entry)}${bookmark(id)}</div>
      <h1 tabindex="-1">${heading(title)}</h1><p class="lead">${pair(lead)}</p>
      ${content.join('\n      ')}
      <a class="next" href="#${next}"><small>${ui('more')}</small>${pair(related.title)}${arrow}</a>
    </div>
  </article>`;
}
export function notebookPage() {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="theme-color" content="#071521">
  <title data-i18n="archive.title"></title>
  <meta name="description" content="" data-i18n-content="archive.description">
  <link rel="canonical" href="https://kingston-115.github.io/articles.html">
  <meta property="og:title" content="" data-i18n-content="archive.title">
  <meta property="og:description" content="" data-i18n-content="archive.description">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://kingston-115.github.io/articles.html">
  <meta property="og:image" content="https://kingston-115.github.io/assets/notes-lake.webp">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/png" sizes="32x32" href="assets/charles-32.png">
  <link rel="icon" type="image/svg+xml" href="assets/charles.svg">
  <link rel="apple-touch-icon" href="assets/charles-touch.png">
  <link rel="stylesheet" href="${assetUrl('css/global.css')}">
  <link rel="stylesheet" href="${assetUrl('css/notebook.css')}">
  <script src="${assetUrl('js/i18n.min.js')}"></script>
  <script defer src="${assetUrl('js/notebook.min.js')}"></script>
  <noscript><style>.tools,.bookmark,[data-copy],.range,.guard{display:none}</style></noscript>
</head>
<body>
  <header><nav class="wrap">
    <a class="brand" href="./">${signature}</a>
    <a class="return" href="#catalog">${arrow}${ui('back')}</a>
    <a class="home" href="./">${arrow}<span data-i18n="common.home"></span></a>
    ${languagePicker()}
  </nav><div class="progress"></div></header>
  <main>
    <div class="shelf">
      <div class="hero">
        <div class="scene" aria-hidden="true">${vessel}
          <svg class="birds" viewBox="0 0 160 72"><g fill="#fff2bd"><path id="gull" d="M0 0Q10 -3 16 4Q23 -6 35 -5Q21 -1 16 9Q9 2 0 0"/><use href="#gull" transform="translate(19 25) scale(.64)"/><use href="#gull" transform="translate(61 34) scale(.84)"/><use href="#gull" transform="translate(92 5) scale(.43)"/><use href="#gull" transform="translate(97 47) scale(.5)"/></g></svg>
        </div>
        <div class="wrap introduction">
          <div class="kicker">${star} <span data-zh>FIELD NOTES</span><span data-en>CHARLES · JOURNAL</span></div>
          <h1 data-i18n="archive.heading"></h1>
          <p data-i18n="archive.intro"></p>
          <a class="browse" href="#catalog">${ui('open')}${arrow}</a>
        </div>
      </div>
      <section class="wrap" id="catalog">
        <div class="bar"><h2>${star}${ui('index')}<small aria-live="polite" id="count">${entries.length}</small></h2>
          <label class="search tools">${icon('M18 10a8 8 0 1 0 -16 0 8 8 0 0 0 16 0Zm-2.4 5.6L22 22')}<input type="search" placeholder="" data-i18n-placeholder="archive.placeholder" aria-label="" data-i18n-aria-label="archive.search" aria-keyshortcuts="/"><kbd>/</kbd></label>
        </div>
        <div class="filters tools" role="group" aria-label="" data-i18n-aria-label="archive.filter">${['all','ai','software','embedded','guides','saved'].map(k=>`<button type="button" data-filter="${k}" aria-pressed="${k==='all'}">${k==='saved'?ribbon:''}${ui(k)}</button>`).join('')}</div>
        <p class="temporary" role="status" data-i18n="archive.temporary" hidden></p>
        <ol>${entries.map(item).join('\n        ')}</ol>
        <div id="empty" hidden><p></p><button type="button">${ui('reset')}</button></div>
      </section>
    </div>
    ${entries.map(page).join('\n    ')}
  </main>
  <footer class="wrap"><a class="brand" href="./">${signature}</a><a href="mailto:charlesleon115@gmail.com">charlesleon115@gmail.com</a><a href="https://t.me/charlesleon115">@charlesleon115</a></footer>
</body>
</html>
`;
}
