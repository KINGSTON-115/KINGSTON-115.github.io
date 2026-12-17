import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// Keep cached styles and scripts in sync with the HTML across Pages deploys.
export function assetUrl(path) {
  const text = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  const version = createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex').slice(0, 12);
  return `${path}?v=${version}`;
}
