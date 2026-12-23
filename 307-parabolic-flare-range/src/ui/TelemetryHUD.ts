import type { GameStateSnapshot, RootClassification, RoundResult } from '../types';
import { formatDiscriminantBreakdown } from '../math/equations';
import type { HarborScene } from '../scenes/HarborScene';
import type { HarborAudio } from '../audio/sfx';

export class TelemetryHUD {
  private scene: HarborScene;
  private audio: HarborAudio;

  private topHud = document.getElementById('top-hud')!;
  private clipboardWrap = document.getElementById('clipboard-wrap')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private gameoverOverlay = document.getElementById('gameover-overlay')!;
  private formulaCard = document.getElementById('formula-card')!;
  private debriefBanner = document.getElementById('debrief-banner')!;

  private hudScore = document.getElementById('hud-score')!;
  private hudStreak = document.getElementById('hud-streak')!;
  private hudWave = document.getElementById('hud-wave')!;
  private hudLives = document.getElementById('hud-lives')!;

  private fuseFill = document.getElementById('fuse-fill')!;
  private fuseTime = document.getElementById('fuse-time')!;
  private eqDisplay = document.getElementById('eq-display')!;
  private coeffChips = document.getElementById('coeff-chips')!;
  private deltaInput = document.getElementById('delta-input') as HTMLInputElement;

  private btnClassTwo = document.getElementById('btn-class-two') as HTMLButtonElement;
  private btnClassOne = document.getElementById('btn-class-one') as HTMLButtonElement;
  private btnClassZero = document.getElementById('btn-class-zero') as HTMLButtonElement;

  private rootsPrompt = document.getElementById('roots-prompt')!;
  private btnClearBuoys = document.getElementById('btn-clear-buoys') as HTMLButtonElement;
  private btnReload = document.getElementById('btn-reload') as HTMLButtonElement;
  private btnLaunch = document.getElementById('btn-launch') as HTMLButtonElement;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnFormula = document.getElementById('btn-formula') as HTMLButtonElement;

  private titleHighScore = document.getElementById('title-highscore')!;
  private goScore = document.getElementById('go-score')!;
  private goStreak = document.getElementById('go-streak')!;
  private goAccuracy = document.getElementById('go-accuracy')!;
  private goHighScore = document.getElementById('go-highscore')!;

  private debriefTitle = document.getElementById('debrief-title')!;
  private debriefMath = document.getElementById('debrief-math')!;
  private debriefTip = document.getElementById('debrief-tip')!;

  private isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  private lastProblemEq = '';

