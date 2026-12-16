import { readFileSync } from 'node:fs';
import { paperFaces, pageCurve } from '../js/atlas-motion.mjs';

const atlas = JSON.parse(readFileSync(new URL('../assets/atlas.json', import.meta.url)));
const faces = paperFaces(1);
// Animated details are registered to the pixel coordinates of the static
// illustrations, so the motion can be turned off without losing the picture.
const star = 'M0 -18Q1 -2 14 0Q1 2 0 18Q-1 2 -14 0Q-1 -2 0 -18Z';
const overlays = {
  summit: `<g class="peak-flare" transform="translate(1120 115)" fill="#ffefad">
    <circle class="beacon" r="12"/><path d="${star}" transform="scale(1.5)" fill="white"/>
    <path d="M0 -54V-19M-28 0H28M-20 -20L20 20M20 -20L-20 20" fill="none" stroke="#ffeac9"/>
  </g>`,
  shore: `<g class="focus-marks" transform="translate(1100 249)" stroke="#fff4d6" fill="none" stroke-width="2">
    <path class="viewfinder" d="M-136 -64V-89H-110M110 -89H136V-64M136 64V89H110M-110 89H-136V64"/>
    <path d="M-146 0H-130M146 0H130M0 -98V-83M0 98V83"/>
    <circle class="sun-target" r="64" fill="#fffde1" opacity="0" stroke="none"/>
  </g>`,
  book: `<g class="leaf-stars" fill="#fff2cc"><path transform="translate(363 153)" d="${star}"/><path transform="translate(436 101) scale(.78)" d="${star}"/><path transform="translate(483 191) scale(.5)" d="${star}"/></g>`,
  aurora: `<path class="letter-route" d="M533 283C713 176 874 478 990 279C1062 156 843 147 908 263C959 352 1086 242 1145 205" pathLength="1" stroke="#ffedaf" stroke-width="2" fill="none"/>
    <g class="letter" transform="translate(1145 205) rotate(-15)">
      ${['#fff0b9','#cc8b49','#754b34','#ffe097'].map((fill,i)=>`<path fill="${fill}" d="${faces[i]}"/>`).join('')}
      <path d="${faces[4]}" fill="none" stroke="#fff9d6" stroke-width="1.8"/>
      <path d="M-9 10L111 -33L29 64M107 -35L-42 5" fill="none" stroke="#ba894d"/>
    </g>`,
};
// The last signal comes to rest at the north point of the summit compass.
const ascent = `<svg class="ascent" aria-hidden="true" fill="none" stroke-linecap="round">
  <path stroke="#ffde9e" stroke-dasharray="1 6" opacity=".46"/>
  <path stroke="#ffe0a6" stroke-width="1.5" pathLength="1" stroke-dasharray=".14 1"/>
  <g fill="#fff4bd"><path d="${star}"/></g>
</svg>`;
// Every leaf is hinged to the same two points on the spine. The static
// edition and the last frame of the scroll use exactly the same geometry.
const fan = `<svg viewBox="0 0 800 680" focusable="false">
  <defs><linearGradient id="leaf-ink" x2="0" y2="1">
    <stop stop-color="#fff1bb"/><stop offset=".36" stop-color="#e9a460"/>
    <stop offset=".73" stop-color="#a95746"/><stop offset="1" stop-color="#4f2939"/>
  </linearGradient></defs>
  <g fill="url(#leaf-ink)" stroke="#ffe8ae" stroke-width="1.45">
    ${[1,-1].map(sign=>`<g transform="translate(400 22) scale(${sign} 1)">
    ${Array.from({length:8},(_,i)=>`<path class="leaf" d="${pageCurve(i,1)}"/>`).join('')}
    </g>`).join('')}
  </g>
</svg>`;
export function illustration(id) {
  const [w,h] = id==='book' ? [800,680] : [1600,500];
  const percent = (x,size) => `${(x/size*100).toFixed(5)}%`;
  const layers = Object.entries(atlas[id]).map(([layer,[x,y,width,height]])=>{
    const bounds = `left:${percent(x,w*1.5)};top:${percent(y,h*1.5)};width:${percent(width,w*1.5)};height:${percent(height,h*1.5)}`;
    const suffix = layer==='sky' ? '' : `-${layer}`;
    return (layer==='ribbon' ? fan : '') + `<img class="ink-${layer}" style="${bounds}" src="assets/atlas-${id}${suffix}.webp" width="${width}" height="${height}" alt="" loading="lazy" decoding="async">`;
  }).join('');
  return `<div class="atlas-frame ${id}" aria-hidden="true"><div class="atlas-plate">
    ${layers}
    <svg viewBox="0 0 ${w} ${h}" focusable="false">${overlays[id]}</svg>
  </div></div>${id==='summit' ? ascent : ''}${id==='aurora' ? '<svg class="dispatch" aria-hidden="true"></svg>' : ''}`;
}

// A cut rosette, not an official competition mark. Its centre is reused
// three times as the punctuation at the end of the selected awards.
export function medal(rank) {
  const cuts = Array.from({length:16},(_,i)=>`<path transform="rotate(${i*22.5})" d="M0 -13L3 -17L0 -21L-3 -17Z"/>`).join('');
  return `<svg class="medal rank-${rank}" viewBox="-24 -24 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2">
    <g class="medal-rim">${cuts}<circle r="11.5"/></g><path fill="currentColor" d="${star}" transform="scale(.52)"/>
  </svg>`;
}
export const ellipsis = `<div class="award-coda" role="img" aria-label="更多荣誉未一一列出" data-i18n-aria-label="home.awardsMore">
  <svg viewBox="0 0 400 74" fill="none" aria-hidden="true">
    <path d="M0 37Q122 35 149 37Q122 39 0 37M400 37Q278 35 251 37Q278 39 400 37" fill="currentColor"/>
    <path d="M117 37L128 34L139 37L128 40ZM283 37L272 34L261 37L272 40Z" stroke="currentColor"/>
    ${[-1,0,1].map(i=>`<g transform="translate(${200+i*33} 37)"><circle r="9" stroke="currentColor" opacity=".48"/><circle r="4" fill="currentColor"/><path class="coda-star" d="${star}" fill="currentColor"/></g>`).join('')}
  </svg>
</div>`;
export const lightFlight = `<svg class="coda-flight" aria-hidden="true" fill="none"><path stroke="#ffdc9b" stroke-width="1.3" stroke-dasharray="1 5" stroke-linecap="round"/><g fill="#fff2b7"><path/><path/></g></svg>`;
