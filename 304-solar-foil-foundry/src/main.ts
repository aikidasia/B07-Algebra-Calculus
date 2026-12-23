import Phaser from 'phaser';
import { FoundryScene } from './scenes/FoundryScene';

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness check rejects
    }
  }

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#07101e',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [FoundryScene],
  };

  const game = new Phaser.Game(config);

  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
    });
  }
}

void boot();
