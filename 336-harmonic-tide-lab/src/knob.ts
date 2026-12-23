import { clampParam, computePeriod, PARAM_SPECS } from './stages';
import type { ParamKey } from './types';

export interface KnobCallbacks {
  onChange: (key: ParamKey, value: number, fromUser: boolean) => void;
  onFocus: (key: ParamKey) => void;
}

const MIN_ANGLE = -135;
const MAX_ANGLE = 135;
const ARC_RADIUS = 38;
const ARC_CIRCUMFERENCE = 2 * Math.PI * ARC_RADIUS;
const ARC_SPAN = ARC_CIRCUMFERENCE * (270 / 360);

export class RotaryKnob {
  readonly key: ParamKey;
  private root: HTMLElement;
  private dialEl: HTMLElement;
  private pointerGroup: SVGGElement;
  private arcFill: SVGCircleElement;
  private ledEl: HTMLElement;
  private valueEl: HTMLElement;
  private subEl: HTMLElement;
  private value: number;
  private callbacks: KnobCallbacks;

  private dragging = false;
  private dragStartY = 0;
  private dragStartX = 0;
  private dragStartVal = 0;

  constructor(container: HTMLElement, key: ParamKey, initialValue: number, callbacks: KnobCallbacks) {
    this.key = key;
    this.value = clampParam(key, initialValue);
    this.callbacks = callbacks;
    const spec = PARAM_SPECS[key];

    this.root = document.createElement('div');
    this.root.className = 'knob-module';
    this.root.dataset.param = key;

    // Header row: LED + Label + Key hint
    const header = document.createElement('div');
    header.className = 'knob-header';

    this.ledEl = document.createElement('span');
    this.ledEl.className = 'knob-led led-off';
    this.ledEl.title = 'Parameter lock status';

    const title = document.createElement('span');
    title.className = 'knob-label';
    title.textContent = spec.shortLabel;

    const hint = document.createElement('span');
    hint.className = 'knob-keyhint';
    hint.textContent = spec.keyHint;

    header.append(this.ledEl, title, hint);

    // Interactive SVG Rotary Dial
    this.dialEl = document.createElement('div');
    this.dialEl.className = 'knob-dial';
    this.dialEl.setAttribute('role', 'slider');
    this.dialEl.setAttribute('tabindex', '0');
    this.dialEl.setAttribute('aria-label', `${spec.label} (${key})`);
    this.dialEl.setAttribute('aria-valuemin', String(spec.min));
    this.dialEl.setAttribute('aria-valuemax', String(spec.max));

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.classList.add('knob-svg');

    // Outer scale tick marks (11 ticks across 270 deg)
    const ticksGroup = document.createElementNS(svgNS, 'g');
    for (let i = 0; i <= 10; i++) {
      const deg = MIN_ANGLE + (i / 10) * (MAX_ANGLE - MIN_ANGLE) - 90;
      const rad = (deg * Math.PI) / 180;
      const r1 = 44;
      const r2 = i % 5 === 0 ? 49 : 47;
      const line = document.createElementNS(svgNS, 'line');
      line.setAttribute('x1', (50 + Math.cos(rad) * r1).toFixed(2));
      line.setAttribute('y1', (50 + Math.sin(rad) * r1).toFixed(2));
      line.setAttribute('x2', (50 + Math.cos(rad) * r2).toFixed(2));
      line.setAttribute('y2', (50 + Math.sin(rad) * r2).toFixed(2));
      line.setAttribute('stroke', i % 5 === 0 ? 'rgba(130, 240, 180, 0.55)' : 'rgba(130, 200, 165, 0.25)');
      line.setAttribute('stroke-width', i % 5 === 0 ? '1.8' : '1.2');
      ticksGroup.appendChild(line);
    }

    // Track arc
    const arcBg = document.createElementNS(svgNS, 'circle');
    arcBg.setAttribute('cx', '50');
    arcBg.setAttribute('cy', '50');
    arcBg.setAttribute('r', String(ARC_RADIUS));
    arcBg.setAttribute('fill', 'none');
    arcBg.setAttribute('stroke', 'rgba(40, 82, 62, 0.55)');
    arcBg.setAttribute('stroke-width', '4.5');
    arcBg.setAttribute('stroke-linecap', 'round');
    arcBg.setAttribute('stroke-dasharray', `${ARC_SPAN.toFixed(2)} ${ARC_CIRCUMFERENCE.toFixed(2)}`);
    arcBg.setAttribute('transform', 'rotate(135 50 50)');

    // Active phosphor arc
    this.arcFill = document.createElementNS(svgNS, 'circle');
    this.arcFill.setAttribute('cx', '50');
    this.arcFill.setAttribute('cy', '50');
    this.arcFill.setAttribute('r', String(ARC_RADIUS));
    this.arcFill.setAttribute('fill', 'none');
    this.arcFill.setAttribute('stroke', '#3dff85');
    this.arcFill.setAttribute('stroke-width', '4.5');
    this.arcFill.setAttribute('stroke-linecap', 'round');
    this.arcFill.setAttribute('transform', 'rotate(135 50 50)');

    // Knurled metallic cap
    const capOuter = document.createElementNS(svgNS, 'circle');
    capOuter.setAttribute('cx', '50');
    capOuter.setAttribute('cy', '50');
    capOuter.setAttribute('r', '29');
    capOuter.setAttribute('fill', 'url(#knobMetalGrad)');
    capOuter.setAttribute('stroke', '#111917');
    capOuter.setAttribute('stroke-width', '2');

    const capInner = document.createElementNS(svgNS, 'circle');
    capInner.setAttribute('cx', '50');
    capInner.setAttribute('cy', '50');
    capInner.setAttribute('r', '23');
    capInner.setAttribute('fill', '#16201d');
    capInner.setAttribute('stroke', 'rgba(120, 220, 165, 0.22)');
    capInner.setAttribute('stroke-width', '1.2');

    // Rotating pointer notch
    this.pointerGroup = document.createElementNS(svgNS, 'g');
    const notch = document.createElementNS(svgNS, 'line');
    notch.setAttribute('x1', '50');
    notch.setAttribute('y1', '45');
    notch.setAttribute('x2', '50');
    notch.setAttribute('y2', '26');
    notch.setAttribute('stroke', '#82ffae');
    notch.setAttribute('stroke-width', '3.5');
    notch.setAttribute('stroke-linecap', 'round');
    this.pointerGroup.appendChild(notch);

    const defs = document.createElementNS(svgNS, 'defs');
    const grad = document.createElementNS(svgNS, 'radialGradient');
    grad.setAttribute('id', 'knobMetalGrad');
    grad.setAttribute('cx', '35%');
    grad.setAttribute('cy', '30%');
    const stop1 = document.createElementNS(svgNS, 'stop');
    stop1.setAttribute('offset', '0%');
    stop1.setAttribute('stop-color', '#3e4d48');
    const stop2 = document.createElementNS(svgNS, 'stop');
    stop2.setAttribute('offset', '100%');
    stop2.setAttribute('stop-color', '#18211e');
    grad.append(stop1, stop2);
    defs.appendChild(grad);

    svg.append(defs, ticksGroup, arcBg, this.arcFill, capOuter, capInner, this.pointerGroup);
    this.dialEl.appendChild(svg);

    // Value + Fine Stepper Row
    const footer = document.createElement('div');
    footer.className = 'knob-footer';

    const btnDec = document.createElement('button');
    btnDec.type = 'button';
    btnDec.className = 'knob-step-btn';
    btnDec.textContent = '−';
    btnDec.setAttribute('aria-label', `Decrease ${spec.label}`);
    btnDec.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onFocus(this.key);
      this.nudge(-spec.step);
    });

    const readoutBox = document.createElement('div');
    readoutBox.className = 'knob-readout';

    this.valueEl = document.createElement('div');
    this.valueEl.className = 'knob-val';

    this.subEl = document.createElement('div');
    this.subEl.className = 'knob-sub';

    readoutBox.append(this.valueEl, this.subEl);

    const btnInc = document.createElement('button');
    btnInc.type = 'button';
    btnInc.className = 'knob-step-btn';
    btnInc.textContent = '+';
    btnInc.setAttribute('aria-label', `Increase ${spec.label}`);
    btnInc.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onFocus(this.key);
      this.nudge(spec.step);
    });

    footer.append(btnDec, readoutBox, btnInc);
    this.root.append(header, this.dialEl, footer);
    container.appendChild(this.root);

    this.bindEvents();
    this.renderVisual();
  }

  private bindEvents(): void {
    const spec = PARAM_SPECS[this.key];

    this.dialEl.addEventListener('pointerdown', (e: PointerEvent) => {
      e.preventDefault();
      this.dragging = true;
      this.dragStartY = e.clientY;
      this.dragStartX = e.clientX;
      this.dragStartVal = this.value;
      this.dialEl.setPointerCapture(e.pointerId);
      this.root.classList.add('is-active');
      this.callbacks.onFocus(this.key);
    });

    this.dialEl.addEventListener('pointermove', (e: PointerEvent) => {
      if (!this.dragging) return;
      const dy = this.dragStartY - e.clientY;
      const dx = (e.clientX - this.dragStartX) * 0.35;
      const deltaPx = dy + dx;
      const range = spec.max - spec.min;
      const sensitivity = e.shiftKey ? 340 : 150;
      const raw = this.dragStartVal + (deltaPx / sensitivity) * range;
      const snap = e.shiftKey ? spec.fineStep : spec.step;
      const snapped = Math.round(raw / snap) * snap;
      const next = clampParam(this.key, snapped);
      if (Math.abs(next - this.value) >= 0.001) {
        this.value = next;
        this.renderVisual();
        this.callbacks.onChange(this.key, this.value, true);
      }
    });

    const endDrag = () => {
      if (!this.dragging) return;
      this.dragging = false;
      this.root.classList.remove('is-active');
    };
    this.dialEl.addEventListener('pointerup', endDrag);
    this.dialEl.addEventListener('pointercancel', endDrag);

    // Mouse wheel fine-tuning
    this.root.addEventListener(
      'wheel',
      (e: WheelEvent) => {
        e.preventDefault();
        this.callbacks.onFocus(this.key);
        const dir = e.deltaY < 0 ? 1 : -1;
        const step = e.shiftKey ? spec.fineStep : spec.step;
        this.nudge(dir * step);
      },
      { passive: false }
    );
  }

  nudge(delta: number): void {
    const next = clampParam(this.key, this.value + delta);
    if (Math.abs(next - this.value) >= 0.001) {
      this.value = next;
      this.renderVisual();
      this.callbacks.onChange(this.key, this.value, true);
    }
  }

  setValue(val: number): void {
    const next = clampParam(this.key, val);
    this.value = next;
    this.renderVisual();
  }

  setSelected(selected: boolean): void {
    this.root.classList.toggle('is-selected', selected);
  }

  setLockStatus(status: 'locked' | 'close' | 'off'): void {
    this.ledEl.className = `knob-led led-${status}`;
    if (status === 'locked') {
      this.arcFill.setAttribute('stroke', '#64ffda');
    } else if (status === 'close') {
      this.arcFill.setAttribute('stroke', '#ffca57');
    } else {
      this.arcFill.setAttribute('stroke', '#3dff85');
    }
  }

  private renderVisual(): void {
    const spec = PARAM_SPECS[this.key];
    const norm = (this.value - spec.min) / (spec.max - spec.min);
    const angle = MIN_ANGLE + norm * (MAX_ANGLE - MIN_ANGLE);
    this.pointerGroup.setAttribute('transform', `rotate(${angle.toFixed(1)} 50 50)`);

    const filledLen = Math.max(0.5, norm * ARC_SPAN);
    this.arcFill.setAttribute('stroke-dasharray', `${filledLen.toFixed(2)} ${ARC_CIRCUMFERENCE.toFixed(2)}`);

    this.dialEl.setAttribute('aria-valuenow', this.value.toFixed(2));
    this.valueEl.textContent = this.value >= 0 && (this.key === 'C' || this.key === 'D')
      ? `+${this.value.toFixed(2)}`
      : this.value.toFixed(2);

    if (this.key === 'B') {
      const period = computePeriod(this.value);
      const piMultiple = period / Math.PI;
      this.subEl.textContent = `T=${period.toFixed(2)} (${piMultiple.toFixed(2)}π)`;
    } else if (this.key === 'C') {
      const piFrac = this.value / Math.PI;
      this.subEl.textContent = `${piFrac >= 0 ? '+' : ''}${piFrac.toFixed(2)}π rad`;
    } else if (this.key === 'A') {
      this.subEl.textContent = `Peak ±${this.value.toFixed(2)}m`;
    } else {
      this.subEl.textContent = `Offset ${this.value >= 0 ? '+' : ''}${this.value.toFixed(2)}m`;
    }
  }
}