  constructor(scene: HarborScene, audio: HarborAudio) {
    this.scene = scene;
    this.audio = audio;

    this.bindEvents();
    this.updateMuteButton();

    this.scene.bus.on('stateChanged', (snap) => this.renderState(snap));
    this.scene.bus.on('roundResolved', (res) => this.showDebrief(res));
    this.scene.bus.on('gameOver', (snap) => this.showGameOver(snap));
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.scene.startGame();
    });

    this.btnRestart.addEventListener('click', () => {
      this.scene.startGame();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    this.btnFormula.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.formulaCard.classList.toggle('hidden');
    });

    const classButtons: [HTMLButtonElement, RootClassification][] = [
      [this.btnClassTwo, 'two'],
      [this.btnClassOne, 'one'],
      [this.btnClassZero, 'zero'],
    ];
    for (const [btn, cls] of classButtons) {
      btn.addEventListener('click', () => {
        this.scene.selectClassification(cls);
      });
    }

    this.deltaInput.addEventListener('input', () => {
      // Allow optional minus sign + digits only
      const cleaned = this.deltaInput.value.replace(/[^0-9-]/g, '');
      if (cleaned !== this.deltaInput.value) {
        this.deltaInput.value = cleaned;
      }
      this.scene.setDeltaInput(cleaned);
    });

    this.btnClearBuoys.addEventListener('click', () => {
      this.scene.clearBuoys();
    });

    this.btnReload.addEventListener('click', () => {
      this.debriefBanner.classList.add('hidden');
      this.scene.quickReload();
    });

    this.btnLaunch.addEventListener('click', () => {
      this.scene.launch(false);
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      const snap = this.scene.getStateSnapshot();
      if (snap.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.scene.startGame();
        return;
      }
      if (snap.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.scene.startGame();
        return;
      }
      if (snap.screen !== 'playing') return;

      // Ignore letter shortcuts while typing in the Δ scratchpad
      const typingDelta = document.activeElement === this.deltaInput;
      if (typingDelta) {
        if (e.key === 'Enter') {
          this.deltaInput.blur();
          if (this.scene.canLaunch()) this.scene.launch(false);
        }
        return;
      }

      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        this.debriefBanner.classList.add('hidden');
        this.scene.quickReload();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (snap.phase === 'aiming' && this.scene.canLaunch()) {
          this.scene.launch(false);
        } else if (snap.phase === 'resolved') {
          this.debriefBanner.classList.add('hidden');
          this.scene.quickReload();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.scene.moveCursor(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.scene.moveCursor(1);
      } else if (e.key === ' ') {
        e.preventDefault();
        this.scene.toggleRoot(snap.player.cursorX);
      }
    });
  }

  private updateMuteButton(): void {
    const muted = this.audio.isMuted();
    this.btnMute.textContent = muted ? '🔇' : '🔊';
    this.btnMute.setAttribute('aria-label', muted ? 'Unmute Audio' : 'Mute Audio');
  }

  public syncFuseVisual(remaining: number, duration: number): void {
    const pct = Math.max(0, Math.min(100, (remaining / Math.max(1, duration)) * 100));
    this.fuseFill.style.width = `${pct}%`;
    this.fuseTime.textContent = `${Math.ceil(remaining)}s`;
    this.fuseTime.style.color = remaining <= 8 ? '#ff6b6b' : '#f4f7ff';
  }

  private renderState(snap: GameStateSnapshot): void {
    const isPlaying = snap.screen === 'playing';
    this.titleOverlay.classList.toggle('hidden', snap.screen !== 'title');
    this.gameoverOverlay.classList.toggle('hidden', snap.screen !== 'gameover');
    this.topHud.classList.toggle('hidden', !isPlaying);
    this.clipboardWrap.classList.toggle('hidden', !isPlaying);

    if (snap.screen === 'title') {
      this.debriefBanner.classList.add('hidden');
      this.formulaCard.classList.add('hidden');
      this.titleHighScore.textContent =
        snap.highScore > 0
          ? `Best Shift Score: ${snap.highScore} · Best Streak: ${snap.bestStreak}`
          : 'Ready for Evening Harbor Launch';
      return;
    }

    if (!isPlaying) return;

    this.hudScore.textContent = `${snap.score}`;
    this.hudStreak.textContent = `${snap.streak}`;
    this.hudWave.textContent = `${snap.wave}`;

    // Lives indicator
    const flareEls = this.hudLives.querySelectorAll('.flare-life');
    flareEls.forEach((el, idx) => {
      el.classList.toggle('spent', idx >= snap.lives);
    });

    this.syncFuseVisual(snap.fuseRemaining, snap.fuseDuration);

    // Hide debrief once a fresh aiming round starts
    if (snap.phase === 'aiming') {
      this.debriefBanner.classList.add('hidden');
    }

    // Equation & coefficients
    const p = snap.currentProblem;
    if (p) {
      this.eqDisplay.textContent = p.equationText;
      if (this.lastProblemEq !== p.equationText) {
        this.lastProblemEq = p.equationText;
        this.deltaInput.value = snap.player.deltaInput;
        this.coeffChips.innerHTML = `
          <span class="coeff-chip a">a = ${p.a}</span>
          <span class="coeff-chip b">b = ${p.b}</span>
          <span class="coeff-chip c">c = ${p.c}</span>
        `;
      }
    }

    // Classification button states
    const sel = snap.player.selectedClass;
    this.btnClassTwo.classList.toggle('selected', sel === 'two');
    this.btnClassOne.classList.toggle('selected', sel === 'one');
    this.btnClassZero.classList.toggle('selected', sel === 'zero');

    // Step 2 prompt & buoy coordinates
    const placed = snap.player.placedRoots;
    const verb = this.isCoarse ? 'Tap' : 'Click';
    if (!sel) {
      this.rootsPrompt.innerHTML = 'Step 1: Classify <strong>Δ = b² − 4ac</strong>';
      this.btnClearBuoys.classList.add('hidden');
    } else if (sel === 'zero') {
      this.rootsPrompt.innerHTML = 'Safe Skyburst locked · <strong>0 water buoys needed</strong>';
      this.btnClearBuoys.classList.add('hidden');
    } else if (sel === 'one') {
      if (placed.length === 0) {
        this.rootsPrompt.innerHTML = `Step 2: ${verb} <strong>1 horizon marker</strong> (x = −b / 2a)`;
        this.btnClearBuoys.classList.add('hidden');
      } else {
        this.rootsPrompt.innerHTML = `Buoy locked at <strong>x = ${placed[0]}</strong>`;
        this.btnClearBuoys.classList.remove('hidden');
      }
    } else {
      if (placed.length === 0) {
        this.rootsPrompt.innerHTML = `Step 2: ${verb} <strong>2 horizon markers</strong> for the roots`;
        this.btnClearBuoys.classList.add('hidden');
      } else if (placed.length === 1) {
        this.rootsPrompt.innerHTML = `1st buoy: <strong>x = ${placed[0]}</strong> · ${verb} 2nd root`;
        this.btnClearBuoys.classList.remove('hidden');
      } else {
        this.rootsPrompt.innerHTML = `Buoys locked: <strong>x = ${placed[0]}, ${placed[1]}</strong>`;
        this.btnClearBuoys.classList.remove('hidden');
      }
    }

    const ready = this.scene.canLaunch();
    this.btnLaunch.disabled = !ready;
    this.btnLaunch.textContent =
      snap.phase === 'launching'
        ? 'Firing...'
        : sel === 'zero'
        ? 'Fire Skyburst'
        : 'Light Fuse';
  }

  private showDebrief(res: RoundResult): void {
    this.debriefBanner.classList.remove('hidden', 'hit', 'miss');
    this.debriefBanner.classList.add(res.hit ? 'hit' : 'miss');

    if (res.hit) {
      this.debriefTitle.textContent = `DIRECT HIT! +${res.pointsEarned} PTS`;
    } else if (res.timedOut) {
      this.debriefTitle.textContent = 'FUSE BURNED OUT — MISFIRE';
    } else {
      this.debriefTitle.textContent = 'OFF TARGET — SPLASH OUTSIDE BUOYS';
    }

    this.debriefMath.textContent = formatDiscriminantBreakdown(res.problem);
    this.debriefTip.textContent = res.diagnosticTip;
  }

  private showGameOver(snap: GameStateSnapshot): void {
    this.debriefBanner.classList.add('hidden');
    this.formulaCard.classList.add('hidden');
    this.goScore.textContent = `${snap.score}`;
    this.goStreak.textContent = `${snap.bestStreak}`;
    const acc =
      snap.roundsAttempted > 0
        ? Math.round((snap.roundsHit / snap.roundsAttempted) * 100)
        : 0;
    this.goAccuracy.textContent = `${acc}%`;
    this.goHighScore.textContent = `All-Time High Score: ${snap.highScore}`;
  }
}
