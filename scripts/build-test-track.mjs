import { writeFile } from 'node:fs/promises';
import { trackPoint } from '../js/mobius-geometry.mjs';

const scale = 117;
const point = u => {
  const [x, y] = trackPoint(u);
  return [300 + x * scale, 300 - y * scale];
};
function road(start) {
  const points = Array.from({ length: 121 }, (_, i) => point(start + Math.PI * i / 120).map(n => n.toFixed(2)).join(','));
  const d = `M${points.join(' L')}`;
  return `<g fill="none" stroke-linejoin="round"><path d="${d}" stroke="#121810" stroke-width="58"/><path d="${d}" stroke="#a8bd7b" stroke-width="53"/><path d="${d}" stroke="#353d32" stroke-width="49"/><path d="${d}" stroke="#e6ecd4" stroke-width="2.2" stroke-dasharray="6 6"/></g>`;
}
const [x, y] = point(.92), [nextX, nextY] = point(.921);
const angle = Math.atan2(nextY - y, nextX - x) * 180 / Math.PI;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
<defs><pattern id="grid" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" fill="none" stroke="#56624a" stroke-width=".6"/></pattern></defs>
<rect x="36" y="98" width="528" height="404" fill="url(#grid)" opacity=".42"/>
${road(Math.PI / 2)}${road(-Math.PI / 2)}
<g transform="translate(${x} ${y}) rotate(${angle})">
<path d="M12 -4L31 -12V12L12 4Z" fill="#d1ff54" opacity=".22"/>
<path d="M29 -11V11" stroke="#e9ffb0" stroke-width="2.4" stroke-dasharray="2 2"/>
<g fill="#141714" stroke="#87927b"><rect x="-15" y="-14" width="11" height="7" rx="2"/><rect x="-15" y="7" width="11" height="7" rx="2"/><rect x="7" y="-13" width="9" height="6" rx="2"/><rect x="7" y="7" width="9" height="6" rx="2"/></g>
<path d="M-17 -7H7L17 -4V4L7 7H-17Z" fill="#d1ff54" stroke="#20291b" stroke-width="2"/><rect x="-8" y="-4" width="11" height="8" rx="2" fill="#25322a"/><path d="M14 -7V7" stroke="#fcffe8" stroke-width="3"/>
</g></svg>`;
await writeFile(new URL('../assets/test-track.svg', import.meta.url), svg + '\n');
