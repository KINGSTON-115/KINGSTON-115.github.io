import { trackPoint } from './mobius-geometry.mjs';

// Desktop chapter spacing stops growing at about 1200px. Use that same
// reading depth for scroll cues and shortcuts, even on a portrait monitor.
export const storyDepth = height => Math.min(height, 1200);

// Positions are measured in document pixels. The pinned board takes up part
// of the reading area on phones, even when the address bar changes height.
export function storyProgress({ y, height, boardBottom, drive, scope, metrics, note, motion }) {
  // On short landscape screens the fixed header and the heading's own
  // top padding can exceed half the viewport. A deep link must settle too.
  const depth = storyDepth(height);
  const anchor = boardBottom ? boardBottom + 110 : Math.max(240, depth * .5);
  const driveEnd = Math.max(1, drive - anchor);
  const scopeEnd = scope - anchor;
  const scopeStart = driveEnd + (scopeEnd - driveEnd) * .4;
  // Keep the plot intact while its input and results are being read. Only
  // the gap between the results and the next heading belongs to the iris.
  const noteStart = Math.max(scopeEnd, metrics - (boardBottom || depth * .22));
  const noteEnd = note - (boardBottom ? boardBottom + 85 : Math.max(240, depth * .36));
  function progress(start, end) {
    const t = Math.max(0, Math.min(1, (y - start) / Math.max(1, end - start)));
    return motion ? t : Number(t >= .5);
  }
  return {
    track: progress(0, driveEnd),
    scope: progress(scopeStart, scopeEnd),
    note: progress(noteStart, noteEnd),
  };
}

// An eight has two arcs between its outermost points. Retract the return
// arc first: blending the entire closed loop into the plot tied a knot.
export function createTrackTrace(count) {
  const last = count - 1;
  const road = Array.from({ length: 2 * last + 1 }, (_, i) => {
    const [x, y, z] = trackPoint(Math.PI * (1.5 - i / last));
    // Project into the plot's 520 × 300 viewBox, including the overpass.
    const scale = 105 * 8 / (8 - z);
    return [260 + x * scale, 150 - y * scale];
  });
  function ease(t) {
    const p = Math.min(1, Math.max(0, t));
    return p * p * (3 - 2 * p);
  }
  return (progress, response) => {
    if (progress >= 1) return response;
    if (progress < .46) {
      const tip = last * (2 - ease((progress - .06) / .4));
      const i = Math.floor(tip);
      const points = road.slice(0, i + 1);
      if (tip > i) points.push(road[i].map((n, axis) => n + (road[i + 1][axis] - n) * (tip - i)));
      return points;
    }
    const xMix = ease((progress - .46) / .4);
    const yMix = ease((progress - .46) / .54);
    return response.map(([x, y], i) => [road[i][0] + (x - road[i][0]) * xMix,
      road[i][1] + (y - road[i][1]) * yMix]);
  };
}
