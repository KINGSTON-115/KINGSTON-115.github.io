import { plates } from './print-composition.mjs';

// Reuse plate 09's engraved keyboard mark in every listening position.
const note = plates.find(plate=>plate.id==='piano').icon;
export const musicButton = `<button type="button" class="music-toggle" data-music hidden aria-pressed="false" aria-label="" data-i18n-aria-label="common.musicLabel" title="" data-i18n-title="common.musicPlay">
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${note}"/></svg>
  <span class="sound-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
</button>`;

export const musicCredit = `<div class="music-credit">${musicButton}
  <div><span data-i18n="common.track"></span><small data-i18n="common.scoreCredit"></small></div>
</div>`;
