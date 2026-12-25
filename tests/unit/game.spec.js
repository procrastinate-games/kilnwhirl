import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../../src/core/GameState.js';
import { eventBus, Events } from '../../src/core/EventBus.js';

const storage = new Map();
const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
beforeEach(() => {
  storage.clear();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
  });
});
afterEach(() => {
  eventBus.removeAll();
  if (original) Object.defineProperty(globalThis, 'localStorage', original);
  else delete globalThis.localStorage;
});

function playPlate(state, duration) {
  // Act once if needed halfway between consecutive judgements, using
  // only the visible pattern. Integer timestamps also work at tier 3.
  let previous = 0;
  for (const [i, mark] of state.marks.entries()) {
    if (state.lane !== mark.lane) state.act();
    const next = Math.round((i + 1) * duration / 6);
    state.advance(next - previous);
    assert.equal(mark.result, 'hit');
    previous = next;
  }
}

test('the title previews the opening plate and only the diamond midpoint scores', () => {
  const state = new GameState(67);
  assert.equal(state.mode, 'title');
  assert.equal(state.marks[0].lane, 1);
  const preview = structuredClone(state.marks);
  state.advance(500);
  state.act();
  assert.deepEqual(state.marks, preview);
  state.advance(624);
  assert.equal(state.score, 0);
  state.advance(1);
  assert.equal(state.score, 100);
  assert.equal(state.notice, 'hit');
  state.advance(624);
  assert.equal(state.notice, '');
  assert.equal(state.score, 100);
  state.advance(626);
  assert.equal(state.marks[1].result, 'miss');
  assert.equal(state.notice, 'miss');
  assert.equal(state.score, 100);
  assert.equal(state.combo, 0);
});

test('each generated route is playable through all tiers with no triples or forced blind switches', () => {
  const openings = new Set();
  for (let i = 0; i < 256; i++) {
    const state = new GameState(i * 2 ** 24);
    openings.add(state.marks.map(m => m.lane).join(''));
    state.act();
    const history = [];
    let points = 0;
    for (let turn = 1; turn <= 15; turn++) {
      const ms = turn <= 4 ? 7500 : turn <= 9 ? 6000 : 5000;
      assert.equal(state.tier, turn <= 4 ? 1 : turn <= 9 ? 2 : 3);
      assert.equal(state.lap, turn);
      assert.equal(state.progress, 0);
      assert.equal(state.lane, state.marks[0].lane);
      assert.equal(state.marks.length, 6);
      for (const [index, mark] of state.marks.entries()) {
        assert.equal(mark.at, (index + .5) / 6);
        assert.equal(mark.result, null);
        assert.ok(mark.lane === 0 || mark.lane === 1);
        assert.ok(mark.lane !== history.at(-1) || mark.lane !== history.at(-2));
        history.push(mark.lane);
      }
      playPlate(state, ms);
      points += 600 * Math.min(turn, 5);
      assert.equal(state.fired, turn);
      assert.equal(state.notice, 'fire');
      assert.equal(state.score, points);
      assert.equal(state.multiplier, Math.min(5, turn + 1));
    }
    assert.equal(state.score, 39_000);
    assert.equal(state.combo, 90);
    assert.equal(state.remaining, 0);
    assert.equal(state.mode, 'over');
    assert.equal(state.progress, 1);
    assert.ok(state.marks.every(mark => mark.result === 'hit'));
  }
  assert.ok(openings.size >= 4);
});

test('a crack drops the multiplier immediately and blocks firing without losing points', () => {
  const state = new GameState(481);
  state.act();
  playPlate(state, 7500);
  state.advance(625);
  assert.equal(state.score, 800);
  state.advance(1250);
  assert.equal(state.notice, 'miss');
  assert.equal(state.combo, 0);
  assert.equal(state.multiplier, 1);
  assert.equal(state.score, 800);
  state.advance(5625);
  assert.equal(state.fired, 1);
  assert.equal(state.multiplier, 1);
  assert.equal(state.lap, 3);
});

test('a large delta processes the same 90 events as many short frames, with one ending', () => {
  const seed = 0x57484545;
  const state = new GameState(seed);
  const seen = [];
  for (const name of [Events.SPECTACLE_HIT, Events.PLATE_MISS, Events.GAME_OVER]) {
    eventBus.on(name, () => seen.push(name));
  }
  state.act();
  state.advance(89_999);
  assert.equal(state.mode, 'playing');
  state.advance(4242);
  state.advance(42);
  assert.equal(seen.length, 91);
  assert.equal(seen.at(-1), Events.GAME_OVER);
  const small = new GameState(seed);
  small.act();
  for (let i = 0; i < 6000; i++) small.advance(15);
  assert.deepEqual(small, state);
  assert.deepEqual(seen.slice(0, 91), seen.slice(91));
  assert.equal(state.fired, 0);
});

test('pause freezes input and time, and replay resets only the run', () => {
  const state = new GameState(1234);
  state.act();
  state.act();
  state.advance(60_000);
  state.pause();
  assert.equal(state.mode, 'paused');
  state.language('ru');
  state.mute();
  const frozen = JSON.stringify(state);
  state.advance(62_000);
  assert.equal(JSON.stringify(state), frozen);
  state.act();
  assert.equal(state.mode, 'playing');
  assert.equal(state.lane, 0);
  state.advance(30_000);
  const best = state.score;
  assert.equal(storage.get('pg:kilnwhirl:best'), String(best));
  assert.equal(storage.get('pg:kilnwhirl:muted'), 'true');
  assert.equal(storage.get('pg:kilnwhirl:locale'), 'ru');
  const reload = new GameState(1234);
  reload.act();
  state.act(1234);
  assert.deepEqual(state, reload);
  assert.equal(state.best, best);
  assert.equal(state.locale, 'ru');
  assert.equal(state.muted, true);
  assert.equal(state.remaining, 90_000);
  assert.equal(state.lane, 1);
  assert.equal(state.score, 0);
});

test('unsupported saved data and denied storage leave play and preferences working', () => {
  storage.set('pg:kilnwhirl:locale', 'fr');
  storage.set('pg:kilnwhirl:best', 'Infinity');
  const state = new GameState();
  assert.equal(state.locale, 'en');
  assert.equal(state.best, 0);
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true, get() { throw new Error('Storage unavailable'); },
  });
  const denied = new GameState();
  denied.act();
  denied.language('ru');
  denied.mute();
  denied.advance(90_000);
  assert.equal(denied.best, denied.score);
  denied.act();
  assert.equal(denied.locale, 'ru');
  assert.equal(denied.muted, true);
});

test('fractional frames end exactly at each 30 second tier boundary', () => {
  for (const hz of [60, 120, 144]) {
    const state = new GameState(127);
    state.act();
    for (let second = 1; second <= 90; second++) {
      for (let i = 0; i < hz; i++) state.advance(1000 / hz);
      assert.equal(state.remaining, (90 - second) * 1000);
      if (second === 30 || second === 60) {
        assert.equal(state.tier, 1 + second / 30);
        assert.equal(state.progress, 0);
      }
    }
    assert.equal(state.mode, 'over');
  }
});
