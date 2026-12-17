import { initialKd, simulateResponse, pathFor, plotX, plotY, responsePoints } from '../js/pid-response.mjs';

export const initialResponse = simulateResponse(initialKd);
export function pidPlot({ interactive = false } = {}) {
  const response = initialResponse;
  const path = pathFor(responsePoints(response.samples));
  const verticals = [0, 3, 6, 9, 12].map(t => `<path d="M${plotX(t)} 33V252"/><text x="${plotX(t)}" y="278" text-anchor="middle">${t}${t === 12 ? ' s' : ''}</text>`).join('');
  const levels = [0, .5, 1, 1.5].map(y => `<path d="M48 ${plotY(y)}H495"/><text x="37" y="${plotY(y) + 4}" text-anchor="end">${y.toFixed(1)}</text>`).join('');
  const hatching = interactive ? `
    <defs><pattern id="scope-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
      <path d="M1 0V4" stroke="var(--acid)" stroke-width="1.6"/>
    </pattern></defs>
    <path class="scope-wash" fill="url(#scope-hatch)"/>` : '';
  return `<svg class="pid-plot" viewBox="0 0 520 300" aria-hidden="true" focusable="false">${hatching}
    <g class="scope-grid"><g class="scope-ticks">${verticals}${levels}</g>
      <rect class="scope-band" x="48" y="${plotY(1.02)}" width="447" height="${plotY(.98) - plotY(1.02)}"/>
      <path class="scope-setpoint" d="M48 ${plotY(1)}H495"/>
    </g>
    <path class="scope-reference" d="${path}" opacity="0"/>
    <path class="scope-trace" d="${path}"/>
    <circle class="scope-peak" cx="${plotX(response.peakTime)}" cy="${plotY(response.peak)}" r="4.5"/>
  </svg>`;
}
