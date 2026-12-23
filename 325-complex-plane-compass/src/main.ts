import { ComplexCompassGame } from './game';

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts if font loading throws
    }
  }

  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  if (!canvas) throw new Error('Missing #game-canvas');

  const game = new ComplexCompassGame(canvas);
  await game.init();

  window.game = game.getHandle();

  let lastTime = performance.now();
  const loop = (now: number) => {
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    game.update(dt);
    game.render();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

bootstrap().catch((err) => {
  console.error('Failed to bootstrap Complex Plane Compass:', err);
});
