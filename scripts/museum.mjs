import { readFileSync } from 'node:fs';
import { hanging, printDoor } from '../js/exhibition.mjs';
import { languagePicker } from './i18n-markup.mjs';
import { signature } from './charles-mark.mjs';
import { assetUrl } from './asset-url.mjs';
import { musicButton } from './music-markup.mjs';

const manifest = JSON.parse(readFileSync(new URL('../photos/gallery_manifest.json',import.meta.url)));
const position = key => hanging.findIndex(([stem])=>stem===key);
const collection = manifest.map(photo=>{
  const key = photo.thumbnail.split('/').pop().replace(/\.webp$/,'');
  const index = position(key);
  const [,category,,,description] = hanging[index] ?? [key,'life'];
  const title = index===-1 ? 'gallery.untitled' : `photograph.${key}`;
  const alt = description ? `home.photo${description}Alt` : title;
  return {...photo,category,alt,title,film:printDoor(key),order:index===-1 ? Infinity : index};
}).sort((a,b)=>a.order-b.order);

const numeral = i => String(i+1).padStart(2,'0');
const image = ({thumbnail,alt,width,height})=>`<img src="${encodeURI(thumbnail)}" width="${width}" height="${height}" alt="" data-i18n-alt="${alt}" loading="lazy" decoding="async" draggable="false">`;
const buttons = ['previous','next'].map((label,i)=>`<button class="rail-button" type="button" data-direction="${i?1:-1}" aria-label="" data-i18n-aria-label="gallery.${label}"><span aria-hidden="true">${i?'→':'←'}</span></button>`).join('');
const bench = `<svg class="bench" viewBox="0 0 420 85" aria-hidden="true">
  <defs>
    <linearGradient id="seat" x2="0" y2="1"><stop stop-color="#462819"/><stop offset=".3" stop-color="#995e36"/><stop offset="1" stop-color="#492716"/></linearGradient>
    <linearGradient id="brass"><stop stop-color="#22170f"/><stop offset=".23" stop-color="#c19454"/><stop offset=".51" stop-color="#593621"/><stop offset="1" stop-color="#17110e"/></linearGradient>
  </defs>
  ${[1,-1].map(dir=>`<g transform="translate(210 0) scale(${dir} 1)">
    <path d="M120 16h17l-4 43h-13zM148 20h18l8 54h-19z" fill="#140f0d"/>
    <path d="M148 21h9l7 53h-9zM120 25h6l-1 33h-5z" fill="url(#brass)"/>
    <path d="M116 57l17 -2 40 18 -16 2z" fill="#1e140f"/>
  </g>`).join('')}
  <path d="M19 15h382v12H19z" fill="#21130e"/><path d="M39 4h342l20 11H19z" fill="url(#seat)"/>
  <path d="M19 15h382M25 12h370M32 8h356" stroke="#d89d62" stroke-opacity=".66"/><path d="M19 24h382" stroke="#9f6844"/>
</svg>`;

function hang(photo,i) {
  const ratio = (photo.width/photo.height).toFixed(5);
  return `<a class="photo-card" href="${encodeURI(photo.src)}" data-category="${photo.category}" style="--ratio:${ratio}"${photo.order===1?' data-dusk':''}>
    <span class="spot" aria-hidden="true"></span><span class="fixture" aria-hidden="true"></span>
    <span class="mount"><span class="mat"><span class="print-window">${image(photo)}</span></span></span>
    <span class="plaque"><small>${numeral(i)}</small><span data-i18n="${photo.title}"></span>${photo.film?`<em data-i18n="${photo.film.label??'game.through'}"></em>`:''}</span>
  </a>`;
}

