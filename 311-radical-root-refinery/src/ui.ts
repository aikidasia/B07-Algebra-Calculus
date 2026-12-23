import { bus } from './events';
import { sound } from './audio';
import { PERFECT_SQUARES } from './math';
import type { AbilityId, GameSnapshot } from './types';

export class UIController {
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private gameoverOverlay = document.getElementById('gameover-overlay')!;
  private statusBanner = document.getElementById('status-banner')!;

  private hudScore = document.getElementById('hud-score')!;
  private hudWave = document.getElementById('hud-wave')!;
  private hudCombo = document.getElementById('hud-combo')!;
  private hudStabilityPct = document.getElementById('hud-stability-pct')!;
  private stabilityFill = document.getElementById('stability-fill')!;
  private hudSurgePct = document.getElementById('hud-surge-pct')!;
  private surgeFill = document.getElementById('surge-fill')!;
  private selectedReadout = document.getElementById('selected-readout')!;

  private factorRow = document.getElementById('factor-row')!;
  private dragGhost = document.getElementById('factor-drag-ghost')!;
  private dragGhostSq = this.dragGhost.querySelector('.ghost-sq') as HTMLElement;
  private dragGhostRoot = this.dragGhost.querySelector('.ghost-root') as HTMLElement;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private titleBest = document.getElementById('title-best')!;

  private goScore = document.getElementById('go-score')!;
  private goWave = document.getElementById('go-wave')!;
  private goStabilized = document.getElementById('go-stabilized')!;
  private goBest = document.getElementById('go-best')!;

  private btnPulse = document.getElementById('btn-pulse') as HTMLButtonElement;
  private btnFreeze = document.getElementById('btn-freeze') as HTMLButtonElement;
  private btnShield = document.getElementById('btn-shield') as HTMLButtonElement;
  private energyCells: HTMLElement[] = Array.from(
    document.querySelectorAll('.energy-cell-fill'),
  ) as HTMLElement[];

  private bannerTimeout: number | null = null;
  private lastScreen: GameSnapshot['screen'] = 'title';
  private draggingSquare: number | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private didDragMove = false;

  constructor() {
    this.buildFactorButtons();
    this.bindControls();
    this.syncMuteIcon();
  }

  private buildFactorButtons(): void {
    this.factorRow.innerHTML = '';
    for (const sq of PERFECT_SQUARES) {
      const root = Math.round(Math.sqrt(sq));
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'factor-btn';
      btn.dataset.square = String(sq);
      btn.innerHTML = `<span class="sq-num">${sq}</span><span class="sq-root">√=${root}</span>`;

      btn.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        this.draggingSquare = sq;
        this.dragStartX = ev.clientX;
        this.dragStartY = ev.clientY;
        this.didDragMove = false;
        this.dragGhostSq.textContent = String(sq);
        this.dragGhostRoot.textContent = `√=${root}`;
      });

