import { LEVELS } from './levels';
import { CelestialDialGame } from './game';

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback serif if font API errors
    }
  }

  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  const hudTop = document.getElementById('hud-top') as HTMLElement;
  const hudWorkspace = document.getElementById('hud-workspace') as HTMLElement;
  const titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  const victoryOverlay = document.getElementById('victory-overlay') as HTMLElement;

  const hudRingNum = document.getElementById('hud-ring-num') as HTMLElement;
  const hudScore = document.getElementById('hud-score') as HTMLElement;
  const ringProgress = document.getElementById('ring-progress') as HTMLElement;

  const panelRingName = document.getElementById('panel-ring-name') as HTMLElement;
  const panelTitle = document.getElementById('panel-title') as HTMLElement;
  const panelPrompt = document.getElementById('panel-prompt') as HTMLElement;
  const readoutLabel = document.getElementById('readout-label') as HTMLElement;
  const readoutValue = document.getElementById('readout-value') as HTMLElement;
  const hintBox = document.getElementById('hint-box') as HTMLElement;
  const feedbackLine = document.getElementById('feedback-line') as HTMLElement;
  const controlTip = document.getElementById('control-tip') as HTMLElement;

  const btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  const btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
  const btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  const btnHint = document.getElementById('btn-hint') as HTMLButtonElement;
  const btnAlign = document.getElementById('btn-align') as HTMLButtonElement;
  const btnDec = document.getElementById('btn-dec') as HTMLButtonElement;
  const btnInc = document.getElementById('btn-inc') as HTMLButtonElement;

  const vicScore = document.getElementById('vic-score') as HTMLElement;
  const vicBest = document.getElementById('vic-best') as HTMLElement;
  const vicRings = document.getElementById('vic-rings') as HTMLElement;

  // Device-aware control hint copy
  const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
  controlTip.textContent = isTouch
    ? 'Drag the glowing brass handle on the dial, or tap − / + to fine-tune.'
    : 'Drag the glowing brass handle on the dial, or use − / +, Arrows, and Enter.';

  // Build ring progress pips
  const pipButtons: HTMLButtonElement[] = [];
  LEVELS.forEach((lvl, idx) => {
    const pip = document.createElement('button');
    pip.type = 'button';
    pip.className = 'ring-pip';
    pip.textContent = `${idx + 1}`;
    pip.title = `${lvl.ringRoman}: ${lvl.planetName}`;
    pip.setAttribute('aria-label', `${lvl.ringRoman} ${lvl.planetName}`);
    ringProgress.appendChild(pip);
    pipButtons.push(pip);
  });

  const game = new CelestialDialGame(canvas, {
    onStateSync: (snap, level, ui) => {
      const isPlaying = snap.screen === 'playing';
      hudTop.classList.toggle('visible', isPlaying);
      hudWorkspace.classList.toggle('visible', isPlaying);
      titleOverlay.classList.toggle('hidden', snap.screen !== 'title');
      victoryOverlay.classList.toggle('hidden', snap.screen !== 'gameover');

      hudRingNum.textContent = `${snap.levelIndex + 1} / ${snap.ringCount}`;
      hudScore.textContent = `${snap.score}`;

      pipButtons.forEach((pip, idx) => {
        pip.classList.toggle('active', idx === snap.levelIndex);
        pip.classList.toggle('locked', ui.lockedRings[idx]);
      });

      panelRingName.textContent = `${level.ringRoman} · ${level.planetName}`;
      panelTitle.textContent = level.title;
      panelPrompt.innerHTML = level.promptHtml;
      readoutLabel.textContent = level.readoutLabel;
      readoutValue.textContent = `${snap.currentValue}${level.unit}`;

      hintBox.textContent = level.hintText;
      hintBox.classList.toggle('open', ui.hintOpen);
      btnHint.textContent = ui.hintOpen ? 'Hide Hint' : 'Hint';

      feedbackLine.textContent = ui.feedbackText;
      feedbackLine.className = ui.feedbackType === 'neutral' ? '' : ui.feedbackType;

      const allLocked = ui.lockedRings.every(Boolean);
      if (snap.isRingLocked) {
        btnAlign.textContent = allLocked ? 'Complete Alignment' : 'Next Ring →';
      } else {
        btnAlign.textContent = 'Align Ring';
      }

      btnDec.disabled = snap.isRingLocked;
      btnInc.disabled = snap.isRingLocked;

      vicScore.textContent = `${snap.score}`;
      vicBest.textContent = `${ui.bestScore}`;
      vicRings.textContent = `${snap.lockedCount} / ${snap.ringCount}`;

      btnMute.textContent = game.isMuted() ? 'Muted' : 'Sound On';
    },
  });

  await game.init();

  // Wire buttons
  btnStart.addEventListener('click', () => game.startGame());
  btnReplay.addEventListener('click', () => game.startGame());
  btnMute.addEventListener('click', () => {
    const muted = game.toggleMute();
    btnMute.textContent = muted ? 'Muted' : 'Sound On';
  });
  btnHint.addEventListener('click', () => game.toggleHint());
  btnAlign.addEventListener('click', () => {
    if (game.getStateSnapshot().isRingLocked) {
      game.nextRing();
    } else {
      game.submit();
    }
  });
  btnDec.addEventListener('click', () => game.stepValue(-1));
  btnInc.addEventListener('click', () => game.stepValue(1));

  pipButtons.forEach((pip, idx) => {
    pip.addEventListener('click', () => {
      if (game.getStateSnapshot().screen === 'playing') {
        game.selectRing(idx);
      }
    });
  });

  // Expose deterministic debug/playtest handle on window.game
  window.game = {
    get state() {
      return game.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        game.step(dt);
      }
      game.render();
    },
    pause() {
      game.pause();
    },
    resume() {
      game.resume();
    },
    setValue(val: number) {
      game.setValue(val, false);
    },
    submit() {
      return game.submit();
    },
    nextRing() {
      game.nextRing();
    },
  };

  // Main animation loop
  let lastTime = performance.now();
  function frame(now: number): void {
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    game.step(dt);
    game.render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

void bootstrap();
