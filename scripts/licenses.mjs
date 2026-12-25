import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Verify every runtime dependency's notice before writing either artifact.
const upstream = {
  EventEmitter3: 'eventemitter3/LICENSE',
  Phaser: 'phaser/LICENSE.md',
  Alegreya: '@fontsource/alegreya/LICENSE',
  NunitoSans: '@fontsource/nunito-sans/LICENSE',
};
const root = fileURLToPath(new URL('../', import.meta.url));
const escapeText = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

export function licenseMarkup(folder) {
  const dir = join(root, folder, 'licenses');
  const files = readdirSync(dir).sort();
  for (const [name, path] of Object.entries(upstream)) {
    const packaged = readFileSync(join(dir, name + '.txt'));
    if (!packaged.equals(readFileSync(join(root, 'node_modules', path)))) {
      throw new Error('License differs from installed package: ' + name);
    }
  }
  const order = ['EventEmitter3.txt', ...files.filter(file => file !== 'EventEmitter3.txt')];
  return order.map(file => {
    const name = file.replace(/\.txt$/, '').replace('NunitoSans', 'Nunito Sans');
    const body = escapeText(readFileSync(join(dir, file), 'utf8'));
    return '<section lang="en"><h3>' + escapeText(name) + '</h3><pre>' + body + '</pre></section>';
  }).join('\n');
}
