// The wide print and the two single-page crops use the same unscaled drawing.
// Locate the fold by x, not by half the path length: the two curves differ.
export function foldDistance(path, length) {
  let lo = 0, hi = length;
  for (let i = 0; i < 15; i++) {
    const mid = (lo + hi) / 2;
    if (path.getPointAtLength(mid).x < 800) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export function travelDistance(left, right, viewport, fold, length) {
  // Signed distances from the viewport centre. When the two images straddle
  // it equally, the light leaves the first crop and enters the second.
  const middle = (left + right) / 2 - viewport * .52;
  const range = (right - left) / 2 + viewport * .33;
  const t = Math.min(1, Math.max(-1, -middle / range));
  return fold + t * (t < 0 ? fold : length - fold);
}

export function setupPrintLight() {
  const prints = Array.from(document.querySelectorAll('.print-spread'), spread => {
    const pages = Array.from(spread.querySelectorAll('.project-art'), art => {
      const svg = art.querySelector('.print-plate svg');
      return { art, svg, trail: svg.querySelector('path'), spark: svg.querySelector('g') };
    });
    return { pages };
  });
  const centre = ({ art }) => {
    const rect = art.getBoundingClientRect();
    return rect.top + rect.height / 2;
  };
  return visible => {
    for (const print of prints) {
      const [left, right] = print.pages;
      if (!visible.has(left.art) && !visible.has(right.art)) continue;
      if (!print.length) {
        print.length = left.trail.getTotalLength();
        if (!print.length) continue;
        print.fold = foldDistance(left.trail, print.length);
      }
      const distance = travelDistance(centre(left), centre(right), innerHeight, print.fold, print.length);
      if (distance === print.last) continue;
      print.last = distance;
      const { x, y } = left.trail.getPointAtLength(distance);
      for (const { svg, trail, spark } of print.pages) {
        const lit = distance > 0 && distance < print.length;
        svg.toggleAttribute('data-lit', lit);
        // Move the 22%-wide reflection by the same distance as the spark.
        svg.parentElement.style.setProperty('--glint', lit ? `${x / (1600 * .22) * 100}%` : '-100%');
        trail.setAttribute('stroke-dashoffset', .065 - distance / print.length);
        spark.setAttribute('transform', `translate(${x} ${y})`);
      }
    }
  };
}