      this.factorRow.appendChild(btn);
    }

    window.addEventListener('pointermove', (ev) => {
      if (this.draggingSquare === null) return;
      const dist = Math.hypot(ev.clientX - this.dragStartX, ev.clientY - this.dragStartY);
      if (dist > 10) {
        this.didDragMove = true;
        this.dragGhost.classList.remove('hidden');
        this.dragGhost.style.left = `${ev.clientX}px`;
        this.dragGhost.style.top = `${ev.clientY}px`;
      }
    });

    window.addEventListener('pointerup', (ev) => {
      if (this.draggingSquare === null) return;
      const sq = this.draggingSquare;
      this.draggingSquare = null;
      this.dragGhost.classList.add('hidden');

      if (this.didDragMove) {
        bus.emit('apply-factor', { square: sq, screenX: ev.clientX, screenY: ev.clientY });
      } else {
        bus.emit('apply-factor', { square: sq });
      }
    });
  }

  private bindControls(): void {
    this.btnStart.addEventListener('click', () => {
      bus.emit('start-shift');
    });

    this.btnRestart.addEventListener('click', () => {
      bus.emit('restart-shift');
    });

    this.btnMute.addEventListener('click', () => {
      void sound.initOnGesture();
      sound.toggleMute();
      this.syncMuteIcon();
    });

    const abilityButtons: [HTMLButtonElement, AbilityId][] = [
      [this.btnPulse, 'pulse'],
      [this.btnFreeze, 'freeze'],
      [this.btnShield, 'shield'],
    ];

    for (const [btn, id] of abilityButtons) {
      btn.addEventListener('click', () => {
        bus.emit('trigger-ability', id);
      });
    }

    window.addEventListener('keydown', (ev) => {
      if (ev.repeat) return;
      const key = ev.key.toLowerCase();

      if (this.lastScreen === 'title' && (key === 'enter' || key === ' ')) {
        ev.preventDefault();
        bus.emit('start-shift');
        return;
      }
      if (this.lastScreen === 'gameover' && (key === 'enter' || key === ' ' || key === 'r')) {
        ev.preventDefault();
        bus.emit('restart-shift');
        return;
      }
      if (this.lastScreen !== 'playing') return;

      if (key === 'm') {
        sound.toggleMute();
        this.syncMuteIcon();
        return;
      }
      if (key === 'q') {
        bus.emit('trigger-ability', 'pulse');
        return;
      }
      if (key === 'w') {
        bus.emit('trigger-ability', 'freeze');
        return;
      }
      if (key === 'e') {
        bus.emit('trigger-ability', 'shield');
        return;
      }

      // Number keys 2..9 apply perfect squares 4..81
      const num = Number(key);
      if (Number.isInteger(num) && num >= 2 && num <= 9) {
        bus.emit('apply-factor', { square: num * num });
      }
    });

    bus.on('state-changed', (snap) => this.renderState(snap));
    bus.on('banner-message', (payload) => this.showBanner(payload.text, payload.tone, payload.durationMs));
  }

  private syncMuteIcon(): void {
    const muted = sound.isMuted();
    this.btnMute.textContent = muted ? '🔇' : '🔊';
    this.btnMute.setAttribute('aria-pressed', String(muted));
  }

  private showBanner(
    text: string,
    tone: 'info' | 'surge' | 'freeze' | 'shield',
    durationMs = 2600,
  ): void {
    this.statusBanner.textContent = text;
    this.statusBanner.className = '';
    if (tone !== 'info') {
      this.statusBanner.classList.add(tone);
    }
    this.statusBanner.classList.remove('hidden');

    if (this.bannerTimeout !== null) {
      window.clearTimeout(this.bannerTimeout);
    }
    this.bannerTimeout = window.setTimeout(() => {
      this.statusBanner.classList.add('hidden');
      this.bannerTimeout = null;
    }, durationMs);
  }

  private renderState(snap: GameSnapshot): void {
    this.lastScreen = snap.screen;

    // Screen visibility
    this.titleOverlay.classList.toggle('hidden', snap.screen !== 'title');
    this.gameoverOverlay.classList.toggle('hidden', snap.screen !== 'gameover');
    this.hudTop.classList.toggle('hidden', snap.screen !== 'playing');
    this.hudBottom.classList.toggle('hidden', snap.screen !== 'playing');

    if (snap.bestScore > 0) {
      this.titleBest.textContent = `Best Shift: ${snap.bestScore.toLocaleString()}`;
      this.titleBest.classList.remove('hidden');
    }

    if (snap.screen === 'gameover') {
      this.goScore.textContent = snap.score.toLocaleString();
      this.goWave.textContent = String(snap.wave);
      this.goStabilized.textContent = String(snap.stabilizedCount);
      this.goBest.textContent = `Best Shift: ${snap.bestScore.toLocaleString()}`;
      this.statusBanner.classList.add('hidden');
      return;
    }

    if (snap.screen !== 'playing') return;

    // Top HUD values
    this.hudScore.textContent = snap.score.toLocaleString();
    this.hudWave.textContent = String(snap.wave);
    this.hudCombo.textContent = `x${snap.combo}`;

    // Stability bar
    this.hudStabilityPct.textContent = `${snap.stability}%`;
    this.stabilityFill.style.width = `${snap.stability}%`;
    this.stabilityFill.classList.toggle('warn', snap.stability <= 55 && snap.stability > 28);
    this.stabilityFill.classList.toggle('critical', snap.stability <= 28);
    this.hudStabilityPct.style.color =
      snap.stability <= 28 ? '#ff4d6d' : snap.stability <= 55 ? '#fbbf24' : '#34f5a8';

    // Surge gauge
    this.hudSurgePct.textContent = snap.surgeActive ? 'SURGE!' : `${snap.surgeProgress}%`;
    this.surgeFill.style.width = `${snap.surgeActive ? 100 : snap.surgeProgress}%`;

    // Selected crystal helper readout
    if (snap.selectedLabel) {
      if (snap.selectedSimplified) {
        this.selectedReadout.textContent = `${snap.selectedLabel} ready — drag or tap a matching core`;
        this.selectedReadout.style.color = '#34f5a8';
      } else {
        this.selectedReadout.textContent = `Factoring ${snap.selectedLabel} — tap or drag a square`;
        this.selectedReadout.style.color = '#38f6ff';
      }
    } else {
      this.selectedReadout.textContent = 'Tap or drag a square onto any violet crystal';
      this.selectedReadout.style.color = '#94a9c4';
    }

    // Energy cells (3 cells of 100 each)
    for (let i = 0; i < this.energyCells.length; i++) {
      const cellFill = Math.max(0, Math.min(100, snap.energy - i * 100));
      this.energyCells[i].style.width = `${cellFill}%`;
    }

    const isTouch = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const hasCharge = snap.energy >= 100;
    this.btnPulse.disabled = !hasCharge || snap.activeCrystals === 0;
    this.btnPulse.classList.toggle('ready', hasCharge && snap.activeCrystals > 0);
    const pulseKey = this.btnPulse.querySelector('.ability-key')!;
    pulseKey.textContent = isTouch ? 'Clear' : '[Q] Clear';

    this.btnFreeze.disabled = !hasCharge;
    this.btnFreeze.classList.toggle('ready', hasCharge);
    this.btnFreeze.classList.toggle('active', snap.freezeRemaining > 0);
    const freezeKey = this.btnFreeze.querySelector('.ability-key')!;
    freezeKey.textContent =
      snap.freezeRemaining > 0 ? `${Math.ceil(snap.freezeRemaining)}s` : isTouch ? '10s' : '[W] 10s';

    this.btnShield.disabled = !hasCharge;
    this.btnShield.classList.toggle('ready', hasCharge);
    this.btnShield.classList.toggle('active', snap.shieldRemaining > 0);
    const shieldKey = this.btnShield.querySelector('.ability-key')!;
    shieldKey.textContent =
      snap.shieldRemaining > 0 ? `${Math.ceil(snap.shieldRemaining)}s` : isTouch ? '12s' : '[E] 12s';
  }
}
