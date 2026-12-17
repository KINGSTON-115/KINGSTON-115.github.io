// The same sun moves across all four plates. Keep it in its own square so
// its engraved rings stay circular on a phone, a portrait tablet and a TV.
export function overture() {
  const plates=['valley','circuit','resonance','archive'].map((name,i)=>
    `<div class="opening-plate" ${i?'hidden':''}><img src="assets/overture-${name}.webp" alt="" width="2160" height="1296" fetchpriority="${i?'low':'high'}" decoding="async"></div>`).join('');
  return `<div class="overture" aria-hidden="true">
    ${plates}
    <svg class="opening-sun" viewBox="-100 -100 200 200" fill="none" focusable="false">
      <defs><linearGradient id="opening-foil" x2="0" y2="1"><stop stop-color="#fffbcc"/><stop offset="1" stop-color="#ffc256"/></linearGradient>
        <pattern id="opening-cut" width="3" height="3" patternUnits="userSpaceOnUse"><path stroke="#9b6426" opacity=".58" d="M0 1H3" stroke-width=".7"/></pattern></defs>
      <circle r="60" fill="url(#opening-foil)"/><circle r="60" fill="url(#opening-cut)"/>
      <g stroke="#ffe4a4" stroke-width=".7"><circle r="64"/><circle r="68"/><circle r="73"/>
        <circle r="79" opacity=".74"/><circle r="86" opacity=".57"/><circle r="94" opacity=".4"/>
        <circle r="89" pathLength="90" stroke-dasharray=".12 .88" stroke-width="7"/></g>
    </svg>
    <svg class="opening-lines" viewBox="0 0 1600 960" preserveAspectRatio="none" fill="none" focusable="false">
      <defs><linearGradient id="opening-thread"><stop stop-color="#ffcc6e" stop-opacity="0"/><stop offset=".44" stop-color="#ffcf7c"/><stop offset="1" stop-color="#fff4b9"/></linearGradient>
        <g id="archive-leaf"><path fill="#f5e1b9" d="M-15 -20H6L15 -11V20H-15Z"/><path fill="#aa783b" d="M6 -20V-11H15Z"/><path stroke="#173750" stroke-width="2" d="M-10 -5H9M-10 1H9M-10 7H4"/></g>
      </defs>
      <g class="opening-seam" stroke="#ffe4a2" stroke-width="1.5">
        <path/><path transform="translate(0 6)" opacity=".5"/><path transform="translate(0 12)" opacity=".68" stroke-dasharray="1 5"/>
      </g>
      <g class="opening-strands" stroke="url(#opening-thread)"></g>
      <g class="opening-leaves"></g>
    </svg>
  </div>`;
}

// The same lower edge of the folder is picked up by work-handoff.mjs.
export function cloudMap() {
  return `<svg class="kb-map" viewBox="0 0 420 124" fill="none" focusable="false" aria-hidden="true">
    <defs>
      <linearGradient id="folder-foil" x2=".28" y2="1"><stop stop-color="#fff2bf"/><stop offset=".26" stop-color="#ffdb82"/><stop offset="1" stop-color="#c37538"/></linearGradient>
      <linearGradient id="cloud-foil" x2=".42" y2="1"><stop stop-color="#a8e9ed"/><stop offset=".5" stop-color="#4d9bad"/><stop offset="1" stop-color="#1e4961"/></linearGradient>
      <pattern id="kb-etch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path stroke="#ffe5b0" d="M1 0V4" opacity=".4"/></pattern>
      <path id="cloud-edge" d="M313 83a21 21 0 0 1-1-42a31 31 0 0 1 59-4a23 23 0 1 1 4 46Z"/>
    </defs>
    <g opacity=".7" stroke="#fcc67d" stroke-width=".85">
      <path d="M93 69H172L186 55H270L284 69H327M93 76H175L189 62H267L281 76H327"/>
      <path d="M91 54H165L179 40H277L291 54H327" stroke-dasharray="2 4"/>
      <circle cx="218" cy="48" r="16"/><circle cx="218" cy="48" r="21" stroke-dasharray="1 3"/>
    </g>
    <path class="kb-route" d="M78 62H169L183 48H273L287 62H338" pathLength="1"/>
    <g class="kb-folder">
      <path fill="#a86a39" d="M28 31H56L64 39H109V88H32Z"/>
      <g class="kb-sheets">
        <path fill="#a6d7e3" d="M33 17H94V77H33Z" transform="rotate(-11 64 49)"/>
        <path fill="#fff1c9" d="M43 11H85L99 25V72H43Z"/><path fill="#bf8c51" d="M85 11V25H99Z"/>
        <path stroke="#355269" stroke-width="2.3" d="M51 25H77M51 33H90M51 41H77"/>
      </g>
      <path fill="url(#folder-foil)" d="M16 47H81L87 53H113L95 88H32Z"/>
      <path fill="url(#kb-etch)" stroke="none" d="M16 47H81L87 53H113L95 88H32Z"/>
      <path class="kb-row-lines" stroke="#5f3827" stroke-width="2" d="M42 62H81M42 69H71"/>
    </g>
    <line class="kb-folder-edge" x1="32" y1="88" x2="95" y2="88"/>
    <circle class="kb-junction" cx="218" cy="48" r="5" fill="var(--acid)"/>
    <g class="kb-cloud">
      <use href="#cloud-edge" y="8" fill="#113047"/><use href="#cloud-edge" y="4" fill="#245868"/>
      <use href="#cloud-edge" fill="url(#cloud-foil)"/><use href="#cloud-edge" fill="url(#kb-etch)"/>
      <path d="M334 49l11 -11 11 11M345 39V66M328 61V70H362V61" stroke="#ffefb8" stroke-width="3"/>
    </g>
    <use class="kb-transfer" href="#archive-leaf"/>
  </svg>`;
}