// A keepsake left on the bench turns into the red ribbon in the next plate.
const admission = `<svg class="admission" aria-hidden="true" viewBox="0 0 70 114">
  <g><path class="stub" fill="#bf4930" stroke="#ffe3a0" stroke-width="2"/>
    <g class="foil" fill="none" stroke="#ffe7a2" stroke-width="1.8">
      <path d="M-21 -48H21V46H-21ZM-20 23H20"/>
      <path d="M-28 29H28" stroke-dasharray="3 3"/>
      <circle cy="-17" r="14"/><circle cy="-17" r="9"/>
      <path d="M-15 10L-4 -5L5 6L9 2L16 10ZM-12 36H12" fill="#ffe7a2"/>
    </g>
  </g>
</svg>`;
export function museum(full=false) {
  const room = full ? collection : collection.slice(0,7);
  // Keep the rail first: an older stylesheet may not position the backdrop.
  return `${full ? '' : admission}<div class="museum" id="exhibition">
    <div class="hall">
      <div class="photo-rail" tabindex="0" role="region" aria-label="" data-i18n-aria-label="home.railLabel">${room.map(hang).join('')}</div>
      <div class="handscroll" aria-hidden="true">
        <div class="river-hills"><img src="assets/scroll-hills.webp" width="5760" height="780" alt="" loading="lazy" decoding="async"></div>
        <img class="river-bank" src="assets/scroll-bank.webp" width="5760" height="585" alt="" loading="lazy" decoding="async">
      </div>
      <div class="parquet" aria-hidden="true"></div>${bench}
    </div>
    <div class="gallery-controls page-gutter">
      <span class="plate-count" aria-live="polite" aria-atomic="true"></span>
      <span class="browse-hint" data-i18n="gallery.browse"></span>
      <div class="stepper" hidden>${buttons}</div>
      ${full ? '<a href="#catalogue"><span data-i18n="gallery.index"></span> ↓</a>' : '<a href="gallery.html"><span data-i18n="home.galleryAll"></span> ↗</a>'}
    </div>
  </div>`;
}
export const lightbox = `<dialog class="photo-view" aria-labelledby="photo-title" data-lenis-prevent>
  <div class="viewer-head">${languagePicker()}${musicButton}<button type="button" class="close-view" aria-label="" data-i18n-aria-label="gallery.close" autofocus>×</button></div>
  <div class="viewer-image"><img alt=""></div>
  <div class="viewer-foot"><span id="photo-title" aria-live="polite"></span><a class="walk-print" hidden><span data-i18n="game.through"></span> ↗</a><a class="original" target="_blank" rel="noopener"><span data-i18n="gallery.original"></span> ↗</a><div class="stepper">${buttons}</div></div>
</dialog>`;

export function galleryPage() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title data-i18n="gallery.title"></title>
  <meta name="description" content="" data-i18n-content="gallery.description">
  <meta name="theme-color" content="#10110f">
  <link rel="canonical" href="https://kingston-115.github.io/gallery.html">
  <meta property="og:title" content="" data-i18n-content="gallery.title">
  <meta property="og:description" content="" data-i18n-content="gallery.description">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://kingston-115.github.io/gallery.html">
  <meta property="og:image" content="https://kingston-115.github.io/photos/thumbs/IMG_5069.webp">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/png" sizes="32x32" href="assets/charles-32.png">
  <link rel="icon" type="image/svg+xml" sizes="any" href="assets/charles.svg">
  <link rel="apple-touch-icon" href="assets/charles-touch.png">
  <link rel="stylesheet" href="css/global.css">
  <link rel="stylesheet" href="${assetUrl('css/home.css')}">
  <link rel="stylesheet" href="${assetUrl('css/museum.css')}">
  <script src="${assetUrl('js/i18n.min.js')}"></script>
  <script defer src="${assetUrl('js/gallery.min.js')}"></script>
</head>
<body class="gallery-page">
  <header class="museum-heading page-gutter">
    <a class="wordmark" href="index.html#gallery" aria-label="" data-i18n-aria-label="common.home">${signature}</a>
    <h1 data-i18n="gallery.heading"></h1><div class="nav-actions">${musicButton}${languagePicker()}</div>
  </header>
  <main>
    ${museum(true)}
    <section id="catalogue" class="page-gutter" aria-labelledby="catalogue-title">
      <div class="catalogue-heading"><h2 id="catalogue-title" data-i18n="gallery.index"></h2>
        <div class="filters" hidden role="group" aria-label="" data-i18n-aria-label="gallery.filterLabel">
          ${['all','coast','city','life'].map(key=>`<button type="button" data-filter="${key}" aria-pressed="${key==='all'}" data-i18n="gallery.${key}"></button>`).join('')}
        </div>
      </div>
      <div class="contact-sheet">${collection.map((p,i)=>`<a href="${encodeURI(p.src)}" data-category="${p.category}">${image(p)}<span>${numeral(i)} &nbsp; <span data-i18n="${p.title}"></span></span></a>`).join('')}</div>
    </section>
  </main>
  <footer class="gallery-return page-gutter"><a href="index.html#gallery">← <span data-i18n="common.home"></span></a><a href="#exhibition"><span data-i18n="gallery.wall"></span> ↑</a></footer>
  ${lightbox}
</body>
</html>\n`;
}
