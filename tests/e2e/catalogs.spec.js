import { test } from 'node:test';
import assert from 'node:assert/strict';
import { catalogs } from '../../src/ui/catalogs.js';

test('English and Russian have complete text and matching placeholders', () => {
  const { en, ru } = catalogs;
  assert.deepEqual(Object.keys(catalogs).sort(), ['en', 'ru']);
  assert.deepEqual(Object.keys(en).sort(), Object.keys(ru).sort());
  assert.ok(Object.keys(en).length > 0);
  const parameters = text => (text.match(/\$?\{\{?\s*\w+\s*\}\}?|%(?:\d+\$)?[sdf]/g) || []).sort();
  for (const key of Object.keys(en)) {
    for (const locale of ['en', 'ru']) {
      const text = catalogs[locale][key];
      assert.equal(typeof text, 'string', locale + '.' + key);
      assert.match(text, /\S/, locale + '.' + key);
    }
    assert.deepEqual(parameters(en[key]), parameters(ru[key]), key);
  }
});
