import { setupPress } from './print-press.mjs';
// The light follows a single serpentine route. Wide screens read four whole
// plates; the vertical layout reads eight crops, always in document order.
const clamp = (x, low, high) => Math.min(high, Math.max(low, x));
export function distanceAtX(path, length, x) {
  let lo = 0, hi = length;
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2;
    if (path.getPointAtLength(mid).x < x) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export function travelDistance(t, start, middle, end) {
  const phase = clamp(2*t - 1, -1, 1);
  return middle + phase * (phase < 0 ? middle - start : end - middle);
}

// A turn in the binding. The two ends touch the trim, not the ends of the
// overscanned print paths. All of the flourish stays outside the text area.
export function bindingPath(width, height) {
  const x = width * .49, y = height / 2;
  const radius = Math.min(25, width * .32, height / 12);
  const bend = Math.min(95, height * .2);
  return `M0 0C${x} 0 ${x} ${bend*.6} ${x} ${bend}V${y-3*radius}` +
    `C${x} ${y-radius} ${x+radius} ${y-radius} ${x+radius} ${y}` +
    `C${x+radius} ${y+2*radius} ${x-radius} ${y+2*radius} ${x-radius} ${y}` +
    `C${x-radius} ${y-radius} ${x} ${y-radius} ${x} ${y+3*radius}` +
    `V${height-bend}C${x} ${height-.6*bend} ${x} ${height} 0 ${height}`;
}

function createTurn(grid) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'binding');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<path class="binding-wire"/><path class="binding-trail" stroke-dasharray=".11 1" pathLength="1"/><g class="binding-spark"><circle r="9" opacity=".18"/><circle r="3.6"/><path d="M-10 0H10M0 -11V11" stroke="#fff0c4"/></g>`;
  grid.append(svg);
  return { svg, wire: svg.firstElementChild, trail: svg.children[1], spark: svg.lastElementChild };
}

function placeTurn(turn, from, to, width, right) {
  const d = bindingPath(width, to - from);
  turn.wire.setAttribute('d', d);
  turn.trail.setAttribute('d', d);
  Object.assign(turn.svg.style, { width: `${width}px`, height: `${to-from}px`, top: `${from}px` });
  turn.svg.classList.toggle('binding-right', right);
  turn.length = turn.wire.getTotalLength();
}

function illuminateTurn(turn, t) {
  const lit = t >= 0 && t <= 1;
  if (!lit && !turn.lit) return;
  turn.lit = lit;
  turn.svg.toggleAttribute('data-lit', lit);
  if (!lit) return;
  const { x, y } = turn.wire.getPointAtLength(turn.length*t);
  turn.trail.setAttribute('stroke-dashoffset', .11-t);
  turn.spark.setAttribute('transform', `translate(${x} ${y})`);
}

function illuminatePanel(panel, t) {
  const lit = t > 0 && t < 1;
  if (!lit && !panel.lit) return;
  panel.lit = lit;
  const distance = travelDistance(t, panel.start, panel.middle, panel.end);
  const { x, y } = panel.pages[0].trail.getPointAtLength(distance);
  for (const { svg, trail, spark } of panel.pages) {
    svg.toggleAttribute('data-lit', lit);
    svg.parentElement.style.setProperty('--glint', lit ? `${x / (1600 * .22) * 100}%` : '-100%');
    trail.setAttribute('stroke-dashoffset', (panel.start < panel.end ? .065 : 0) - distance/panel.length);
    spark.setAttribute('transform', `translate(${x} ${y})`);
  }
}

export function setupPrintLight(queue) {
  const grid = document.querySelector('.project-grid');
  const prints = Array.from(grid.querySelectorAll('.print-spread'), spread => {
    const pages = Array.from(spread.querySelectorAll('.project-art'), (art,side) => {
      const svg = art.querySelector('.print-plate svg');
      return { art, svg, press: setupPress(art,spread.dataset.print,side), trail: svg.querySelector('path'), spark: svg.querySelector('g') };
    });
    return { pages, spread };
  });
  const cover = grid.querySelector('.project-featured');
  const back = grid.querySelector('.project-finale');
  let panels = [], turns = [], dirty = true;
  // Re-register the engravings on text reflow, language change and rotation.
  const resize = new ResizeObserver(() => { dirty = true; queue(); });
  resize.observe(grid);
  resize.observe(cover);
  resize.observe(back);
  for (const { pages, spread } of prints) {
    resize.observe(spread);
    pages.forEach(({ art }) => resize.observe(art.closest('details')));
  }
  function layout(box) {
    const folded = matchMedia('(max-width: 760px)').matches;
    const next = [];
    for (const print of prints) {
      const path = print.pages[0].trail;
      if (!print.length) {
        print.length = path.getTotalLength();
        print.edges = [0, 400, 800, 1200, 1600].map(x => distanceAtX(path, print.length, x));
      }
      for (const [i, pages] of (folded ? print.pages.map(p => [p]) : [print.pages]).entries()) {
        const { top, height } = pages[0].art.getBoundingClientRect();
        const { length, edges } = print;
        const [a, middle, b] = folded ? edges.slice(i*2,i*2+3) : [edges[0],edges[2],edges[4]];
        const [start, end] = next.length % 2 ? [b, a] : [a, b];
        const pointY = d => top - box.top + height * path.getPointAtLength(d).y / 500;
        next.push({ pages, length, start, middle, end, entry: pointY(start), exit: pointY(end),
          center: top - box.top + height/2, height, lit: true });
      }
    }
    // The two full-width covers bookend the folded sheets on the left edge.
    const first = cover.getBoundingClientRect(), last = back.querySelector('.art-web').getBoundingClientRect();
    panels = [
      { exit:first.bottom-box.top-first.height*.17 },
      ...next,
      { entry:last.top-box.top+last.height*.38 },
    ];
    while (turns.length >= panels.length) turns.pop().svg.remove();
    for (let i = 0; i < panels.length - 1; i++) {
      turns[i] ??= createTurn(grid);
      placeTurn(turns[i], panels[i].exit, panels[i+1].entry, box.left, i%2 === 1);
    }
    dirty = false;
  }
  return enabled => {
    if (!enabled) {
      for (const spread of prints) for (const page of spread.pages) page.press(1);
      return;
    }
    const box = grid.getBoundingClientRect();
    // Existing turns still occupy the old gutter after a resize, even offscreen.
    const outside = box.top > innerHeight || box.bottom < 0;
    if (outside && !(dirty && turns.length)) return;
    if (dirty) layout(box);
    if (outside) return;
    const at = innerHeight * .52 - box.top;
    const half = p => p.pages ? Math.min(p.height * .53, innerHeight * .32) : 0;
    panels.forEach((p, i) => {
      const duration = half(p);
      if (p.pages) {
        const top = box.top+p.center-p.height/2;
        const reveal = (.9*innerHeight-top)/(.44*innerHeight+Math.min(.3*p.height,.14*innerHeight));
        for (const page of p.pages) page.press(Math.max(0,Math.min(1,reveal)));
        illuminatePanel(p, .5 + (at-p.center)/(2*duration));
      }
      if (i < turns.length) {
        const next = panels[i+1];
        const from = (p.center ?? p.exit) + duration, to = (next.center ?? next.entry) - half(next);
        illuminateTurn(turns[i], (at-from)/(to-from));
      }
    });
  };
}
