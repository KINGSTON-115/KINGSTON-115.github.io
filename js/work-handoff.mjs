// A match on shape, not a connection between project data. Both rectangles
// are measured in viewport CSS pixels, including the folder SVG's letterbox.
const clamp = n => Math.max(0, Math.min(1, n));
const ease = (t, start, end) => {
  const u = clamp((t - start) / (end - start));
  return u * u * (3 - 2 * u);
};
const mix = (a, b, t) => a + (b - a) * t;
const lerpPoint = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const coords = p => p.map(n => Number(n.toFixed(2))).join(' ');

// De Casteljau subdivision: clip a cubic to the ink between the nib and the
// receding tail without measuring a changing SVG path in the layout loop.
function split([a, b, c, d], t) {
  const ab = lerpPoint(a, b, t), bc = lerpPoint(b, c, t), cd = lerpPoint(c, d, t);
  const abc = lerpPoint(ab, bc, t), bcd = lerpPoint(bc, cd, t), p = lerpPoint(abc, bcd, t);
  return [[a, ab, abc, p], [p, bcd, cd, d]];
}
function trace(segments, tail, nib) {
  const commands = [];
  let point;
  for (let i = Math.floor(tail); i < Math.ceil(nib); i++) {
    const lo = clamp(tail - i), hi = clamp(nib - i);
    const segment = segments[i];
    const line = segment.length === 2;
    let part = segment;
    if (line) part = [lerpPoint(...segment, lo), lerpPoint(...segment, hi)];
    else {
      if (hi < 1) part = split(part, hi)[0];
      if (lo > 0) part = split(part, lo / hi)[1];
    }
    if (!commands.length) commands.push('M' + coords(part[0]));
    commands.push((line ? 'L' : 'C') + part.slice(1).map(coords).join(' '));
    point = part.at(-1);
  }
  return { d: commands.join(' '), point };
}

export function ruleFrame(t, source, dock, width) {
  const narrow = width <= 760, dir = narrow ? 1 : -1;
  const sy = source.y, dy = dock.y + dock.height / 2;
  const gap = Math.max(0, dy - sy);
  // On phones write to the right of the reading column. On desktop use the
  // space between the drawing and the folio. Leave room below for the exit.
  const r = Math.max(5, Math.min(narrow ? 42 : 66, width * .10, gap * .32));
  const cx = narrow ? width * .57 : mix(dock.right, source.left, .64);
  const cy = dy - Math.min(gap * .26, r * 1.55);
  const h = (x, y) => [cx + dir * x * r, cy + y * r];
  const tip = h(0, 0), notch = h(.04, -.86), lobe1 = h(.94, -.96), lobe2 = h(-.88, -1.02);
  const start = [narrow ? source.left : source.right, sy];
  const lift = [narrow ? source.right : source.left, sy];
  const land = [dock.right, dy];
  const segments = [
    [start, lift],
    [lift, [lift[0] + dir * r * .85, sy], h(-1.55, .66), tip],
    [tip, h(.24, -.21), h(1.05, -.58), lobe1],
    [lobe1, h(.82, -1.35), h(.34, -1.36), notch],
    [notch, h(-.29, -1.29), h(-.74, -1.37), lobe2],
    [lobe2, h(-1.09, -.60), h(-.30, -.21), tip],
    [tip, h(.53, .40), [mix(cx, dock.right, .61), dy], land],
    [land, [dock.left, dy]],
  ];
  // The whole loop remains visible between .55 and .77. Nothing runs on a
  // clock: reversing a scroll follows exactly the same wet edge back.
  const nib = 1 + ease(t, 0, .24) + 4 * ease(t, .21, .55) + ease(t, .59, .91) + ease(t, .89, 1);
  const tail = ease(t, 0, .22) + ease(t, .16, .47) + 4 * ease(t, .77, .95) + ease(t, .90, 1);
  return { ...trace(segments, tail, nib), glow: ease(t, 0, .15) * (1 - ease(t, .90, 1)),
    ink: 1 - ease(t, 0, .34), sky: 1 - ease(t, 0, .78), label: ease(t, .91, 1) };
}

// A tall viewport may show the folio while the iris is still opening.
// Keep the folder intact until its own section has reached the header.
export function handoffProgress(dockY, height, noteTop, boardHeight) {
  const start = boardHeight ? Math.min(height * .82, boardHeight + 205)
    : Math.min(height * .94, dockY - noteTop + 30);
  const landing = boardHeight ? start - Math.min(210, height * .36) : start * .49 / .94;
  const end = Math.min(start - 1, Math.max(175, landing));
  return clamp((start - dockY) / (start - end));
}

export function setupWorkHandoff(art, work, invalidate) {
  const edge = art.querySelector('.kb-folder-edge');
  const dock = work.querySelector('.work-rule');
  const traveller = document.querySelector('.travelling-rule');
  const stroke = traveller.querySelector('path');
  const pen = traveller.querySelector('.nib');
  const note = document.querySelector('#knowledge-story');
  const observer = new ResizeObserver(invalidate);
  [edge.ownerSVGElement, work.querySelector('.work-folio'), note].forEach(el => observer.observe(el));
  let phase;
  function setPhase(next) {
    if (next === phase) return;
    phase = next;
    traveller.hidden = next !== 'travel';
    art.toggleAttribute('data-edge-lifted', next === 'travel');
    work.toggleAttribute('data-receiving', next === 'before' || next === 'travel');
    if (next === 'before') work.style.setProperty('--arrival-label', '0');
    if (next !== 'travel') {
      const ink = next === 'after' ? '0' : '1';
      art.style.setProperty('--sheet-ink', ink);
      art.style.setProperty('--sky-ink', ink);
    }
  }
  return enabled => {
    if (!enabled) { setPhase('static'); return; }
    const dest = dock.getBoundingClientRect();
    const t = handoffProgress(dest.y, innerHeight, note.getBoundingClientRect().top, innerWidth <= 760 ? art.clientHeight : 0);
    if (t <= 0 || t >= 1) { setPhase(t <= 0 ? 'before' : 'after'); return; }
    const from = edge.getBoundingClientRect();
    const f = ruleFrame(t, from, dest, innerWidth);
    setPhase('travel');
    art.style.setProperty('--sheet-ink', f.ink.toFixed(3));
    art.style.setProperty('--sky-ink', f.sky.toFixed(3));
    work.style.setProperty('--arrival-label', f.label.toFixed(3));
    stroke.setAttribute('d', f.d);
    pen.setAttribute('transform', `translate(${coords(f.point)})`);
    pen.setAttribute('opacity', f.glow.toFixed(3));
  };
}
