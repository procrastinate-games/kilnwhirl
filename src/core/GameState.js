import { eventBus, Events } from './EventBus.js';
import {
  DURATION, EPSILON_MS, HIT_POINTS, MAX_MULTIPLIER, NOTICE_MS, PLATES, START_LANE, STORAGE_KEY, STREAKS,
} from './Constants.js';
import { pattern } from '../systems/Patterns.js';

function read(key) {
  try { return globalThis.localStorage?.getItem(STORAGE_KEY + key); }
  catch { return null; }
}

function bestScore() {
  const best = Number(read('best'));
  return Number.isSafeInteger(best) && best > 0 ? best : 0;
}

function save(key, value) {
  try { globalThis.localStorage?.setItem(STORAGE_KEY + key, String(value)); }
  catch { /* Sandboxed embeds can still play with in-memory settings. */ }
}

export class GameState {
  #seed;
  #elapsed;
  #noticeUntil;

  constructor(seed) {
    this.locale = read('locale') === 'ru' ? 'ru' : 'en';
    this.muted = read('muted') === 'true';
    this.best = bestScore();
    this.reset(seed);
  }

  reset(seed = Math.random() * 2 ** 32) {
    this.#seed = seed >>> 0;
    this.#elapsed = this.#noticeUntil = 0;
    this.mode = 'title';
    this.remaining = DURATION;
    this.score = this.fired = this.combo = this.progress = 0;
    this.multiplier = this.tier = this.lap = 1;
    this.lane = START_LANE;
    this.notice = '';
    this.marks = pattern(this.#seed, this.lane);
  }

  act(seed) {
    if (this.mode === 'playing') {
      this.lane = 1 - this.lane;
      eventBus.emit(Events.SPECTACLE_ACTION, { lane: this.lane });
    } else if (this.mode === 'paused') {
      this.pause();
    } else {
      // The title previews the exact opening plate.
      if (this.mode === 'over') this.reset(seed);
      this.mode = 'playing';
      eventBus.emit(Events.GAME_START);
    }
  }

  pause() {
    if (this.mode !== 'playing' && this.mode !== 'paused') return;
    this.mode = this.mode === 'paused' ? 'playing' : 'paused';
    eventBus.emit(Events.GAME_PAUSE, this.mode === 'paused');
  }

  mute() {
    this.muted = !this.muted;
    save('muted', this.muted);
    eventBus.emit(Events.AUDIO_TOGGLE_MUTE, this.muted);
  }

  language(locale) {
    if (locale !== 'ru' && locale !== 'en') return;
    this.locale = locale;
    save('locale', locale);
  }

  #show(notice, time) {
    if (notice === 'hit' && this.notice === 'fire' && time < this.#noticeUntil) return;
    this.notice = notice;
    this.#noticeUntil = time + NOTICE_MS[notice];
  }

  #judge(mark, time) {
    if (this.lane !== mark.lane) {
      this.combo = 0;
      this.multiplier = 1;
      mark.result = 'miss';
      this.#show('miss', time);
      eventBus.emit(Events.PLATE_MISS, mark);
      return;
    }
    mark.result = 'hit';
    this.combo++;
    const points = HIT_POINTS * this.multiplier;
    this.score += points;
    this.#show('hit', time);
    eventBus.emit(Events.SPECTACLE_HIT, { ...mark, points });
    if (this.combo > 1) eventBus.emit(Events.SPECTACLE_COMBO, { combo: this.combo });
    if (STREAKS.includes(this.combo)) eventBus.emit(Events.SPECTACLE_STREAK, { streak: this.combo });
  }

  #finishPlate(time) {
    if (this.marks.every(mark => mark.result === 'hit')) {
      this.fired++;
      this.multiplier = Math.min(MAX_MULTIPLIER, this.multiplier + 1);
      this.#show('fire', time);
      eventBus.emit(Events.PLATE_FIRE, { fired: this.fired, multiplier: this.multiplier });
    }
    if (this.lap === PLATES.length) {
      this.mode = 'over';
      this.best = Math.max(this.best, this.score, bestScore());
      save('best', this.best);
      eventBus.emit(Events.GAME_OVER, { score: this.score });
      return;
    }
    // Seeded LCG. Advance only once per plate, independent of frame rate.
    this.#seed = (Math.imul(this.#seed, 1664525) + 1013904223) >>> 0;
    this.marks = pattern(this.#seed, this.marks.at(-1).lane, this.marks);
    this.lap++;
    this.tier = PLATES[this.lap - 1].tier;
  }

  advance(ms) {
    if (this.mode !== 'playing' || !Number.isFinite(ms) || ms <= 0) return;
    this.#elapsed = Math.min(DURATION, this.#elapsed + ms);
    // 120 Hz, for instance, adds repeating fractions of a millisecond.
    // Avoid waiting an extra frame at an exact plate or timer boundary.
    const nearest = Math.round(this.#elapsed);
    if (Math.abs(nearest - this.#elapsed) < EPSILON_MS) this.#elapsed = nearest;
    this.remaining = DURATION - this.#elapsed;
    // Process all crossings even when a frame spans multiple marks or tiers.
    while (this.mode === 'playing') {
      const { start, ms: duration } = PLATES[this.lap - 1];
      this.progress = Math.min(1, (this.#elapsed - start) / duration);
      for (const mark of this.marks) {
        const at = start + mark.at * duration;
        if (at - this.#elapsed > EPSILON_MS) break;
        if (mark.result === null) this.#judge(mark, at);
      }
      if (this.progress < 1) break;
      this.#finishPlate(start + duration);
    }
    if (this.#elapsed >= this.#noticeUntil) this.notice = '';
  }
}

export const gameState = new GameState();
