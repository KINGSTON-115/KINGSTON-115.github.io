import { signature } from './charles-mark.mjs';
import { assetUrl } from './asset-url.mjs';
import { languagePicker } from './i18n-markup.mjs';
import { entries } from './notebook-data.mjs';

const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// Keep short Chinese clauses with their punctuation when a heading spans two lines.
const formatTitle = title => esc(title).replace(/[\p{Script=Han}]{2,10}[，：]/gu,'<span>$&</span>');
const ui = key => `<span data-i18n="archive.${key}"></span>`;
const icon = d => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const original = icon('M5 19 19 5M6 5h13v13');
const bookmark = icon('M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z');

function row({id,group,language,date,title,author,publisher,topic,url}, index) {
  if (!/^[a-z0-9-]+$/.test(id) || new URL(url).protocol!=='https:') throw new Error('Invalid reading list record: '+id);
  return `<li data-id="${id}" data-group="${group}" data-language-of-work="${language}">
      <a class="entry" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-describedby="external">
        <span class="ordinal" aria-hidden="true">${String(index+1).padStart(2,'0')}</span>
        <div class="work">
          <h2 id="title-${id}" lang="${language==='zh'?'zh-CN':'en'}">${formatTitle(title)}&nbsp;${original}</h2>
          <div class="credit"><span>${esc(author)}</span><span class="publication"><cite>${esc(publisher)}</cite> <time datetime="${date}">${date.replace('-','.')}</time></span></div>
        </div>
        <div class="subject"><span lang="zh-CN">${esc(topic[0])}</span><span lang="en">${esc(topic[1])}</span><small>${language==='zh'?'中文':'EN'}</small></div>
      </a>
      <button type="button" data-save="${id}" aria-describedby="title-${id}" aria-label="" data-i18n-aria-label="archive.save" aria-pressed="false">${bookmark}</button>
    </li>`;
}

export function notebookPage() {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="theme-color" content="#f7f5ef">
  <title data-i18n="archive.title"></title>
  <meta name="description" content="" data-i18n-content="archive.description">
  <link rel="canonical" href="https://kingston-115.github.io/articles.html">
  <meta property="og:title" content="" data-i18n-content="archive.title">
  <meta property="og:description" content="" data-i18n-content="archive.description">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://kingston-115.github.io/articles.html">
  <link rel="icon" type="image/png" sizes="32x32" href="assets/charles-32.png">
  <link rel="icon" type="image/svg+xml" href="assets/charles.svg">
  <link rel="apple-touch-icon" href="assets/charles-touch.png">
  <link rel="stylesheet" href="${assetUrl('css/global.css')}">
  <link rel="stylesheet" href="${assetUrl('css/notebook.css')}">
  <script src="${assetUrl('js/i18n.min.js')}"></script>
  <script defer src="${assetUrl('js/notebook.min.js')}"></script>
  <noscript><style>.tools,[data-save]{display:none}</style></noscript>
</head>
<body>
  <header><nav>
    <a href="./">${signature}</a>
    <a class="home" href="./">${icon('M21 12H3m7-7-7 7 7 7')}<span data-i18n="archive.home"></span></a>
    ${languagePicker()}
  </nav></header>
  <main>
    <div class="mast">
      <div><div class="label" aria-hidden="true" lang="en">Reading List</div>
        <div class="heading"><h1 data-i18n="archive.heading"></h1><span id="count" role="status" data-i18n="archive.count" data-i18n-vars='{"count":${entries.length}}'></span></div>
      </div>
      <label class="tools search">${icon('M18 10a8 8 0 1 0 -16 0 8 8 0 0 0 16 0Zm-2.4 5.6L22 22')}<input type="search" placeholder="" data-i18n-placeholder="archive.search" aria-label="" data-i18n-aria-label="archive.search" aria-keyshortcuts="/"><kbd>/</kbd></label>
    </div>
    <div class="tools controls">
      <div class="filters" role="group" aria-label="" data-i18n-aria-label="archive.filter">
        ${['all','ideas','ai','software','embedded'].map(group=>`<button type="button" data-filter="${group}" aria-pressed="${group==='all'}">${ui(group)}</button>`).join('')}
      </div>
      <div class="options">
        <div class="reading-languages" role="group" aria-label="" data-i18n-aria-label="archive.language">
          <button type="button" data-read="any" aria-pressed="true">${ui('any')}</button>
          <button type="button" data-read="zh" aria-pressed="false">${ui('zh')}<small></small></button>
          <button type="button" data-read="en" aria-pressed="false">${ui('en')}<small></small></button>
        </div>
        <button type="button" id="saved" aria-pressed="false">${bookmark}${ui('saved')}</button>
      </div>
    </div>
    <span id="external" hidden data-i18n="archive.external"></span>
    <p class="temporary" role="status" data-i18n="archive.temporary" hidden></p>
    <ol>${entries.map(row).join('\n    ')}</ol>
    <div id="empty" hidden><p></p><button type="button">${ui('reset')}</button></div>
  </main>
  <footer><a href="./">${signature}</a><a href="mailto:charlesleon115@gmail.com">charlesleon115@gmail.com</a><a href="https://t.me/charlesleon115">@charlesleon115</a></footer>
</body>
</html>
`;
}
