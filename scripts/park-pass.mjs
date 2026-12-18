// A small, self-contained night print for the portfolio. The wheel turns
// without loading the park renderer, textures, or even a second image.
const copies=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('');
const nightPier=`<svg class="pass-print" viewBox="0 0 164 96" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="pass-sky" x2="0" y2="1"><stop stop-color="#112638"/><stop offset=".46" stop-color="#287485"/><stop offset=".74" stop-color="#e8a461"/><stop offset="1" stop-color="#1c4453"/></linearGradient>
    <radialGradient id="pass-moon"><stop stop-color="#fff4c2"/><stop offset=".34" stop-color="#ffd17d"/><stop offset="1" stop-color="#ffb952" stop-opacity="0"/></radialGradient>
    <path id="pass-flare" d="M0-5Q.5-.4 4 0Q.4.4 0 5Q-.5.4-4 0Q-.4-.5 0-5" fill="#fff4cd"/>
    <g id="pass-pine"><path d="M0 0L-3 12l1.5-.3-3 8 2-.6-4 9L0 26l6.5 2-4-9 2 .6-3-8L3 12Z"/></g>
  </defs>
  <path fill="url(#pass-sky)" d="M0 0H164V96H0Z"/>
  <circle fill="url(#pass-moon)" cx="74" cy="36" r="34"/><circle cx="74" cy="36" r="12.3" fill="#fff1b2"/>
  <path d="M0 51Q28 45 44 23L48 25Q65 46 107 49L143 61H0Z" fill="#4e485c"/>
  <path d="M24 40L44 23L48 25L62 37L50 32L51 35L45 30L36 36L39 32Z" fill="#ffe6b6"/>
  <g fill="none" stroke="#ffe1a0" stroke-width=".6" opacity=".7"><path d="M0 38H39m6 0h15m-45 3h39m9 2h54m-97-9h9M0 30H21m68 1h45"/></g>
  <path d="M0 30L25 52L37 46L61 58L86 40L104 52L132 33L164 52V96H0Z" fill="#1e4554"/>
  <path d="M0 48L30 54L62 66L109 47L117 49L154 30L164 78H0Z" fill="#112c36"/>
  <g fill="#0c212d">${copies(23,i=>`<use href="#pass-pine" transform="translate(${6*i} ${42+Math.round(11*Math.sin(i*.75))}) scale(.79 1.12)"/>`)}</g>
  <path fill="#103e4d" d="M0 70H164V96H0Z"/>
  <path stroke="#80c7b9" stroke-width=".52" opacity=".7" d="${copies(38,i=>`M${i*47%130} ${72+i*7%22}h${6+i%15}`)}"/>
  <path stroke="#ffda88" stroke-width=".7" d="${copies(15,i=>`M${46+i*13%17} ${71+i*1.65}h${4+(i*7)%15}`)}"/>
  <g transform="translate(56 40)" fill="none" stroke="#ffdc8d">
    <path d="M-15 30L0 0L15 30M-9 20H9" stroke="#17202d" stroke-width="4"/><path d="M-15 30L0 0L15 30M-9 20H9" stroke-width="1.4"/>
    <g class="pass-wheel">
      <circle r="29" stroke-width="1.3"/><circle r="26" stroke-width=".7"/><circle r="20" stroke-width=".6"/><circle r="6"/>
      ${copies(12,i=>`<g transform="rotate(${30*i})"><path d="M0-29V-6M0-29L5-5" stroke-width=".6"/><circle cy="-29" r="2.5" stroke="#723e28" stroke-width=".7" fill="${['#ffbd61','#f77d51','#fbe8a1'][i%3]}"/></g>`)}
    </g>
    <circle r="3.2" fill="#fff4b7"/>
  </g>
  <g class="pass-balloon" transform="translate(103 23)"><path d="M0 9C-20-8 7-17 7-3Q7 2 0 9" fill="#fa7750"/><path d="M0 9C-8-8 3-17 3-3Q3 2 0 9M-1.5 10h3v2h-3Z" fill="#ffc677"/></g>
  <path d="M0 62Q18 48 42 67T97 65Q112 54 164 62V73H0Z" fill="#0c1d28"/>
  <path d="M1 63Q18 50 42 67T97 65Q112 54 160 62" fill="none" stroke="#ffd38b" stroke-width="1.9" stroke-dasharray="1 3"/>
  <g fill="#ffe6a0">${copies(22,i=>`<circle cx="${i*37%130}" cy="${(i*13)%22+3}" r=".67"/>`)}</g>
  <use href="#pass-flare" x="19" y="24"/><use href="#pass-flare" x="87" y="12"/><use href="#pass-flare" x="72" y="65"/>
</svg>`;

export const parkPass=`<a class="park-ticket" href="game.html">
  ${nightPier}
  <span class="pass-copy"><strong><span data-i18n="home.parkName"></span><small data-i18n="home.parkBadge"></small></strong><span data-i18n="home.parkTeaser"></span></span>
  <span class="pass-stub"><svg viewBox="0 0 30 30" aria-hidden="true" focusable="false"><circle cx="15" cy="15" r="14" stroke="currentColor" fill="none"/><path d="M12 9.5L21 15 12 20.5Z" fill="currentColor"/></svg><span data-i18n="home.parkEnter"></span></span>
</a>`;
