import { readFile, writeFile } from 'node:fs/promises';
import { galleryPage } from './museum.mjs';
import { build } from 'esbuild';
import { localizeMarkup, languagePicker } from './i18n-markup.mjs';

await build({ entryPoints: ['js/i18n.js','js/gallery.mjs'], bundle:true, minify:true, format:'iife', outdir:'js', entryNames:'[name].min', legalComments:'inline' });
for (const [page, namespace] of [['articles', 'archive'], ['gallery', 'gallery'], ['game', 'game']]) {
  const path = new URL(`../${page}.html`, import.meta.url);
  let html = page === 'gallery' ? galleryPage() : await readFile(path, 'utf8');
  if (!/src="js\/i18n\.min\.js[?"]/.test(html)) html = html.replace('</head>', '    <script src="js/i18n.min.js"></script>\n</head>');
  if (!html.includes('data-language-picker role=')) html = html.replace('</body>', `    ${languagePicker(`language-floating${page === 'game' ? ' language-game' : ''}`)}\n</body>`);
  if (page === 'game' && !html.includes('language-overlay')) {
    html = html.replace(/(<button id="(?:startButton|resumeButton|restartButton)"[^>]*>[\s\S]*?<\/button>)/g, `$1\n        ${languagePicker('language-overlay')}`);
  }
  await writeFile(path, localizeMarkup(html, namespace));
}
console.log('Built shared Chinese/English translations for all four pages.');
