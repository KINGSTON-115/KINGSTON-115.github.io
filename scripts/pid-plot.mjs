import { initialKd, simulateResponse, pathFor, plotX, plotY, responsePoints } from '../js/pid-response.mjs';

export const initialResponse = simulateResponse(initialKd);
export function pidPlot({ withNote = false } = {}) {
  const response = initialResponse;
  const path = pathFor(responsePoints(response.samples));
  const verticals = [0, 3, 6, 9, 12].map(t => `<path d="M${plotX(t)} 33V252"/><text x="${plotX(t)}" y="278" text-anchor="middle">${t}${t === 12 ? ' s' : ''}</text>`).join('');
  const levels = [0, .5, 1, 1.5].map(y => `<path d="M48 ${plotY(y)}H495"/><text x="37" y="${plotY(y) + 4}" text-anchor="end">${y.toFixed(1)}</text>`).join('');
  return `<svg class="pid-plot" viewBox="0 0 520 300" aria-hidden="true" focusable="false">
    <g class="scope-grid"><g class="scope-ticks">${verticals}${levels}</g>
      <rect class="scope-band" x="48" y="${plotY(1.02)}" width="447" height="${plotY(.98) - plotY(1.02)}"/>
      <path class="scope-setpoint" d="M48 ${plotY(1)}H495"/>
    </g>
    ${withNote ? `<g class="note-sheet">
      <path class="note-shadow" d="M144 23H364L397 56V266L385 282H144Z"/>
      <path class="note-stock" d="M132 14H355L387 46V265L375 279H132Z"/>
      <path class="note-fold" d="M355 14V46H387Z"/>
      <path class="note-seam" d="M147 17V274" stroke-dasharray="2 4"/>
      <g class="note-punches">${[37, 81, 125, 169, 213, 257].map(y => `<circle cx="139" cy="${y}" r="2.5"/>`).join('')}</g>
      <text class="note-doc-id" x="157" y="41">PID / 001</text>
      <path class="note-rule" d="M157 53H348"/>
      <text class="note-gain" x="156" y="87">Kd ${initialKd.toFixed(1)}</text>
      <text class="note-fixed" x="157" y="106">Kp 9.0   /   Ki 2.0</text>
      <rect class="note-ink" x="155" y="117" width="208" height="84" rx="2"/>
      <path class="note-plot-grid" d="M161 151H357 M161 187H357 M210 125V193 M259 125V193 M308 125V193"/>
      <path class="note-mini-trace" transform="translate(140 114) scale(.438 .29)" d="${path}"/>
      <path class="note-rule" d="M157 216H363" stroke-dasharray="4 3"/>
      <g class="note-stamp" transform="rotate(-4 307 244)">
        <rect x="254" y="229" width="110" height="29" rx="2"/>
        <text x="309" y="249" text-anchor="middle" data-i18n="home.noteDraft">草稿</text>
      </g>
      <path class="note-rule" d="M157 240H212 M157 247H196"/>
    </g>
    ` : ''}<g class="scope-overlay"><path class="scope-reference" d="${path}" opacity="0"/>
    <circle class="scope-peak" cx="${plotX(response.peakTime)}" cy="${plotY(response.peak)}" r="4.5"/></g>
    <path class="scope-trace" d="${path}"/>
  </svg>`;
}
