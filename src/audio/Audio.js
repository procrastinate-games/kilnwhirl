import { eventBus, Events } from '../core/EventBus.js';
import { DURATION } from '../core/Constants.js';

function createStudio(Context) {
  const ctx = new Context();
  const master = ctx.createGain();
  master.connect(ctx.destination);

  const music = new Audio('./studio.mp3');
  const bed = ctx.createGain();
  bed.gain.value = 0.34;
  ctx.createMediaElementSource(music).connect(bed).connect(master);

  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  function envelope(start, level, attack, duration) {
    const volume = ctx.createGain();
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(level, start + attack);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    volume.connect(master);
    return volume;
  }

  // Ceramic rings have a short, bright inharmonic overtone.
  function clink(hz, level, length, delay = 0) {
    const start = ctx.currentTime + delay;
    for (const [ratio, amplitude, decay] of [[1, 1, 1], [2.67, .27, .38], [4.16, .08, .2]]) {
      const bell = ctx.createOscillator();
      bell.frequency.value = hz * ratio;
      bell.connect(envelope(start, level * amplitude, .002, length * decay));
      bell.start(start);
      bell.stop(start + length * decay);
    }
  }

  function rustle(from, to, length, level, attack, delay = 0) {
    const start = ctx.currentTime + delay;
    const source = ctx.createBufferSource();
    source.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(from, start);
    filter.frequency.exponentialRampToValueAtTime(to, start + length);
    source.connect(filter).connect(envelope(start, level, attack, length));
    source.start(start, Math.random() * (1 - length), length);
  }

  return {
    ctx, master, music,
    start() { clink(470, .09, .4); },
    brush(lane) { rustle(lane ? 850 : 2100, lane ? 2300 : 680, .15, .16, .026); },
    glaze(lane) { clink(lane ? 880 : 740, .1, .32); },
    crack() {
      rustle(2500, 320, .1, .24, .002);
      rustle(1450, 185, .19, .23, .003, .035);
      clink(162, .11, .13);
    },
    fire() {
      rustle(320, 1500, .53, .16, .12);
      clink(592, .11, .51);
      clink(1184, .06, .66, .08);
    },
    end() { clink(355, .1, .8); },
  };
}

export function connectAudio(state) {
  const Context = window.AudioContext || window.webkitAudioContext;
  let studio;
  let lastEffect = -1;

  // Only start the hardware from a user gesture. A sandbox without audio
  // permission should still run the simulation.
  function sync() {
    const play = !state.muted && state.mode === 'playing';
    if (!studio && play && Context) {
      try { studio = createStudio(Context); }
      catch { return; }
    }
    if (!studio) return;
    const { ctx, master, music } = studio;
    master.gain.value = state.muted || state.mode === 'paused' ? 0 : 1;
    if (!play) {
      music.pause();
      return;
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    music.currentTime = (DURATION - state.remaining) / 1000;
    music.play().catch(() => {});
  }

  eventBus.on(Events.GAME_START, () => {
    sync();
    studio?.start();
  });
  eventBus.on(Events.GAME_PAUSE, sync);
  eventBus.on(Events.AUDIO_TOGGLE_MUTE, sync);
  eventBus.on(Events.GAME_OVER, () => {
    sync();
    if (!state.muted) studio?.end();
  });

  function effect(name, lane) {
    if (!studio || state.muted) return;
    // Keep catch-up frames from stacking dozens of simultaneous sounds.
    if (studio.ctx.currentTime - lastEffect < .025 && name !== 'fire') return;
    lastEffect = studio.ctx.currentTime;
    studio[name](lane);
  }
  eventBus.on(Events.SPECTACLE_ACTION, ({ lane }) => effect('brush', lane));
  eventBus.on(Events.SPECTACLE_HIT, ({ lane }) => effect('glaze', lane));
  eventBus.on(Events.PLATE_MISS, () => effect('crack'));
  eventBus.on(Events.PLATE_FIRE, () => effect('fire'));
}
