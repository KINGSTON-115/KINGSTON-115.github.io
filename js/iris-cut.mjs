// Visual registration only: two ink marks on independent illustrations.
// Dimensions and endpoints are in drawing-board CSS pixels, not PID or KB data.
const mix = (a, b, t) => a + (b - a) * t;
function ease(value, start, end) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function irisFrame(t, from, to, width, height) {
  const travel = ease(t, .12, .84);
  const small = Math.min(width, height);
  const x = mix(from.x, to.x, travel);
  const y = mix(from.y, to.y, travel) - small * .095 * 4 * travel * (1 - travel);
  const open = ease(t, .025, .43);
  const close = ease(t, .55, 1);
  const register = mix(mix(from.r, small * .235, open), to.r, close);
  const wipe = mix(mix(from.r, small * .235, open), Math.hypot(width, height), ease(t, .43, .82));
  return { x, y, register, wipe, engraving: ease(t, .10, .36) * (1 - ease(t, .65, .93)),
    plate: 1 - ease(t, .34, .79), rotation: 28 * travel };
}

export function setupIrisCut(art, scopeSection, invalidate) {
  const peak = art.querySelector('.scope-peak');
  const node = art.querySelector('.kb-junction');
  const carrier = art.querySelector('.iris-carrier');
  const dial = carrier.querySelector('.iris-dial');
  let last = -1, dirty = true;
  function refresh() { dirty = true; invalidate(); }
  const observer = new ResizeObserver(refresh);
  [art, peak.ownerSVGElement, node.ownerSVGElement, art.querySelector('.kb-board')].forEach(el => observer.observe(el));
  scopeSection.addEventListener('input', refresh);
  scopeSection.addEventListener('click', refresh);
  return progress => {
    if (progress === last && !dirty) return;
    last = progress; dirty = false;
    if (progress <= 0 || progress >= 1) {
      art.removeAttribute('data-cutting');
      return;
    }
    // Read both actual marks first. This includes the SVG viewBox letterboxing,
    // translated copy reflow and the scale of the opening hero animation.
    const box = art.getBoundingClientRect(), w = art.clientWidth, h = art.clientHeight;
    if (!box.width || !box.height || !w || !h) return;
    const measure = el => {
      const b = el.getBoundingClientRect();
      return { x: (b.left + b.width / 2 - box.left) * w / box.width,
        y: (b.top + b.height / 2 - box.top) * h / box.height, r: b.width * .5 * w / box.width };
    };
    const f = irisFrame(progress, measure(peak), measure(node), w, h);
    const mask = `${f.wipe.toFixed(2)}px at ${f.x.toFixed(2)}px ${f.y.toFixed(2)}px`;
    art.style.setProperty('--iris-window', `circle(${mask})`);
    art.style.setProperty('--iris-negative', `radial-gradient(circle ${mask}, transparent 99%, black 100%)`);
    art.style.setProperty('--iris-plate', f.plate.toFixed(3));
    carrier.setAttribute('transform', `translate(${f.x} ${f.y}) scale(${f.register / 100})`);
    dial.setAttribute('transform', `rotate(${f.rotation})`);
    dial.setAttribute('opacity', f.engraving);
    art.setAttribute('data-cutting', '');
  };
}
