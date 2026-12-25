import Phaser from 'phaser';
import { SIZE } from '../core/Constants.js';
import { eventBus, Events } from '../core/EventBus.js';
import { gameState } from '../core/GameState.js';
import { createArt } from '../art/Wheel.js';

export class GameScene extends Phaser.Scene {
  constructor(step) {
    super('GameScene');
    this.stepClock = step;
  }

  create() {
    const wheel = this.textures.createCanvas('wheel', SIZE, SIZE);
    this.drawWheel = createArt(wheel.getContext(), SIZE);
    this.add.image(0, 0, 'wheel').setOrigin(0);
    eventBus.emit(Events.SPECTACLE_ENTRANCE);
  }

  update(time, delta) {
    this.stepClock();
    // Canvas renderer reads the current texture directly on each render.
    this.drawWheel(gameState, delta);
  }
}
