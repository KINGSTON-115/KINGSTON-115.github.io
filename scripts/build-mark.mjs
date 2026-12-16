import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';

const mark = await readFile(new URL('../assets/charles.svg', import.meta.url));
for (const [size, suffix] of [[32, '32'], [180, 'touch']]) {
  const image = sharp(mark, { density: 288 }).resize(size, size);
  if (size === 180) image.flatten({ background: '#10110f' });
  await writeFile(new URL(`../assets/charles-${suffix}.png`, import.meta.url), await image.png().toBuffer());
}
