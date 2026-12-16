import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { initial } from './charles-mark.mjs';

const mark = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -5 80 80">
  <rect x="-6" y="-5" width="80" height="80" rx="18" fill="#10110f"/>
  <path d="${initial}" stroke="#d1ff54" stroke-width="7" stroke-linecap="round" fill="none"/>
</svg>
`);
await writeFile(new URL('../assets/charles.svg', import.meta.url), mark);
for (const [size, suffix] of [[32, '32'], [180, 'touch']]) {
  const image = sharp(mark, { density: 288 }).resize(size, size);
  if (size === 180) image.flatten({ background: '#10110f' });
  await writeFile(new URL(`../assets/charles-${suffix}.png`, import.meta.url), await image.png().toBuffer());
}
