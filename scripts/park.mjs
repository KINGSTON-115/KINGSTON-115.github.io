import { regions } from '../js/park/regions.mjs';
import { skies } from '../js/park/almanac.mjs';
import { signature } from './charles-mark.mjs';
import { musicButton } from './music-markup.mjs';
import { languagePicker } from './i18n-markup.mjs';
import { assetUrl } from './asset-url.mjs';

const paths={mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 6v4',voyage:'M2 19L12 8L20 12M10 8L10 3L19 5L20 12L10 8M2 22Q6 20 10 22T18 22',lake:'M2 14H22M4 18Q8 16 12 18T20 18M8 21H16M6 14A6 6 0 0 1 18 14M12 3V5M3 6L5 8M21 6L19 8',
  cat:'M4 11L4 4L10 8Q12 7 14 8L20 4V11Q25 21 12 21Q-1 21 4 11ZM8 14H9M15 14H16M11 17H13',
  aerial:'M4 4L20 20M4 20L20 4M1 6V2H7M17 2H23V6M1 18V22H7M17 22H23V18M9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12Z',clockwork:'M12 2V4 M12 20V22 M2 12H4 M20 12H22 M5 5L6.5 6.5 M17.5 17.5L19 19 M5 19L6.5 17.5 M17.5 6.5L19 5 M12 6A6 6 0 1 0 12 18A6 6 0 1 0 12 6 M12 9V12L14.5 13.5',
  jump:'M4 11L12 3L20 11M12 4V17M5 21H19',shutter:'M2 7H7L9 4H15L17 7H22V20H2ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13Z',
  map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17M15 5v17',
  full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',pause:'M8 5V19M16 5V19',close:'M5 5L19 19M19 5L5 19',
  right:'M4 12H20M13 5L20 12L13 19',left:'M20 12H4M11 5L4 12L11 19',star:'M12 1Q13 11 22 12Q13 13 12 23Q11 13 2 12Q11 11 12 1Z'};
