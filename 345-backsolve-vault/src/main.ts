import { VaultEngine, formatNum } from './engine';
import { WaveformBackdrop, drawMiniGauge } from './waveformCanvas';
import { vaultAudio } from './audio';
import type { ChoiceId, PerkId } from './types';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlightTerm(expr: string, term: string, active: boolean): string {
  const safeExpr = escapeHtml(expr);
  if (!active || !term) return safeExpr;
  const safeTerm = escapeHtml(term);
  const idx = safeExpr.indexOf(safeTerm);
  if (idx === -1) return safeExpr;
  return (
    safeExpr.slice(0, idx) +
    `<span class="conflict-mark">${safeTerm}</span>` +
    safeExpr.slice(idx + safeTerm.length)
  );
}

function formatTime(sec: number): string {
  const clamped = Math.max(0, Math.ceil(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

class BacksolveVaultApp {
  private engine = new VaultEngine();
  private backdrop: WaveformBackdrop;
  private animPhase = 0;
  private lastTs = 0;
  private rafId = 0;
  private miniCanvases = new Map<ChoiceId, HTMLCanvasElement>();
  private lastGamepadButtons: boolean[] = [];

  // Cached DOM references
  private hudBar = document.getElementById('hud-bar') as HTMLElement;
  private playDashboard = document.getElementById('play-dashboard') as HTMLElement;
  private titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private perkOverlay = document.getElementById('perk-overlay') as HTMLElement;
  private endOverlay = document.getElementById('end-overlay') as HTMLElement;

  private hudVaultBadge = document.getElementById('hud-vault-badge') as HTMLElement;
  private hudModeBadge = document.getElementById('hud-mode-badge') as HTMLElement;
  private hudShields = document.getElementById('hud-shields') as HTMLElement;
  private hudChargesText = document.getElementById('hud-charges-text') as HTMLElement;
  private hudSurgeFill = document.getElementById('hud-surge-fill') as HTMLElement;
  private hudTimer = document.getElementById('hud-timer') as HTMLElement;
  private hudScore = document.getElementById('hud-score') as HTMLElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private vaultTitle = document.getElementById('vault-title') as HTMLElement;
  private vaultStrategyTag = document.getElementById('vault-strategy-tag') as HTMLElement;
  private targetExpression = document.getElementById('target-expression') as HTMLElement;
  private targetOutputVal = document.getElementById('target-output-val') as HTMLElement;

  private pluginControls = document.getElementById('plugin-controls') as HTMLElement;
  private varControlsContainer = document.getElementById('var-controls-container') as HTMLElement;
  private btnInject = document.getElementById('btn-inject') as HTMLButtonElement;

  private backsolveControls = document.getElementById('backsolve-controls') as HTMLElement;
  private backsolveTestRow = document.getElementById('backsolve-test-row') as HTMLElement;

  private btnPrecision = document.getElementById('btn-precision') as HTMLButtonElement;
  private btnCapacitor = document.getElementById('btn-capacitor') as HTMLButtonElement;
  private capPct = document.getElementById('cap-pct') as HTMLElement;

  private feedbackBanner = document.getElementById('feedback-banner') as HTMLElement;
  private testLogEl = document.getElementById('test-log') as HTMLElement;
  private candidatesGrid = document.getElementById('candidates-grid') as HTMLElement;

  private titleRecords = document.getElementById('title-records') as HTMLElement;
  private perkVaultSummary = document.getElementById('perk-vault-summary') as HTMLElement;
  private perkRankStabilizer = document.getElementById('perk-rank-stabilizer') as HTMLElement;
  private perkRankCapacitor = document.getElementById('perk-rank-capacitor') as HTMLElement;
  private perkRankBattery = document.getElementById('perk-rank-battery') as HTMLElement;

  private endBadge = document.getElementById('end-badge') as HTMLElement;
  private endTitle = document.getElementById('end-title') as HTMLElement;
  private endStats = document.getElementById('end-stats') as HTMLElement;

  constructor() {
    const canvas = document.getElementById('waveform-canvas') as HTMLCanvasElement;
    this.backdrop = new WaveformBackdrop(canvas);

    this.bindEvents();
    this.registerWindowHandle();
    this.engine.subscribe(() => this.renderUI());

    void vaultAudio.init();
    void this.engine.hydrate();
    this.renderUI();

    window.addEventListener('resize', () => this.backdrop.resize());
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  private bindEvents(): void {
    const btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    const btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

    btnStart.addEventListener('click', (e) => {
      e.stopPropagation();
      this.engine.startHeist();
    });

    // Allow tapping anywhere on the title overlay to start immediately
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        this.engine.startHeist();
      }
    });

    btnRestart.addEventListener('click', () => this.engine.startHeist());

    this.btnInject.addEventListener('click', () => this.engine.injectTest());
    this.btnPrecision.addEventListener('click', () => this.engine.activatePrecisionBoost());
    this.btnCapacitor.addEventListener('click', () => this.engine.activatePowerCheck());

    this.btnMute.addEventListener('click', () => {
      const muted = vaultAudio.toggleMute();
      this.btnMute.textContent = muted ? '🔇' : '🔊';
    });

    document.querySelectorAll<HTMLButtonElement>('.perk-card').forEach((card) => {
      card.addEventListener('click', () => {
        const perk = card.dataset.perk as PerkId | undefined;
        if (perk) this.engine.selectPerk(perk);
      });
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      if (this.engine.state.screen === 'title' && (key === 'enter' || key === ' ')) {
        e.preventDefault();
        this.engine.startHeist();
        return;
      }
      if (
        (this.engine.state.screen === 'gameover' || this.engine.state.screen === 'victory') &&
        (key === 'enter' || key === ' ')
      ) {
        e.preventDefault();
        this.engine.startHeist();
        return;
      }
      if (this.engine.state.screen === 'perk') {
        if (key === '1') this.engine.selectPerk('stabilizer');
        if (key === '2') this.engine.selectPerk('capacitor');
        if (key === '3') this.engine.selectPerk('battery');
        return;
      }
      if (this.engine.state.screen !== 'playing') return;

      if (key === 'enter' || key === ' ') {
        if (this.engine.currentVault.mode === 'plugin') {
          e.preventDefault();
          this.engine.injectTest();
        }
      } else if (key === 'p') {
        this.engine.activatePrecisionBoost();
      } else if (key === 'e') {
        this.engine.activatePowerCheck();
      } else if (key === 'm') {
        const muted = vaultAudio.toggleMute();
        this.btnMute.textContent = muted ? '🔇' : '🔊';
      } else if (key === '1' || key === '2' || key === '3' || key === '4') {
        const ids: ChoiceId[] = ['A', 'B', 'C', 'D'];
        const chosen = ids[Number(key) - 1];
        if (this.engine.currentVault.mode === 'backsolve') {
          this.engine.testBacksolveChoice(chosen);
        } else {
          this.engine.commitChoice(chosen);
        }
      }
    });
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad) return;
    const pressed = pad.buttons.map((b) => Boolean(b?.pressed));
    const justPressed = (idx: number) => pressed[idx] && !this.lastGamepadButtons[idx];

    if (this.engine.state.screen === 'title' && (justPressed(0) || justPressed(9))) {
      this.engine.startHeist();
    } else if (this.engine.state.screen === 'playing') {
      if (justPressed(0)) {
        if (this.engine.currentVault.mode === 'plugin') this.engine.injectTest();
        else this.engine.testBacksolveChoice('B');
      }
      if (justPressed(1)) this.engine.activatePrecisionBoost();
      if (justPressed(2)) this.engine.activatePowerCheck();
    } else if (
      (this.engine.state.screen === 'gameover' || this.engine.state.screen === 'victory') &&
      (justPressed(0) || justPressed(9))
    ) {
      this.engine.startHeist();
    }

    this.lastGamepadButtons = pressed;
  }

  private registerWindowHandle(): void {
    window.game = {
      get state() {
        return this.engineRef.state;
      },
      engineRef: this.engine,
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.engine.step(dt);
          this.animPhase += dt;
        }
        this.updateDynamicBars();
        this.backdrop.step(0, this.getTelemetry());
      },
      pause: () => {
        this.engine.paused = true;
      },
      resume: () => {
        this.engine.paused = false;
      },
      startHeist: () => this.engine.startHeist(),
      injectTest: (x: number, y?: number) => this.engine.injectTest(x, y),
      testBacksolveChoice: (id: ChoiceId) => this.engine.testBacksolveChoice(id),
      commitChoice: (id: ChoiceId) => this.engine.commitChoice(id),
      activatePrecisionBoost: () => this.engine.activatePrecisionBoost(),
      activatePowerCheck: () => this.engine.activatePowerCheck(),
      selectPerk: (perk: PerkId) => this.engine.selectPerk(perk),
    } as typeof window.game & { engineRef: VaultEngine };
  }

  private getTelemetry() {
    const s = this.engine.state;
    const matchLocked = Object.values(this.engine.candidateResults).some(
      (r) => r.status === 'match',
    );
    const trapActive = Object.values(this.engine.candidateResults).some(
      (r) => r.status === 'false_tie' || r.status === 'undefined',
    );
    const targetNorm =
      this.engine.lastTargetValue === null
        ? 0.2
        : Math.tanh(this.engine.lastTargetValue / 18);
    const candNorm = matchLocked ? targetNorm : -targetNorm * 0.75;

    return {
      screen: s.screen,
      targetNormalized: targetNorm,
      candidateNormalized: candNorm,
      matchLocked,
      trapActive,
      surgeRatio: s.surgeVoltage / 100,
      pulseFlash: this.engine.pulseFlash,
      unlockBurst: this.engine.unlockBurst,
      mismatchShake: this.engine.mismatchShake,
    };
  }

  private updateDynamicBars(): void {
    const s = this.engine.state;
    this.hudTimer.textContent = formatTime(s.timeRemaining);
    this.hudTimer.classList.toggle('urgent', s.timeRemaining <= 25);
    this.hudScore.textContent = String(s.score);
    this.hudSurgeFill.style.width = `${Math.min(100, Math.round(s.surgeVoltage))}%`;
    const reserveStr = s.reserveCharges > 0 ? ` (+${s.reserveCharges})` : '';
    this.hudChargesText.textContent = `${s.charges}/${s.maxCharges}${reserveStr} ⚡`;

    if (s.perks.capacitor > 0) {
      this.btnCapacitor.classList.remove('hidden');
      const pct = Math.min(100, Math.floor(s.capacitorEnergy));
      this.capPct.textContent = `${pct}%`;
      this.btnCapacitor.disabled = pct < 100;
      this.btnCapacitor.classList.toggle('ready', pct >= 100);
    } else {
      this.btnCapacitor.classList.add('hidden');
    }
  }

  private renderUI(): void {
    const s = this.engine.state;
    const vault = this.engine.currentVault;

    this.titleOverlay.classList.toggle('hidden', s.screen !== 'title');
    this.perkOverlay.classList.toggle('hidden', s.screen !== 'perk');
    this.endOverlay.classList.toggle('hidden', s.screen !== 'gameover' && s.screen !== 'victory');

    const inGame = s.screen === 'playing' || s.screen === 'perk';
    this.hudBar.classList.toggle('hidden', !inGame);
    this.playDashboard.classList.toggle('hidden', !inGame);

    this.titleRecords.textContent = `BEST SCORE: ${this.engine.saveData.highScore} · BEST VAULTS: ${this.engine.saveData.bestVaults}/${s.totalVaults}`;
    this.btnMute.textContent = vaultAudio.isMuted() ? '🔇' : '🔊';

    if (s.screen === 'perk' && this.engine.lastUnlockSummary) {
      const u = this.engine.lastUnlockSummary;
      this.perkVaultSummary.textContent = `${u.vaultCode} ${u.vaultTitle} · +${u.pointsEarned} pts · +${u.timeBonus}s`;
      this.perkRankStabilizer.textContent = `RANK ${s.perks.stabilizer} → ${s.perks.stabilizer + 1}`;
      this.perkRankCapacitor.textContent = `RANK ${s.perks.capacitor} → ${s.perks.capacitor + 1}`;
      this.perkRankBattery.textContent = `RANK ${s.perks.battery} → ${s.perks.battery + 1}`;
    }

    if (s.screen === 'gameover' || s.screen === 'victory') {
      const won = s.screen === 'victory';
      this.endBadge.textContent = won ? 'HEIST COMPLETE' : 'LOCKDOWN TRIGGERED';
      this.endTitle.textContent = won ? 'ALL 8 VAULTS CRACKED' : 'SECTION TIME / SHIELDS DEPLETED';
      this.endStats.innerHTML = `
        <div class="end-stat-box">
          <span class="end-stat-label">FINAL SCORE</span>
          <span class="end-stat-val">${s.score}</span>
        </div>
        <div class="end-stat-box">
          <span class="end-stat-label">BEST SCORE</span>
          <span class="end-stat-val">${this.engine.saveData.highScore}</span>
        </div>
        <div class="end-stat-box">
          <span class="end-stat-label">VAULTS CRACKED</span>
          <span class="end-stat-val">${s.vaultIndex}/${s.totalVaults}</span>
        </div>
        <div class="end-stat-box">
          <span class="end-stat-label">SMART TESTS · TRAPS DODGED</span>
          <span class="end-stat-val">${s.smartTestsCount} · ${s.trapsDodged}</span>
        </div>
      `;
    }

    if (!inGame) return;

    // HUD top bar
    this.hudVaultBadge.textContent = `${vault.code} · ${s.vaultIndex + 1}/${s.totalVaults}`;
    this.hudModeBadge.textContent = vault.mode === 'plugin' ? 'PLUG-IN' : 'BACKSOLVE';
    this.hudModeBadge.classList.toggle('backsolve', vault.mode === 'backsolve');
    this.hudShields.textContent = '◆'.repeat(s.lives) + '◇'.repeat(Math.max(0, 3 - s.lives));
    this.updateDynamicBars();

    // Target panel
    this.vaultTitle.textContent = vault.title;
    this.vaultStrategyTag.textContent = vault.strategyTag;
    this.targetExpression.innerHTML = highlightTerm(
      vault.targetLabel,
      vault.targetConflictTerm,
      s.precisionBoostActive,
    );

    if (vault.mode === 'plugin') {
      this.targetOutputVal.textContent =
        this.engine.lastTargetValue === null && !this.engine.lastInputLabel
          ? '—'
          : `${formatNum(this.engine.lastTargetValue)} (${this.engine.lastInputLabel})`;
    } else {
      this.targetOutputVal.textContent =
        this.engine.lastTargetValue === null
          ? 'Test B or C'
          : `LHS ${formatNum(this.engine.lastTargetValue)} vs RHS ${formatNum(this.engine.lastBacksolveRhs)}`;
    }

    // Mode-specific controls
    this.pluginControls.classList.toggle('hidden', vault.mode !== 'plugin');
    this.backsolveControls.classList.toggle('hidden', vault.mode !== 'backsolve');

    if (vault.mode === 'plugin') {
      this.renderVarControls();
    } else {
      this.renderBacksolveControls();
    }

    // Precision boost button state
    this.btnPrecision.classList.toggle('highlight', s.hasTie && !s.precisionBoostActive);
    this.btnPrecision.disabled = s.precisionBoostActive;
    this.btnPrecision.innerHTML = s.precisionBoostActive
      ? '<span class="tool-icon">✓</span> BOOST ACTIVE'
      : '<span class="tool-icon">◎</span> PRECISION BOOST';

    // Feedback banner
    if (this.engine.feedbackBanner) {
      this.feedbackBanner.textContent = this.engine.feedbackBanner.text;
      this.feedbackBanner.className = `feedback-banner tone-${this.engine.feedbackBanner.tone}`;
    }

    // Compact test log
    this.testLogEl.innerHTML = this.engine.testLog
      .map(
        (entry) => `
        <div class="log-item ${entry.wasTrap ? 'trap' : ''}">
          <span>${escapeHtml(entry.inputLabel)} → ${formatNum(entry.targetOutput)}</span>
          <span>${entry.wasUndefined ? '÷0 TRAP' : entry.matches.length > 0 ? `MATCH: ${entry.matches.join(',')}` : 'NO MATCH'}</span>
        </div>`,
      )
      .join('');

    // Candidate cards
    this.renderCandidateCards();
  }

  private renderVarControls(): void {
    const vault = this.engine.currentVault;
    this.varControlsContainer.innerHTML = '';

    for (const v of vault.variables) {
      const currentVal = v.name === 'x' ? this.engine.inputX : this.engine.inputY;
      const row = document.createElement('div');
      row.className = 'var-row';

      const nameEl = document.createElement('span');
      nameEl.className = 'var-name';
      nameEl.textContent = `${v.name} = ${formatNum(currentVal)}`;
      row.appendChild(nameEl);

      const chips = document.createElement('div');
      chips.className = 'chip-group';
      for (const qv of v.quickValues) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'val-chip';
        if (qv === currentVal) chip.classList.add('selected');
        if (qv === 0 || qv === 1) chip.classList.add('trap-hint');
        chip.textContent = String(qv);
        chip.addEventListener('click', () => this.engine.setInputVar(v.name, qv));
        chips.appendChild(chip);
      }
      row.appendChild(chips);

      const stepper = document.createElement('div');
      stepper.className = 'stepper-group';
      const minus = document.createElement('button');
      minus.type = 'button';
      minus.className = 'step-btn';
      minus.textContent = '−';
      minus.addEventListener('click', () => this.engine.setInputVar(v.name, currentVal - 1));
      const plus = document.createElement('button');
      plus.type = 'button';
      plus.className = 'step-btn';
      plus.textContent = '+';
      plus.addEventListener('click', () => this.engine.setInputVar(v.name, currentVal + 1));
      stepper.append(minus, plus);
      row.appendChild(stepper);

      this.varControlsContainer.appendChild(row);
    }
  }

  private renderBacksolveControls(): void {
    const vault = this.engine.currentVault;
    this.backsolveTestRow.innerHTML = '';
    for (const c of vault.candidates) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-backsolve-test';
      if (c.id === 'B' || c.id === 'C') btn.classList.add('middle-rec');
      btn.textContent = `TEST ${c.id} (${c.numericValue})`;
      btn.addEventListener('click', () => this.engine.testBacksolveChoice(c.id));
      this.backsolveTestRow.appendChild(btn);
    }
  }

  private renderCandidateCards(): void {
    const vault = this.engine.currentVault;
    const boost = this.engine.state.precisionBoostActive;
    this.candidatesGrid.innerHTML = '';
    this.miniCanvases.clear();

    for (const cand of vault.candidates) {
      const res = this.engine.candidateResults[cand.id];
      const card = document.createElement('div');
      card.className = `cand-card status-${res.status}`;

      const idEl = document.createElement('div');
      idEl.className = 'cand-id';
      idEl.textContent = cand.id;

      const body = document.createElement('div');
      body.className = 'cand-body';

      const exprEl = document.createElement('div');
      exprEl.className = 'cand-expr';
      exprEl.innerHTML = highlightTerm(cand.label, cand.conflictTerm, boost);

      const tele = document.createElement('div');
      tele.className = 'cand-telemetry';

      const miniCanvas = document.createElement('canvas');
      miniCanvas.className = 'mini-wave';
      miniCanvas.width = 92;
      miniCanvas.height = 24;
      this.miniCanvases.set(cand.id, miniCanvas);

      const readout = document.createElement('span');
      readout.className = 'cand-readout';
      if (vault.mode === 'plugin') {
        readout.textContent = res.status === 'untested' ? '—' : `OUT: ${formatNum(res.value)}`;
      } else {
        readout.textContent =
          res.value === null
            ? '—'
            : `${formatNum(res.value)} vs ${formatNum(res.rhsValue ?? null)}`;
      }

      const pill = document.createElement('span');
      pill.className = `cand-status-pill ${res.status}`;
      const statusLabel: Record<typeof res.status, string> = {
        untested: 'UNTESTED',
        match: 'LOCKED MATCH',
        false_tie: 'FALSE TIE!',
        eliminated:
          res.directionHint === 'too_low'
            ? 'LHS < RHS'
            : res.directionHint === 'too_high'
              ? 'LHS > RHS'
              : 'ELIMINATED',
        undefined: 'UNDEF (÷0)',
      };
      pill.textContent = statusLabel[res.status];

      tele.append(miniCanvas, readout, pill);
      body.append(exprEl, tele);

      const unlockBtn = document.createElement('button');
      unlockBtn.type = 'button';
      unlockBtn.className = 'btn-unlock';
      unlockBtn.textContent = `UNLOCK ${cand.id}`;
      unlockBtn.addEventListener('click', () => this.engine.commitChoice(cand.id));

      card.append(idEl, body, unlockBtn);
      this.candidatesGrid.appendChild(card);
    }
  }

  private loop(ts: number): void {
    const dt = this.lastTs ? Math.min(0.1, (ts - this.lastTs) / 1000) : 0.016;
    this.lastTs = ts;
    this.animPhase += dt;

    this.pollGamepad();
    this.engine.step(dt);
    this.updateDynamicBars();
    this.backdrop.step(dt, this.getTelemetry());

    // Animate inline candidate mini-waveforms
    if (this.engine.state.screen === 'playing') {
      const vault = this.engine.currentVault;
      for (const cand of vault.candidates) {
        const mc = this.miniCanvases.get(cand.id);
        if (!mc) continue;
        const res = this.engine.candidateResults[cand.id];
        const targetRef =
          vault.mode === 'plugin' ? this.engine.lastTargetValue : res.rhsValue ?? null;
        drawMiniGauge(mc, targetRef, res.value, res.status, this.animPhase);
      }
    }

    this.rafId = requestAnimationFrame((next) => this.loop(next));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new BacksolveVaultApp();
});
