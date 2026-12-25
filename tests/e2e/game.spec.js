import { readFileSync } from "node:fs";
import { test, expect } from '../../scripts/browser-test.mjs';
import { catalogs } from '../../src/ui/catalogs.js';

const state = page => page.evaluate(() => JSON.parse(window.render_game_to_text()));
const advance = (page, ms) => page.evaluate(dt => window.advanceTime(dt), ms);
const press = (page, touch, selector) => touch ? page.locator(selector).tap() : page.locator(selector).click();

const errors = new WeakMap();
test.beforeEach(async ({ page }) => {
  // The CDP helper shares one Chrome profile. Isolate tabs while allowing reloads.
  await page.addInitScript(() => {
    if (sessionStorage.getItem('fresh-tab')) return;
    for (const key of ['locale', 'muted', 'best']) localStorage.removeItem('pg:kilnwhirl:' + key);
    sessionStorage.setItem('fresh-tab', 'yes');
  });
  const messages = [];
  errors.set(page, messages);
  page.on('pageerror', e => messages.push(String(e)));
  page.on('console', msg => { if (msg.type() === 'error') messages.push(msg.text()); });
});
test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]));

async function open(page, url = './?qa') {
  await page.goto(url);
  await page.waitForFunction(() => {
    const canvas = document.querySelector('#wheel canvas');
    return window.render_game_to_text && canvas &&
      canvas.getContext('2d').getImageData(canvas.width / 2, canvas.height / 2, 1, 1).data[3] === 255;
  });
  await page.evaluate(async () => { await document.fonts.ready; });
  expect(await state(page)).toMatchObject({ mode: 'title', score: 0, remaining: 90000, lane: 1 });
}

async function view(page, name) {
  // Check visible UI, not the intentionally cropped illustrated background.
  const layout = await page.evaluate(() => {
    const selectors = 'button,h1,.stat,.instructions,.controls,.feedback,.version,.record,canvas';
    const faults = [];
    for (const element of document.querySelectorAll(selectors)) {
      const r = element.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const label = element.id || element.className || element.tagName;
      if (r.x < -1 || r.y < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) {
        faults.push([label, r.toJSON()]);
      }
      if (element.matches('button') && Math.min(element.offsetHeight, element.offsetWidth) < 44) {
        faults.push([label, 'small target']);
      }
    }
    const plate = document.querySelector('#wheel canvas').getBoundingClientRect();
    return { faults, diameter: plate.width, aspect: plate.width / plate.height };
  });
  const image = await page.screenshot({ path: test.info().outputPath(name + '.png') });
  expect(image.length).toBeGreaterThan(10000);
  expect(layout.faults, name).toEqual([]);
  expect(layout.diameter).toBeGreaterThan(230);
  expect(layout.aspect).toBeCloseTo(1);
}

test('English default and language switching on a Russian browser', async ({ page, hasTouch }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'language', { value: 'ru-RU' }));
  const tap = selector => press(page, hasTouch, selector);
  await open(page);
  await expect(page.locator('#action')).toHaveText(catalogs.en.play);
  await view(page, 'title-en');
  await page.locator('#language').press('Enter');
  await expect(page.locator('#choices button')).toHaveCount(2);
  await expect(page.locator('[data-lang=ru]')).toHaveText('Русский');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.locator('#action')).toHaveText(catalogs.ru.play);
  await view(page, 'title-ru');
  await tap('#mute');
  await tap('#action');
  await expect(page.locator('#pause')).toBeVisible();
  expect(await state(page)).toMatchObject({ locale: 'ru', muted: true, mode: 'playing', lane: 1 });
  await advance(page, 625);
  await view(page, 'game-ru');
  await tap('#pause');
  await expect(page.locator('#action')).toHaveText(catalogs.ru.resume);
  const paused = await state(page);
  expect(paused).toMatchObject({ mode: 'paused', remaining: 89375, score: 100 });
  await advance(page, 45000);
  await view(page, 'pause-ru');
  await tap('#language');
  await tap('[data-lang=en]');
  await expect(page.locator('#action')).toHaveText(catalogs.en.resume);
  expect(await state(page)).toEqual({ ...paused, locale: 'en' });
  await tap('#language');
  await tap('[data-lang=ru]');
  await tap('#action');
  await expect(page.locator('#pause')).toBeVisible();
  await page.keyboard.press('Space');
  expect(await state(page)).toMatchObject({ lane: 0, mode: 'playing', score: 100 });
  await tap('#wheel');
  expect(await state(page)).toMatchObject({ lane: 1 });
  await advance(page, 89375);
  await expect(page.locator('#action')).toHaveText(catalogs.ru.restart);
  await view(page, 'results-ru');
  const { score } = await state(page);
  await open(page);
  expect(await state(page)).toMatchObject({ locale: 'ru', muted: true, best: score });
});

