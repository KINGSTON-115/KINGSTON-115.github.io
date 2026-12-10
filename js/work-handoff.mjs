// A match on shape, not a connection between project data. Both rectangles
// are measured in viewport CSS pixels, including the folder SVG's letterbox.
const clamp = n => Math.max(0, Math.min(1, n));
const ease = (t, start, end) => {
  const u = clamp((t - start) / (end - start));
  return u * u * (3 - 2 * u);
};
const mix = (a, b, t) => a + (b - a) * t;
export function ruleFrame(t, source, dock) {
  // Lift the edge off the drawing; the leading end finds the page margin
  // before the trailing end closes up to the width of the chapter rule.
  const left = mix(source.left, dock.left, ease(t, .18, .87));
  const right = mix(source.right, dock.right, ease(t, .35, 1));
  return {
    left, width: right - left,
    y: mix(source.y, dock.y, ease(t, .035, .78)),
    ink: 1 - ease(t, 0, .42),
    label: ease(t, .91, 1),
  };
}

export function setupWorkHandoff(art, work, invalidate) {
  const edge = art.querySelector('.kb-folder-edge');
  const dock = work.querySelector('.work-rule');
  const traveller = document.querySelector('.travelling-rule');
  const observer = new ResizeObserver(invalidate);
  [edge.ownerSVGElement, work.querySelector('.work-folio'), document.querySelector('#knowledge-story')].forEach(el => observer.observe(el));
  let phase;
  function setPhase(next) {
    if (next === phase) return;
    phase = next;
    traveller.hidden = next !== 'travel';
    art.toggleAttribute('data-edge-lifted', next === 'travel');
    work.toggleAttribute('data-receiving', next === 'before' || next === 'travel');
    if (next === 'before') work.style.setProperty('--arrival-label', '0');
    if (next !== 'travel') art.style.setProperty('--sheet-ink', next === 'after' ? '0' : '1');
  }
  return enabled => {
    if (!enabled) { setPhase('static'); return; }
    const dest = dock.getBoundingClientRect();
    const narrow = innerWidth <= 760;
    const start = narrow ? Math.min(innerHeight * .68, art.clientHeight + 175) : innerHeight * .94;
    const end = narrow ? start - Math.min(150, innerHeight * .24) : innerHeight * .49;
    const t = (start - dest.y) / (start - end);
    if (t <= 0 || t >= 1) { setPhase(t <= 0 ? 'before' : 'after'); return; }
    const from = edge.getBoundingClientRect();
    const f = ruleFrame(t, from, dest);
    setPhase('travel');
    art.style.setProperty('--sheet-ink', f.ink.toFixed(3));
    work.style.setProperty('--arrival-label', f.label.toFixed(3));
    traveller.style.transform = `translate(${f.left}px, ${f.y}px) scaleX(${f.width})`;
  };
}
