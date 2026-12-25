import Phaser from 'phaser';
import { GameConfig } from './core/GameConfig.js';
import { eventBus, Events } from './core/EventBus.js';
import { gameState } from './core/GameState.js';
import { GameScene } from './scenes/GameScene.js';
import { mountUI } from './ui/UI.js';
import { connectAudio } from './audio/Audio.js';

const manual = new URLSearchParams(location.search).has('qa');
const seed = manual ? 0x57484545 : undefined;
if (manual) gameState.reset(seed);

// Continue through slow frames, but never count time spent paused. Sample
// immediately before input so a late switch cannot change an earlier hit.
let last = performance.now();
function sync() {
  const now = performance.now();
  if (!manual) gameState.advance(now - last);
  last = now;
}

const actions = {
  act() {
    const playing = gameState.mode === 'playing';
    sync();
    if (!playing || gameState.mode !== 'over') gameState.act(seed);
    refresh();
  },
  pause() {
    sync();
    gameState.pause();
    refresh();
  },
  mute() {
    gameState.mute();
    refresh();
  },
  language(locale) {
    gameState.language(locale);
    refresh();
  },
};

const refresh = mountUI(gameState, actions);
refresh();
connectAudio(gameState);
const scene = new GameScene(() => {
  sync();
  refresh();
});
const game = new Phaser.Game({ ...GameConfig, scene: [scene] });

function isControl(target) {
  return target instanceof Element &&
    target.closest('button, a, input, select, textarea, [role="button"], [contenteditable]');
}

const licenses = document.getElementById('licenses');
document.addEventListener('pointerdown', event => {
  if (licenses.open) return;
  if (event.defaultPrevented || !event.isPrimary || event.button !== 0 || isControl(event.target)) return;
  event.preventDefault();
  window.focus();
  if (isControl(document.activeElement)) document.activeElement.blur();
  actions.act();
});

const shortcuts = {
  Space: actions.act, Enter: actions.act, NumpadEnter: actions.act,
  KeyP: actions.pause, Escape: actions.pause, KeyM: actions.mute,
};
document.addEventListener('keydown', event => {
  if (licenses.open) return;
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
  const action = shortcuts[event.code];
  if (!action) return;
  if (action === actions.act && isControl(event.target)) {
    if (event.repeat) event.preventDefault();
    return; // Let Space / Enter activate focused buttons natively.
  }
  event.preventDefault();
  if (!event.repeat) action();
});

function autoPause() {
  if (gameState.mode === 'playing') actions.pause();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) autoPause(); });
window.addEventListener('pagehide', autoPause);
window.addEventListener('blur', autoPause);

window.__GAME__ = game;
window.__GAME_STATE__ = gameState;
window.__EVENT_BUS__ = eventBus;
window.__EVENTS__ = Events;
window.render_game_to_text = () => JSON.stringify({
  ...gameState,
  coords: 'Clockwise turns from 12 o’clock. 0 inner, 1 outer. Match mark.lane when progress reaches mark.at.',
});
window.advanceTime = ms => {
  sync();
  gameState.advance(ms);
  refresh();
};
