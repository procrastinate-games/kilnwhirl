// Run after npm run build. Make a separate offline review copy, leaving dist intact.
import { licenseMarkup } from './licenses.mjs';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const output = join(root, 'output', 'Kilnwhirl.html');
const read = path => readFileSync(path, 'utf8');
const dataURL = (path, type) => 'data:' + type + ';base64,' + readFileSync(path).toString('base64');

const html = read(join(dist, 'index.html'));
const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="(\.\/assets\/[^"]+\.js)"[^>]*><\/script>/g)];
const styles = [...html.matchAll(/<link\b[^>]*\bhref="(\.\/assets\/[^"]+\.css)"[^>]*>/g)];
if (scripts.length !== 1 || styles.length !== 1 || html.includes('modulepreload')) {
  throw new Error('Expected the single JS and CSS bundle from the Kilnwhirl Vite build.');
}

const bundle = read(join(dist, scripts[0][1]));
if (!bundle.includes('./studio.mp3')) throw new Error('Music reference missing in build.');
const script = bundle
  .replaceAll('./studio.mp3', dataURL(join(dist, 'studio.mp3'), 'audio/mpeg'))
  .replace(/<(?=\/?script\b|!--)/gi, '\\x3c');

const cssPath = join(dist, styles[0][1]);
const css = read(cssPath)
  .replace(/url\((["']?)(\.\/[^"')]+)\1\)/g, (_, quote, url) => {
    if (!url.endsWith('.woff2')) throw new Error('Unrecognized CSS asset ' + url);
    return 'url("' + dataURL(resolve(dirname(cssPath), url), 'font/woff2') + '")';
  })
  .replace(/<(?=\/style\b)/gi, '\\3c ');

// The standard entry already contains the accessible, fully inline notices.
if (!html.includes(licenseMarkup('dist'))) {
  throw new Error('Missing or stale license notices. Rebuild the distribution first.');
}

const standalone = html
  .replace(styles[0][0], () => '<style>' + css + '</style>')
  .replace(scripts[0][0], () => '<script type="module">' + script + '\n</script>');

mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, standalone);
console.log(output, Buffer.byteLength(standalone), 'bytes');