test('perfect game and independent replays preserve high score', async ({ page, hasTouch }) => {
  await open(page);
  await page.keyboard.press('Space');
  let score = 0;
  // Read only the visible pattern. Switch by input in the gaps, never write game state.
  for (let lap = 1; lap <= 15; lap++) {
    const tier = lap <= 4 ? 1 : lap <= 9 ? 2 : 3;
    const duration = [0, 7500, 6000, 5000][tier];
    const start = await state(page);
    expect(start).toMatchObject({ mode: 'playing', tier, lap, fired: lap - 1, multiplier: Math.min(lap, 5) });
    expect(start.marks).toHaveLength(6);
    let elapsed = 0, current = start;
    for (let i = 0; i < 6; i++) {
      const target = start.marks[i];
      expect(target.result).toBeNull();
      if (current.lane !== target.lane) {
        if (tier === 1) await press(page, hasTouch, '#wheel');
        else await page.keyboard.press('Space');
      }
      const end = Math.round((i + 1) * duration / 6);
      await advance(page, end - elapsed);
      elapsed = end;
      score += Math.min(lap, 5) * 100;
      current = await state(page);
      expect(current.score).toBe(score);
    }
    if (lap === 1) await view(page, 'first-fire');
  }
  expect(await state(page)).toMatchObject({
    mode: 'over', score: 39000, best: 39000, combo: 90, fired: 15, remaining: 0,
  });
  await view(page, 'perfect-run');
  await press(page, hasTouch, '#action');
  await expect(page.locator('#pause')).toBeVisible();
  for (let i = 0; i < 3; i++) {
    expect(await state(page)).toMatchObject({
      mode: 'playing', lap: 1, tier: 1, score: 0, fired: 0, combo: 0, remaining: 90000, lane: 1,
    });
    await page.keyboard.press('Space');
    await advance(page, 625);
    expect(await state(page)).toMatchObject({ score: 0, notice: 'miss', combo: 0 });
    await advance(page, 89375);
    expect(await state(page)).toMatchObject({ mode: 'over', best: 39000 });
    expect((await state(page)).score).toBeLessThan(39000);
    await page.keyboard.press('Enter');
  }
  await open(page);
  expect((await state(page)).best).toBe(39000);
});

test('invalid and blocked storage both allow fresh games', async ({ page, hasTouch }) => {
  await page.addInitScript(() => {
    localStorage.setItem('pg:kilnwhirl:locale', 'fr');
    localStorage.setItem('pg:kilnwhirl:muted', 'truthy');
    localStorage.setItem('pg:kilnwhirl:best', 'Infinity');
  });
  await open(page);
  expect(await state(page)).toMatchObject({ locale: 'en', muted: false, best: 0 });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage blocked', 'SecurityError'); },
    });
  });
  await open(page);
  expect(await page.evaluate(() => {
    try { return Boolean(localStorage); } catch { return false; }
  })).toBe(false);
  await page.keyboard.press('m');
  await press(page, hasTouch, '#wheel');
  await advance(page, 90000);
  const result = await state(page);
  expect(result).toMatchObject({ mode: 'over', best: result.score, muted: true });
  expect(result.score).toBeGreaterThan(0);
});

test('normal entry point advances in real time, pauses, and resumes in landscape', async ({ page, isMobile }) => {
  await open(page, './');
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await state(page)).score).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  expect((await state(page)).mode).toBe('paused');
  if (isMobile) await page.setViewportSize({ width: 640, height: 360 });
  await view(page, 'pause-en');
  await page.keyboard.press('p');
  expect((await state(page)).mode).toBe('playing');
  await view(page, 'playing-en');
});

test('all licenses are readable from the title without starting a round', async ({ page, hasTouch }) => {
  await open(page);
  const expected = ['eventemitter3/LICENSE', '@fontsource/alegreya/LICENSE',
    '@fontsource/nunito-sans/LICENSE', 'phaser/LICENSE.md'].map(path =>
    readFileSync('node_modules/' + path, 'utf8').replaceAll('\r\n', '\n'));
  for (const lang of ['en', 'ru']) {
    if (lang === 'ru') {
      await press(page, hasTouch, '#language');
      await press(page, hasTouch, '[data-lang=ru]');
    }
    if (hasTouch) await page.locator('#show-licenses').tap();
    else await page.locator('#show-licenses').press('Enter');
    await expect(page.locator('#licenses')).toBeVisible();
    await expect(page.locator('#licenses-title')).toHaveText(catalogs[lang].licenses);
    const notices = await page.evaluate(() => {
      const box = document.getElementById('notices');
      box.scrollTop = box.scrollHeight;
      return {
        text: [...box.querySelectorAll('pre')].map(el => el.textContent),
        scrollable: box.scrollTop > 0 && box.scrollWidth <= box.clientWidth,
      };
    });
    expect(notices.text).toEqual(expected);
    expect(notices.scrollable).toBe(true);
    if (hasTouch) await page.locator('#licenses-close').tap();
    else await page.keyboard.press('Escape');
    await expect(page.locator('#licenses')).toBeHidden();
    expect(await state(page)).toMatchObject({ mode: 'title', locale: lang, remaining: 90000 });
  }
});
