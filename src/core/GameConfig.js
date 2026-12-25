import Phaser from 'phaser';
import { SIZE } from './Constants.js';

export const GameConfig = {
  type: Phaser.CANVAS,
  width: SIZE,
  height: SIZE,
  transparent: true,
  parent: 'wheel',
  banner: false,
  autoFocus: false,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    resizeInterval: 100,
  },
  // One DOM input path for both the canvas and the surrounding HUD.
  input: { keyboard: false, mouse: false, touch: false },
  audio: { noAudio: true },
};
