import { writeFile } from 'node:fs/promises';
import { notebookPage } from './notebook.mjs';
import { parkPage } from './park.mjs';
import { galleryPage } from './museum.mjs';
import { build } from 'esbuild';
import { localizeMarkup, languagePicker } from './i18n-markup.mjs';

const options = { bundle:true, minify:true, format:'iife', outdir:'js', entryNames:'[name].min', legalComments:'inline' };
await Promise.all([
  build({ ...options, entryPoints: ['js/i18n.js','js/gallery.mjs','js/notebook.mjs'] }),
  // As with spatial.min.js, emit Three's multiline shaders as escaped strings.
  build({ ...options, entryPoints: ['js/park.mjs'], supported:{'template-literal':false} }),
]);
for (const [page, namespace] of [['articles', 'archive'], ['gallery', 'gallery'], ['game', 'game']]) {
  const path = new URL(`../${page}.html`, import.meta.url);
  let html = page === 'gallery' ? galleryPage() : page === 'game' ? parkPage() : notebookPage();
  if (!/src="js\/i18n\.min\.js[?"]/.test(html)) html = html.replace('</head>', '    <script src="js/i18n.min.js"></script>\n</head>');
  if (!html.includes('data-language-picker role=')) html = html.replace('</body>', `    ${languagePicker('language-floating')}\n</body>`);
  await writeFile(path, localizeMarkup(html, namespace));
}
console.log('Built shared Chinese/English translations for all four pages.');