const icon=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[id]}"/></svg>`;
const button=(name,id=name,art=name)=>`<button id="${id}" class="round" type="button" aria-label="" data-i18n-aria-label="game.${name}" title="" data-i18n-title="game.${name}">${icon(art)}</button>`;
const text=id=>`<span data-i18n="game.${id}"></span>`;
export function parkPage(){return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title data-i18n="game.title"></title>
  <meta name="description" content="" data-i18n-content="game.description">
  <meta name="theme-color" content="#101b21">
  <link rel="icon" type="image/png" sizes="32x32" href="assets/charles-32.png">
  <link rel="icon" type="image/svg+xml" href="assets/charles.svg">
  <link rel="apple-touch-icon" href="assets/charles-touch.png">
  <link rel="canonical" href="https://kingston-115.github.io/game.html">
  <meta property="og:title" content="" data-i18n-content="game.title">
  <meta property="og:description" content="" data-i18n-content="game.description">
  <meta property="og:image" content="https://kingston-115.github.io/assets/overture-valley.webp">
  <link rel="stylesheet" href="css/global.css">
  <link rel="stylesheet" href="${assetUrl('css/park.css')}">
  <script src="${assetUrl('js/i18n.min.js')}"></script>
  <script defer src="${assetUrl('js/park.min.js')}"></script>
</head>
<body data-mode="intro">
  <canvas id="world" aria-label="" data-i18n-aria-label="game.canvas"></canvas>
  <div class="shade"></div><div id="mist" aria-hidden="true" hidden></div><canvas id="transfer" aria-hidden="true" hidden></canvas>
  <header>
    <a href="index.html" class="wordmark" aria-label="" data-i18n-aria-label="common.home">${signature}</a>
    <div id="here" hidden><span></span><em></em><small>${icon('star')}${icon('shutter')}<b></b></small></div>
    <nav>${languagePicker()}
      <details id="mouse-settings">
        <summary class="round" title="" aria-label="" data-i18n-title="game.mouseSettings" data-i18n-aria-label="game.mouseSettings">${icon('mouse')}</summary>
        <div class="glass">
          <label for="mouse-speed">${text('sensitivity')}<output for="mouse-speed">100%</output></label>
          <input id="mouse-speed" type="range" min="20" max="180" step="5" value="100">
          <label><input id="drag-only" type="checkbox">${text('dragOnly')}</label>
          ${text('dragHelp')}
        </div>
      </details>
      ${button('clockwork')}${musicButton}${button('shutter')}${button('full')}${button('pause')}</nav>
  </header>
  <main id="welcome">
    <div class="kicker">${icon('star')}<i></i> CHARLES &nbsp; / &nbsp; LUMEN PARK</div>
    <h1 data-i18n="game.name"></h1>
    <p data-i18n="game.lead"></p>
    <div class="actions"><button class="primary" id="enter" disabled>${text('loading')}${icon('right')}</button>
    <button class="glass" id="open-map">${icon('map')}${text('map')}</button></div>
    <div class="excursions"><button class="journey-link" id="open-journeys">${icon('star')}${text('journeys')}${icon('right')}</button>
      <button class="journey-link" data-race><b>∞</b>${text('orbit')}${icon('right')}</button>
      <button class="journey-link" data-lab><b>⌁</b>${text('labLink')}</button>
      <button class="journey-link" id="open-studio"><b>XI</b>${text('studio')}</button>
      <button class="journey-link" id="open-lake">${icon('lake')}${text('lakeLink')}</button></div>
  </main>
  <footer id="hints"><div class="desktop"><kbd>W A S D</kbd>${text('keys')}<kbd data-i18n="game.mouse"></kbd>${text('look')}<kbd>Space</kbd>${text('jump')}<kbd>Shift</kbd>${text('run')}<kbd>E</kbd>${text('use')}<kbd>M</kbd>${text('map')}<kbd>F</kbd>${text('aerial')}<kbd>T</kbd>${text('clockwork')}<kbd>Esc</kbd>${text('pause')}</div>
    <span class="touch" data-i18n="game.touch"></span><a href="index.html">${icon('left')}<span data-i18n="common.home"></span></a></footer>
  <div id="hud" hidden>
    <button id="compass" aria-label="" data-i18n-aria-label="game.map"><canvas width="256" height="256"></canvas><span>${text('map')}<kbd>M</kbd></span></button>
    <i id="aim"></i>
    <div id="finder" hidden>
      <i></i><i></i><i></i><i></i><output></output>
      <div class="touch">${button('climbAir','higher','jump')}${button('sinkAir','lower','jump')}</div>
      <button class="glass" id="reframe"><kbd>R</kbd>${text('reframe')}${icon('aerial')}</button>
      <small class="desktop">${text('flightKeys')}<span id="piloting"></span></small>
    </div>
    <button id="detour" class="glass" hidden><kbd>G</kbd><i>${icon('right')}</i><span></span><small></small></button>
    <div id="wayfinder" hidden><i>${icon('right')}</i><span></span><small></small></div>
    <div id="pad" class="touch" role="group" aria-label="" data-i18n-aria-label="game.stick"><i></i></div>
    <button id="jump" type="button" class="round touch" aria-label="" data-i18n-aria-label="game.jump" hidden>${icon('jump')}</button>
    <div class="touch" id="swipe">‹　${text('swipe')}　›</div>
    <button id="rise" class="glass" hidden><kbd>Q</kbd>${text('rise')}</button>
    <div id="song-controls" hidden>
      <button id="strip" class="glass" type="button"><kbd>R</kbd>${text('cutRoll')}</button>
      <button id="disc" class="glass" type="button"><kbd>E</kbd>${text('testRoll')}</button>
      <button id="cross-lake" class="glass" type="button"><kbd>C</kbd>${text('toCafe')}</button>
    </div>
    <button id="organ" class="glass" hidden><kbd>R</kbd>${text('playWater')}</button>
    <button id="pilot" class="glass" hidden><kbd>Space</kbd>${text('kingSeat')}</button>
    <button id="armchair" class="glass" hidden><kbd>R</kbd>${text('armchair')}</button>
    <button id="calling-card" class="glass" hidden><kbd>C</kbd>${text('business')}</button>
    <p id="studio-note" hidden></p>
    <div id="lake-actions" hidden>
      <button class="glass" id="hold-day"><kbd>E</kbd><span></span></button>
      <button class="glass" id="call-cat"><kbd>R</kbd>${icon('cat')}${text('lakeCat')}</button>
      <button class="glass" id="follow-cat"><kbd>C</kbd>${text('followCat')}${icon('right')}</button>
    </div>
    <figure id="memory" hidden aria-live="polite"><img alt=""><figcaption></figcaption></figure>
    <div id="film-dock" hidden>
      <button id="to-wall" class="glass"><kbd>Q</kbd>${text('toWall')}</button>
      <button id="turn-film" class="glass"><kbd>R</kbd><span></span>${icon('right')}</button>
    </div>
    <button id="use" class="glass" aria-live="polite" hidden><kbd>E</kbd><span></span>${icon('right')}</button>
  </div>
  <section id="challenge" hidden>
    <div id="bench" hidden>
      <div class="presets">${['gentle','hunt','balanced'].map(key=>`<button data-pid="${key}">${text(key)}</button>`).join('')}</div>
      ${['Kp','Ki','Kd'].map((key,i)=>`<label>${key}<input type="range" aria-label="${key}" min="0" max="${[26,8,9][i]}" step="0.05"><output></output></label>`).join('')}
      <canvas width="480" height="108" aria-label="" data-i18n-aria-label="game.scope"></canvas>
    </div>
    <div class="scorebar"><b></b><span></span><em></em><i></i></div>
    <div class="match-actions">${musicButton}${button('pause','hold','pause')}${button('quit','leave','close')}</div>
    <div id="notes">${[1,2,3,4].map(n=>`<button type="button">${n}</button>`).join('')}</div>
    <button id="boost" class="round" data-i18n-aria-label="game.boost" aria-label="">ϟ</button>
    <div id="brief"><small></small><h2></h2><p></p><strong></strong><button class="primary" id="go"></button></div>
  </section>
  <div id="toast" role="status" hidden></div>
  <section id="almanac" hidden>
    ${button('close','clock-close','close')}
    <small>NEXUS　 /　 04</small><h2 data-i18n="game.clockwork"></h2>
    <div class="dial"><i aria-hidden="true"></i><output for="hours"></output><button id="cycle"></button></div>
    <input id="hours" type="range" min="0" max="1439" aria-label="" data-i18n-aria-label="game.time">
    <div class="hours">${[6,12,18,22].map((h,i)=>`<button data-hour="${h}">${text(['sunrise','midday','evening','nightfall'][i])}</button>`).join('')}</div>
    <div class="weather">${skies.map((id,i)=>`<button data-sky="${id}"><i aria-hidden="true">${['◎','☼','✿','╱','❧','❄','✦'][i]}</i>${text(id+'Sky')}</button>`).join('')}</div>
  </section>
  <section id="atlas" class="overlay" hidden>
    <div class="map-frame"><div class="map-sheet">
      <div class="map-copy"><small>CHARLES &nbsp; / &nbsp; LUMEN PARK</small><div class="map-title"><h2 data-i18n="game.map"></h2><button class="journey-link" id="map-folio">${text('folio')} <kbd>B</kbd></button><button class="journey-link" id="map-journeys">${icon('star')}${text('journeys')}${icon('right')}</button><button class="journey-link" id="map-studio"><b>XI</b>${text('studio')}${icon('right')}</button><button class="journey-link" id="map-voyage">${icon('voyage')}${text('voyage')}${icon('right')}</button><button class="journey-link" id="map-flight">${icon('aerial')}${text('flightLink')}${icon('right')}</button><button class="journey-link" id="map-lake">${icon('lake')}${text('lakeLink')}</button></div><p data-i18n="game.help"></p></div>
      <canvas id="plan" width="820" height="820" aria-label="" data-i18n-aria-label="game.map"></canvas>
      <div id="stops"></div></div>${button('close','map-close','close')}
    </div>
  </section>
  <section id="journeys" class="overlay" hidden>
    <div class="book"><div class="book-head"><small>CHARLES　/　ATLAS　✦　01 — 09</small><div class="book-title"><h2 data-i18n="game.journeys"></h2>
      <button id="listen-guide" aria-pressed="false" data-i18n-title="game.listenGuide" title="" data-i18n-aria-label="game.listenGuide" aria-label="">♪ ${text('paintedWind')}</button></div>
      ${button('close','journeys-close','close')}</div>
      <div class="leaves">${regions.map((id,i)=>`<button data-painting="${id}"><small>0${i+1}　/　${['STARRY NIGHT','SHAN SHUI','BIAN RIVER','FUJI','WATER LILIES','WHEATFIELD','RIVER SNOW','ARLES','SUNRISE'][i]}</small><strong data-i18n="game.${id}"></strong>${text(id+'Info')}<span class="listening-note" data-i18n="game.liner_${id}"></span><em data-i18n="game.track_${id}"></em>${icon('right')}</button>`).join('')}</div>
      <button id="coda"><small>10　/　CODA</small><strong data-i18n="game.gallery"></strong><span class="listening-note" data-i18n="game.liner_gallery"></span><em data-i18n="game.track_gallery"></em>${icon('right')}</button>
      <button id="more-routes" class="glass">Ⅱ　/　${text('folio')}　↗</button>
      <button id="open-film"><i aria-hidden="true"></i><span><strong>${text('afterlight')}　·　${text('through')}</strong><small data-i18n="game.filmHelp"></small></span>${icon('right')}</button>
      <div class="book-foot">
        <button id="ticket"><b>✦　LP 01</b><span>${text('express')}<small data-i18n="game.itinerary"></small></span>${icon('right')}</button>
        <button class="journey-link" data-race><b>∞</b>${text('orbit')}${icon('right')}</button>
        <button id="to-park">${icon('left')}${text('homePark')}</button></div>
    </div>
  </section>
  <div id="passage" aria-hidden="true"></div>
  <section id="card" hidden>${button('close','card-close','close')}<small></small><h2></h2><p></p>
    <div id="liner" hidden>${musicButton}<div><strong></strong><span></span></div><button id="next-island" type="button" data-i18n-title="game.nextTrack" data-i18n-aria-label="game.nextTrack" title="" aria-label=""><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5L16 12L5 19ZM19 5V19"/></svg></button></div>
    <div id="toy"></div></section>
  <section id="journal" class="overlay" hidden role="dialog" aria-modal="true" data-i18n-aria-label="game.folio"><div></div></section>
  <button class="glass" id="land-paper" hidden>${text('returnFlight')}</button>
  <section id="postcard" class="overlay" hidden>
    <img alt="">
    <div><button class="glass" id="bind-print" hidden>${text('framePrint')}</button><button class="glass" id="swap-print" hidden></button><a class="primary" download>${text('saveCard')}</a><button class="glass" id="postcard-close">${text('resume')}${icon('right')}</button></div>
    <nav id="studio-links" hidden><a href="mailto:charlesleon115@gmail.com">Email ↗</a><a target="_blank" rel="noopener" href="https://t.me/charlesleon115">Telegram ↗</a><a target="_blank" rel="noopener" href="https://github.com/KINGSTON-115">GitHub ↗</a></nav>
  </section>
  <section id="viewer" class="overlay" hidden>${button('close','photo-close','close')}
    <img alt=""><div>${button('prev','prev','left')}<span class="caption"></span>${button('next','next','right')}</div>
    <div><button id="through" class="glass" hidden><kbd>E</kbd>${text('through')}${icon('right')}</button><a data-i18n="game.original" target="_blank" rel="noopener"></a></div>
  </section>
  <section id="letter" class="overlay" hidden role="dialog" aria-modal="true" aria-labelledby="dear-self">
    <div>
      <small>${icon('star')} XI　 /　 LUMEN　·　<time></time></small>
      <h2 id="dear-self" data-i18n="game.dearSelf"></h2>
      <textarea maxlength="360" aria-labelledby="dear-self" rows="6" spellcheck="false" autocomplete="off"></textarea>
      <p data-i18n="game.letterLocal"></p><p id="letter-error" role="alert" hidden data-i18n="game.letterError"></p>
      <footer><button id="unseal">${text('foldLetter')}</button><button id="seal">${text('sealLetter')}${icon('star')}</button></footer>
    </div>
  </section>
  <section id="error" class="overlay" hidden><p data-i18n="game.error"></p><a href="game.html" data-i18n="game.retry"></a><a href="index.html" data-i18n="common.home"></a><a href="gallery.html" data-i18n="common.gallery"></a></section>
  <noscript><style>#welcome,#hints,header{display:none}</style><div class="overlay"><a href="index.html">返回作品集</a>　<a href="gallery.html">浏览摄影作品</a></div></noscript>
</body>
</html>`;}
