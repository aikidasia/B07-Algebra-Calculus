import Phaser from 'phaser';
import { RadarScene } from './scenes/RadarScene';

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Continue if Font Loading API is unavailable
  }

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#04110e',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [RadarScene],
  };

  const game = new Phaser.Game(config);

  // Guard WebGL context loss cleanly
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });
}

void boot();
