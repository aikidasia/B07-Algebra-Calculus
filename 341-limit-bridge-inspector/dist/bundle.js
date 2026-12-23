(() => {
  // src/levels.ts
  var BRIDGE_LEVELS = [
    {
      id: 1,
      sectorCode: "SECTOR 01",
      title: "Pier Gap Span",
      subtitle: "Factoring a 0/0 Removable Hole",
      formulaDisplay: "f(x) = (x\xB2 \u2212 9) / (x \u2212 3)",
      atCNote: "At x = 3: 0/0 (point missing)",
      c: 3,
      evaluate: (x) => {
        if (Math.abs(x - 3) < 1e-12) return NaN;
        return (x * x - 9) / (x - 3);
      },
      definedAtC: null,
      leftLimit: 6,
      rightLimit: 6,
      correctLimit: "6",
      limitOptions: ["3", "6", "9", "DNE"],
      correctType: "removable",
      correctContinuous: false,
      algebraTool: {
        prompt: "Direct substitution gives 0/0. Factor to cancel the (x \u2212 3) hole:",
        indeterminateLabel: "0/0 FORM",
        options: [
          {
            id: "diff-squares",
            label: "(x \u2212 3)(x + 3) / (x \u2212 3)  \u2192  x + 3",
            simplified: "x + 3  \u21D2  3 + 3 = 6",
            isCorrect: true,
            feedback: "Exact! Canceling (x \u2212 3) reveals the deck converges to height L = 6."
          },
          {
            id: "wrong-minus",
            label: "(x \u2212 3)\xB2 / (x \u2212 3)  \u2192  x \u2212 3",
            simplified: "x \u2212 3  \u21D2  0",
            isCorrect: false,
            feedback: "Check the factorization: x\xB2 \u2212 9 is a difference of squares, not (x \u2212 3)\xB2."
          },
          {
            id: "wrong-const",
            label: "x\xB2 / x \u2212 9 / 3  \u2192  x \u2212 3",
            simplified: "x \u2212 3",
            isCorrect: false,
            feedback: "Cannot split a denominator across subtraction. Factor the numerator first."
          }
        ],
        solvedNote: "Simplified: f(x) = x + 3 (x \u2260 3) \u2192 L = 6"
      },
      defaultView: {
        yCenter: 6,
        xSpan: 6,
        ySpan: 6
      },
      hint: "Drive both drones toward x = 3 and use the 0/0 Algebra Lab. Both approach y = 6, even though f(3) is missing.",
      successSummary: "Both drones converged to y = 6! Because f(3) is undefined, the limit exists (L = 6) but there is a removable hole."
    },
    {
      id: 2,
      sectorCode: "SECTOR 02",
      title: "Displaced Deck Bolt",
      subtitle: "Removable Hole with Mismatched f(c) \u2260 L",
      formulaDisplay: "f(x) = (x\xB2 \u2212 1)/(x \u2212 1) for x \u2260 1,  f(1) = 5",
      atCNote: "At x = 1: anchor bolt sits at f(1) = 5",
      c: 1,
      evaluate: (x) => {
        if (Math.abs(x - 1) < 1e-12) return 5;
        return (x * x - 1) / (x - 1);
      },
      definedAtC: 5,
      leftLimit: 2,
      rightLimit: 2,
      correctLimit: "2",
      limitOptions: ["1", "2", "5", "DNE"],
      correctType: "removable",
      correctContinuous: false,
      algebraTool: {
        prompt: "Ignore the isolated bolt at f(1) = 5. Simplify the curve near x = 1:",
        indeterminateLabel: "0/0 FORM",
        options: [
          {
            id: "factor-x1",
            label: "(x \u2212 1)(x + 1) / (x \u2212 1)  \u2192  x + 1",
            simplified: "x + 1  \u21D2  1 + 1 = 2",
            isCorrect: true,
            feedback: "Correct! The approach limit is L = 2, even though the single point f(1) = 5 is displaced."
          },
          {
            id: "use-fc",
            label: "Use defined value  \u2192  f(1) = 5",
            simplified: "5",
            isCorrect: false,
            feedback: "A limit depends only on values arbitrarily close to c, not the isolated point at x = c."
          },
          {
            id: "wrong-sq",
            label: "(x\xB2 \u2212 1) / x  \u2192  x \u2212 1/x",
            simplified: "0",
            isCorrect: false,
            feedback: "Factor the numerator (x\xB2 \u2212 1) as (x \u2212 1)(x + 1) so (x \u2212 1) cancels cleanly."
          }
        ],
        solvedNote: "Limit L = 2, but f(1) = 5 \u2260 L (not continuous)"
      },
      defaultView: {
        yCenter: 3,
        xSpan: 5,
        ySpan: 6
      },
      hint: "Watch where the twin drones meet as x \u2192 1, not where the detached solid bolt sits at y = 5!",
      successSummary: "Great eye! The two-sided limit is L = 2, yet f(1) = 5 \u2260 2, so the bridge is NOT continuous."
    },
    {
      id: 3,
      sectorCode: "SECTOR 03",
      title: "Faultline Span",
      subtitle: "Piecewise Jump Discontinuity",
      formulaDisplay: "f(x) = 0.5x + 2 (x < 2)  |  \u22120.5x + 6 (x \u2265 2)",
      atCNote: "At x = 2: f(2) = 5 (right span closed)",
      c: 2,
      evaluate: (x) => {
        return x < 2 ? 0.5 * x + 2 : -0.5 * x + 6;
      },
      definedAtC: 5,
      leftLimit: 3,
      rightLimit: 5,
      correctLimit: "DNE",
      limitOptions: ["3", "4", "5", "DNE"],
      correctType: "jump",
      correctContinuous: false,
      defaultView: {
        yCenter: 4,
        xSpan: 6,
        ySpan: 6
      },
      hint: "Compare the cyan left readout (x \u2192 2\u207B) against the amber right readout (x \u2192 2\u207A). Do they agree?",
      successSummary: "Confirmed! Left limit is 3 and right limit is 5 (3 \u2260 5), creating a jump discontinuity where the two-sided limit DNE."
    },
    {
      id: 4,
      sectorCode: "SECTOR 04",
      title: "Radical Truss",
      subtitle: "Rationalizing a 0/0 Square-Root Form",
      formulaDisplay: "f(x) = (\u221A(x + 1) \u2212 1) / x",
      atCNote: "At x = 0: 0/0 (point missing)",
      c: 0,
      evaluate: (x) => {
        if (x < -1) return NaN;
        if (Math.abs(x) < 1e-12) return NaN;
        if (Math.abs(x) < 1e-4) {
          return 1 / (Math.sqrt(x + 1) + 1);
        }
        return (Math.sqrt(x + 1) - 1) / x;
      },
      definedAtC: null,
      leftLimit: 0.5,
      rightLimit: 0.5,
      correctLimit: "0.5",
      limitOptions: ["0", "0.5", "1", "DNE"],
      correctType: "removable",
      correctContinuous: false,
      algebraTool: {
        prompt: "Rationalize the numerator by multiplying top and bottom by its conjugate:",
        indeterminateLabel: "0/0 FORM",
        options: [
          {
            id: "conjugate",
            label: "Multiply by (\u221A(x+1)+1)/(\u221A(x+1)+1)  \u2192  1 / (\u221A(x+1) + 1)",
            simplified: "1 / (\u221A1 + 1) = 0.5",
            isCorrect: true,
            feedback: "Clean rationalization! ((x+1) \u2212 1) / (x(\u221A(x+1)+1)) simplifies to 1/(\u221A(x+1)+1) \u2192 0.5."
          },
          {
            id: "square-both",
            label: "Square numerator only  \u2192  (x + 1 \u2212 1) / x = 1",
            simplified: "1",
            isCorrect: false,
            feedback: "Squaring only the numerator changes the function value. Multiply by the conjugate over itself."
          },
          {
            id: "drop-root",
            label: "Drop \u221A sign  \u2192  (x + 1 \u2212 1) / x = 1",
            simplified: "1",
            isCorrect: false,
            feedback: "The square root cannot be dropped. Use the conjugate (\u221A(x + 1) + 1)."
          }
        ],
        solvedNote: "Rationalized: 1 / (\u221A(x+1) + 1) \u2192 L = 0.5"
      },
      defaultView: {
        yCenter: 0.5,
        xSpan: 1.8,
        ySpan: 1.8
      },
      hint: "Zoom in tight around x = 0 and rationalize the 0/0 radical form to pinpoint the exact limit height.",
      successSummary: "Precision lock! Both drones converge smoothly to L = 0.5, confirming a removable hole at (0, 0.5)."
    },
    {
      id: 5,
      sectorCode: "SECTOR 05",
      title: "Abyssal Chasm",
      subtitle: "Vertical Asymptote & Reciprocal Surge",
      formulaDisplay: "f(x) = 1 / (x \u2212 2)",
      atCNote: "At x = 2: 1/0 (unbounded cliff)",
      c: 2,
      evaluate: (x) => {
        const d = x - 2;
        if (Math.abs(d) < 1e-10) return NaN;
        return 1 / d;
      },
      definedAtC: null,
      leftLimit: "-inf",
      rightLimit: "inf",
      correctLimit: "DNE",
      limitOptions: ["0", "2", "\u221E", "DNE"],
      correctType: "infinite",
      correctContinuous: false,
      hasAsymptote: true,
      defaultView: {
        yCenter: 0,
        xSpan: 6,
        ySpan: 14
      },
      hint: "Watch f(x) shoot toward \u2212\u221E and +\u221E! Engage the RECIPROCAL SURGE (Space) to calm the energy alarm and verify 1/f(x) \u2192 0.",
      successSummary: "Asymptote contained! Left side plunges to \u2212\u221E while right side rockets to +\u221E \u2014 an infinite discontinuity (limit DNE)."
    },
    {
      id: 6,
      sectorCode: "SECTOR 06",
      title: "Harmonic Gale",
      subtitle: "High-Frequency Oscillating Discontinuity",
      formulaDisplay: "f(x) = sin(1 / x)",
      atCNote: "At x = 0: undefined (infinite oscillation)",
      c: 0,
      evaluate: (x) => {
        if (Math.abs(x) < 1e-12) return NaN;
        return Math.sin(1 / x);
      },
      definedAtC: null,
      leftLimit: "osc",
      rightLimit: "osc",
      correctLimit: "DNE",
      limitOptions: ["-1", "0", "1", "DNE"],
      correctType: "oscillating",
      correctContinuous: false,
      hasOscillation: true,
      defaultView: {
        yCenter: 0,
        xSpan: 2.2,
        ySpan: 3.2
      },
      hint: "Zoom deeper and deeper into x = 0. Notice the wave never flattens \u2014 it keeps flipping rapidly between \u22121 and +1!",
      successSummary: "Master Inspector! No matter how small \u03B4 gets, sin(1/x) keeps oscillating between \u22121 and +1, so the limit DNE."
    }
  ];

  // src/graphRenderer.ts
  function niceStep(rawStep) {
    if (!Number.isFinite(rawStep) || rawStep <= 0) return 1;
    const exp = Math.floor(Math.log10(rawStep));
    const pow = Math.pow(10, exp);
    const frac = rawStep / pow;
    if (frac <= 1.5) return 1 * pow;
    if (frac <= 3.5) return 2 * pow;
    if (frac <= 7.5) return 5 * pow;
    return 10 * pow;
  }
  function formatCoord(val, step) {
    if (!Number.isFinite(val)) return "\u2014";
    if (Math.abs(val) < 1e-11) return "0";
    const ref = step ?? Math.abs(val);
    if (Math.abs(val) >= 1e5 || Math.abs(val) > 0 && Math.abs(val) < 1e-4 && ref < 1e-4) {
      return val.toExponential(2);
    }
    const decimals = ref < 1 ? Math.min(6, Math.max(1, Math.ceil(-Math.log10(ref)) + 1)) : 1;
    const fixed = val.toFixed(decimals);
    return fixed.replace(/\.0+$/, "").replace(/(\.\d*?[1-9])0+$/, "$1");
  }
  var GraphRenderer = class {
    canvas;
    ctx;
    leftDroneImg;
    rightDroneImg;
    dronesReady = false;
    width = 1280;
    height = 720;
    dpr = 1;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
      this.leftDroneImg = new Image();
      this.rightDroneImg = new Image();
      let loadedCount = 0;
      const onLoad = () => {
        loadedCount++;
        if (loadedCount >= 2) this.dronesReady = true;
      };
      this.leftDroneImg.onload = onLoad;
      this.rightDroneImg.onload = onLoad;
      this.leftDroneImg.src = "assets/sprites/drone_left.png";
      this.rightDroneImg.src = "assets/sprites/drone_right.png";
    }
    resize(width, height) {
      this.width = Math.max(1, width);
      this.height = Math.max(1, height);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    render(p) {
      const ctx = this.ctx;
      const W = this.width;
      const H = this.height;
      const plotW = Math.max(260, W - p.rightInsetPx);
      const centerX = plotW * 0.5;
      const centerY = H * 0.52;
      let shakeX = 0;
      let shakeY = 0;
      if (p.alarmActive && !p.surgeActive) {
        shakeX = Math.sin(p.time * 47) * 2.5;
        shakeY = Math.cos(p.time * 53) * 2;
      }
      const bgGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        Math.min(plotW, H) * 0.08,
        centerX,
        centerY,
        Math.max(W, H) * 0.85
      );
      bgGrad.addColorStop(0, "#0f2038");
      bgGrad.addColorStop(0.55, "#091426");
      bgGrad.addColorStop(1, "#050b16");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.translate(shakeX, shakeY);
      const xSpan = p.level.defaultView.xSpan / p.zoomFactor;
      const yZoom = p.level.hasAsymptote ? Math.pow(p.zoomFactor, 0.35) : p.level.hasOscillation ? Math.min(p.zoomFactor, 1.45) : p.zoomFactor;
      const ySpan = p.level.defaultView.ySpan / yZoom;
      const pxPerX = plotW * 0.86 / xSpan;
      const pxPerY = H * 0.72 / ySpan;
      const toSX = (x) => centerX + (x - p.level.c) * pxPerX;
      const toSY = (y) => centerY - (y - p.yCenter) * pxPerY;
      const fromSX = (sx) => p.level.c + (sx - centerX) / pxPerX;
      const xMin = fromSX(-20);
      const xMax = fromSX(W + 20);
      const yMin = p.yCenter - (H - centerY + 40) / pxPerY;
      const yMax = p.yCenter + (centerY + 40) / pxPerY;
      this.drawGrid(ctx, W, H, xMin, xMax, yMin, yMax, toSX, toSY, pxPerX, pxPerY);
      const sxLeftDelta = toSX(p.level.c - p.delta);
      const sxRightDelta = toSX(p.level.c + p.delta);
      const bandW = Math.max(2, sxRightDelta - sxLeftDelta);
      const bandGrad = ctx.createLinearGradient(sxLeftDelta, 0, sxRightDelta, 0);
      bandGrad.addColorStop(0, "rgba(34, 211, 238, 0.08)");
      bandGrad.addColorStop(0.5, "rgba(99, 102, 241, 0.13)");
      bandGrad.addColorStop(1, "rgba(245, 158, 11, 0.08)");
      ctx.fillStyle = bandGrad;
      ctx.fillRect(sxLeftDelta, 0, bandW, H);
      ctx.strokeStyle = "rgba(34, 211, 238, 0.25)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(sxLeftDelta, 0);
      ctx.lineTo(sxLeftDelta, H);
      ctx.stroke();
      ctx.strokeStyle = "rgba(245, 158, 11, 0.25)";
      ctx.beginPath();
      ctx.moveTo(sxRightDelta, 0);
      ctx.lineTo(sxRightDelta, H);
      ctx.stroke();
      ctx.setLineDash([]);
      if (p.level.hasOscillation) {
        this.drawOscillatingGusts(ctx, centerX, centerY, plotW, H, p.time, p.zoomFactor);
      }
      if (p.level.hasAsymptote) {
        this.drawAsymptoteField(ctx, centerX, H, p.time, p.alarmActive, p.surgeActive);
      }
      ctx.save();
      ctx.strokeStyle = p.level.hasAsymptote ? p.surgeActive ? "rgba(56, 189, 248, 0.85)" : "rgba(244, 63, 94, 0.88)" : "rgba(129, 140, 248, 0.72)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(centerX, 64);
      ctx.lineTo(centerX, H - 40);
      ctx.stroke();
      ctx.setLineDash([]);
      const cLabel = `x = ${p.level.c}`;
      ctx.font = '700 12px "Space Mono", monospace';
      const cMetrics = ctx.measureText(cLabel);
      const pillW = cMetrics.width + 16;
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.strokeStyle = p.level.hasAsymptote && !p.surgeActive ? "#f43f5e" : "#818cf8";
      ctx.lineWidth = 1.2;
      this.roundRect(ctx, centerX - pillW / 2, 72, pillW, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#e2e8f0";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(cLabel, centerX, 83);
      ctx.restore();
      if (p.algebraSolved && p.level.correctLimit !== "DNE") {
        const L = Number(p.level.correctLimit);
        const syL = toSY(L);
        if (syL > 20 && syL < H - 20) {
          ctx.save();
          ctx.strokeStyle = "rgba(52, 211, 153, 0.85)";
          ctx.lineWidth = 1.6;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(0, syL);
          ctx.lineTo(plotW, syL);
          ctx.stroke();
          ctx.setLineDash([]);
          const lbl = `PREDICTED L = ${L}`;
          ctx.font = '700 11px "Space Mono", monospace';
          const lw = ctx.measureText(lbl).width + 14;
          ctx.fillStyle = "rgba(6, 78, 59, 0.92)";
          ctx.strokeStyle = "#34d399";
          this.roundRect(ctx, 18, syL - 11, lw, 22, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#a7f3d0";
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(lbl, 25, syL);
          ctx.restore();
        }
      }
      this.drawFunctionBridge(ctx, p, plotW, H, fromSX, toSY);
      this.drawDiscontinuityMarkers(ctx, p.level, toSX, toSY, p.time);
      this.drawApproachTrail(ctx, p.leftTrail, toSX, toSY, "#22d3ee", "rgba(34, 211, 238, 0.35)");
      this.drawApproachTrail(ctx, p.rightTrail, toSX, toSY, "#f59e0b", "rgba(245, 158, 11, 0.35)");
      const xL = p.level.c - p.delta;
      const xR = p.level.c + p.delta;
      const yL = p.level.evaluate(xL);
      const yR = p.level.evaluate(xR);
      this.drawDroneAndScanner(ctx, xL, yL, true, p, toSX, toSY, centerX, plotW, H);
      this.drawDroneAndScanner(ctx, xR, yR, false, p, toSX, toSY, centerX, plotW, H);
      this.drawZoomLensReticle(ctx, centerX, centerY, p, yL, yR, toSY);
      ctx.restore();
      if (p.alarmActive && !p.surgeActive) {
        const pulse = 0.22 + 0.16 * Math.sin(p.time * 10);
        const vGrad = ctx.createRadialGradient(
          centerX,
          centerY,
          Math.min(plotW, H) * 0.25,
          centerX,
          centerY,
          Math.max(W, H) * 0.7
        );
        vGrad.addColorStop(0, "rgba(244, 63, 94, 0)");
        vGrad.addColorStop(1, `rgba(244, 63, 94, ${pulse.toFixed(3)})`);
        ctx.fillStyle = vGrad;
        ctx.fillRect(0, 0, W, H);
      }
    }
    drawGrid(ctx, W, H, xMin, xMax, yMin, yMax, toSX, toSY, pxPerX, pxPerY) {
      const xStep = niceStep(95 / pxPerX);
      const yStep = niceStep(85 / pxPerY);
      const xSub = xStep / 5;
      const ySub = yStep / 5;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.055)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      const xSubStart = Math.floor(xMin / xSub) * xSub;
      for (let x = xSubStart, n = 0; x <= xMax && n < 240; x += xSub, n++) {
        const sx = toSX(x);
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, H);
      }
      const ySubStart = Math.floor(yMin / ySub) * ySub;
      for (let y = ySubStart, n = 0; y <= yMax && n < 240; y += ySub, n++) {
        const sy = toSY(y);
        ctx.moveTo(0, sy);
        ctx.lineTo(W, sy);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      const xStart = Math.floor(xMin / xStep) * xStep;
      for (let x = xStart, n = 0; x <= xMax && n < 80; x += xStep, n++) {
        const sx = toSX(x);
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, H);
      }
      const yStart = Math.floor(yMin / yStep) * yStep;
      for (let y = yStart, n = 0; y <= yMax && n < 80; y += yStep, n++) {
        const sy = toSY(y);
        ctx.moveTo(0, sy);
        ctx.lineTo(W, sy);
      }
      ctx.stroke();
      const sx0 = toSX(0);
      const sy0 = toSY(0);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.36)";
      ctx.lineWidth = 1.5;
      if (sx0 >= 0 && sx0 <= W) {
        ctx.beginPath();
        ctx.moveTo(sx0, 0);
        ctx.lineTo(sx0, H);
        ctx.stroke();
      }
      if (sy0 >= 0 && sy0 <= H) {
        ctx.beginPath();
        ctx.moveTo(0, sy0);
        ctx.lineTo(W, sy0);
        ctx.stroke();
      }
      ctx.font = '400 11px "Space Mono", monospace';
      ctx.fillStyle = "rgba(148, 163, 184, 0.72)";
      const xLabelY = Math.min(H - 14, Math.max(76, sy0 + 16));
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let x = xStart, n = 0; x <= xMax && n < 60; x += xStep, n++) {
        const sx = toSX(x);
        if (sx < 38 || sx > W - 38) continue;
        ctx.fillText(formatCoord(x, xStep), sx, xLabelY);
      }
      const yLabelX = Math.max(12, Math.min(W - 60, sx0 > 46 && sx0 < W * 0.45 ? sx0 - 8 : 12));
      ctx.textAlign = yLabelX === 12 ? "left" : "right";
      ctx.textBaseline = "middle";
      for (let y = yStart, n = 0; y <= yMax && n < 60; y += yStep, n++) {
        const sy = toSY(y);
        if (sy < 72 || sy > H - 48) continue;
        ctx.fillText(formatCoord(y, yStep), yLabelX, sy);
      }
    }
    drawOscillatingGusts(ctx, centerX, centerY, plotW, H, time, zoomFactor) {
      ctx.save();
      const intensity = Math.min(1, 0.35 + Math.log10(Math.max(1, zoomFactor)) * 0.16);
      for (let i = 0; i < 4; i++) {
        const phase = (time * 1.4 + i * 0.25) % 1;
        const radius = 26 + phase * Math.min(plotW, H) * 0.36;
        const alpha = (1 - phase) * 0.22 * intensity;
        ctx.strokeStyle = `rgba(192, 132, 252, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawAsymptoteField(ctx, centerX, H, time, alarmActive, surgeActive) {
      ctx.save();
      const halfW = surgeActive ? 22 : alarmActive ? 34 : 18;
      const grad = ctx.createLinearGradient(centerX - halfW, 0, centerX + halfW, 0);
      if (surgeActive) {
        grad.addColorStop(0, "rgba(56, 189, 248, 0)");
        grad.addColorStop(0.5, "rgba(56, 189, 248, 0.22)");
        grad.addColorStop(1, "rgba(56, 189, 248, 0)");
      } else {
        const a = alarmActive ? 0.26 + 0.12 * Math.sin(time * 12) : 0.14;
        grad.addColorStop(0, "rgba(244, 63, 94, 0)");
        grad.addColorStop(0.5, `rgba(244, 63, 94, ${a.toFixed(3)})`);
        grad.addColorStop(1, "rgba(244, 63, 94, 0)");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(centerX - halfW, 0, halfW * 2, H);
      ctx.strokeStyle = surgeActive ? "rgba(125, 211, 252, 0.55)" : "rgba(251, 113, 133, 0.6)";
      ctx.lineWidth = 1.4;
      const spacing = 42;
      const offset = time * (surgeActive ? 30 : 90) % spacing;
      for (let y = 70 + offset; y < H - 40; y += spacing) {
        ctx.beginPath();
        ctx.moveTo(centerX - 14, y - 5);
        ctx.lineTo(centerX - 9, y + 2);
        ctx.lineTo(centerX - 4, y - 5);
        ctx.stroke();
        const uy = H - y + 40;
        ctx.beginPath();
        ctx.moveTo(centerX + 4, uy + 5);
        ctx.lineTo(centerX + 9, uy - 2);
        ctx.lineTo(centerX + 14, uy + 5);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawFunctionBridge(ctx, p, plotW, H, fromSX, toSY) {
      const level = p.level;
      const samples = level.hasOscillation ? Math.min(1800, Math.round(plotW * 2.2)) : Math.round(plotW * 1.15);
      const stepPx = (plotW + 40) / samples;
      const segments = [];
      let current = [];
      let prevY = null;
      let prevX = null;
      for (let i = 0; i <= samples; i++) {
        const sx = -20 + i * stepPx;
        const x = fromSX(sx);
        if (prevX !== null && prevX < level.c && x >= level.c && (level.correctType === "jump" || level.hasAsymptote || level.hasOscillation)) {
          if (current.length > 1) segments.push(current);
          current = [];
          prevY = null;
        }
        const y = level.evaluate(x);
        const sy = toSY(y);
        const valid = Number.isFinite(y) && sy > -H * 1.5 && sy < H * 2.5;
        if (!valid) {
          if (current.length > 1) segments.push(current);
          current = [];
          prevY = null;
          prevX = x;
          continue;
        }
        if (prevY !== null && Math.abs(sy - prevY) > H * 0.75) {
          if (current.length > 1) segments.push(current);
          current = [];
        }
        current.push({ sx, sy });
        prevY = sy;
        prevX = x;
      }
      if (current.length > 1) segments.push(current);
      if (!level.hasOscillation) {
        ctx.save();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
        ctx.lineWidth = 1;
        for (const seg of segments) {
          ctx.beginPath();
          for (let i = 0; i < seg.length; i += 2) {
            const pt = seg[i];
            if (i === 0) ctx.moveTo(pt.sx, pt.sy + 14);
            else ctx.lineTo(pt.sx, pt.sy + 14);
          }
          ctx.stroke();
          ctx.beginPath();
          for (let i = 0; i + 14 < seg.length; i += 14) {
            const a = seg[i];
            const b = seg[i + 7];
            const cPt = seg[i + 14];
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy + 14);
            ctx.lineTo(cPt.sx, cPt.sy);
          }
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = level.hasOscillation ? "rgba(192, 132, 252, 0.35)" : "rgba(56, 189, 248, 0.28)";
      ctx.lineWidth = 7;
      for (const seg of segments) {
        ctx.beginPath();
        for (let i = 0; i < seg.length; i++) {
          if (i === 0) ctx.moveTo(seg[i].sx, seg[i].sy);
          else ctx.lineTo(seg[i].sx, seg[i].sy);
        }
        ctx.stroke();
      }
      ctx.strokeStyle = level.hasOscillation ? "#d8b4fe" : "#7dd3fc";
      ctx.lineWidth = 2.6;
      for (const seg of segments) {
        ctx.beginPath();
        for (let i = 0; i < seg.length; i++) {
          if (i === 0) ctx.moveTo(seg[i].sx, seg[i].sy);
          else ctx.lineTo(seg[i].sx, seg[i].sy);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    drawDiscontinuityMarkers(ctx, level, toSX, toSY, time) {
      const sx = toSX(level.c);
      const pulse = 1 + 0.14 * Math.sin(time * 4);
      if (typeof level.leftLimit === "number") {
        const isHole = level.definedAtC === null || level.definedAtC !== level.leftLimit;
        if (isHole) {
          const sy = toSY(level.leftLimit);
          ctx.save();
          ctx.beginPath();
          ctx.arc(sx, sy, 8.5 * pulse, 0, Math.PI * 2);
          ctx.fillStyle = "#091426";
          ctx.fill();
          ctx.lineWidth = 2.6;
          ctx.strokeStyle = "#38bdf8";
          ctx.stroke();
          ctx.restore();
        }
      }
      if (typeof level.rightLimit === "number" && level.rightLimit !== level.leftLimit) {
        const isRightOpen = level.definedAtC === null || level.definedAtC !== level.rightLimit;
        if (isRightOpen) {
          const sy = toSY(level.rightLimit);
          ctx.save();
          ctx.beginPath();
          ctx.arc(sx, sy, 8.5 * pulse, 0, Math.PI * 2);
          ctx.fillStyle = "#091426";
          ctx.fill();
          ctx.lineWidth = 2.6;
          ctx.strokeStyle = "#f59e0b";
          ctx.stroke();
          ctx.restore();
        }
      }
      if (level.definedAtC !== null) {
        const sy = toSY(level.definedAtC);
        ctx.save();
        ctx.shadowColor = "#34d399";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(sx, sy, 7, 0, Math.PI * 2);
        ctx.fillStyle = "#34d399";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#ecfdf5";
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.font = '700 11px "Space Mono", monospace';
        ctx.fillStyle = "#a7f3d0";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(`f(${level.c}) = ${level.definedAtC}`, sx + 14, sy);
        ctx.restore();
      }
    }
    drawApproachTrail(ctx, trail, toSX, toSY, coreColor, glowColor) {
      if (trail.length < 2) return;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1];
        const b = trail[i];
        if (!Number.isFinite(a.y) || !Number.isFinite(b.y)) continue;
        const sx1 = toSX(a.x);
        const sy1 = toSY(a.y);
        const sx2 = toSX(b.x);
        const sy2 = toSY(b.y);
        if (Math.abs(sy2 - sy1) > 400) continue;
        const t = i / trail.length;
        ctx.strokeStyle = glowColor;
        ctx.globalAlpha = t * 0.7;
        ctx.lineWidth = 7 * t + 2;
        ctx.beginPath();
        ctx.moveTo(sx1, sy1);
        ctx.lineTo(sx2, sy2);
        ctx.stroke();
        ctx.strokeStyle = coreColor;
        ctx.globalAlpha = t * 0.95;
        ctx.lineWidth = 2.6 * t + 0.8;
        ctx.beginPath();
        ctx.moveTo(sx1, sy1);
        ctx.lineTo(sx2, sy2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawDroneAndScanner(ctx, x, y, isLeft, p, toSX, toSY, centerX, plotW, H) {
      if (!Number.isFinite(y)) return;
      const sx = toSX(x);
      const rawSY = toSY(y);
      const clampedSY = Math.max(74, Math.min(H - 64, rawSY));
      const isOffscreenY = rawSY < 74 || rawSY > H - 64;
      const accent = isLeft ? "#22d3ee" : "#f59e0b";
      const glow = isLeft ? "rgba(34, 211, 238, 0.45)" : "rgba(245, 158, 11, 0.45)";
      ctx.save();
      ctx.strokeStyle = glow;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(sx, clampedSY);
      ctx.lineTo(centerX, clampedSY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(centerX, clampedSY, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = accent;
      ctx.shadowBlur = 12;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(sx, clampedSY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = accent;
      ctx.stroke();
      ctx.shadowBlur = 0;
      const hoverBob = Math.sin(p.time * 4.5 + (isLeft ? 0 : 1.7)) * 2.5;
      const droneOffsetX = isLeft ? -26 : 26;
      const droneX = Math.max(36, Math.min(plotW - 36, sx + droneOffsetX));
      const droneY = clampedSY - 24 + hoverBob;
      ctx.fillStyle = isLeft ? "rgba(34, 211, 238, 0.18)" : "rgba(245, 158, 11, 0.18)";
      ctx.beginPath();
      ctx.moveTo(droneX + (isLeft ? 14 : -14), droneY + 2);
      ctx.lineTo(sx - 6, clampedSY);
      ctx.lineTo(sx + 6, clampedSY);
      ctx.closePath();
      ctx.fill();
      const img = isLeft ? this.leftDroneImg : this.rightDroneImg;
      if (this.dronesReady) {
        const drawW = 54;
        const drawH = 27;
        ctx.save();
        ctx.translate(droneX, droneY);
        if (p.surgeActive && p.level.hasAsymptote) {
          ctx.strokeStyle = "rgba(56, 189, 248, 0.75)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(0, 0, 32, 18, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
      } else {
        ctx.fillStyle = accent;
        ctx.fillRect(droneX - 16, droneY - 8, 32, 16);
      }
      const tagText = isOffscreenY ? `${isLeft ? "L" : "R"}: ${y > 0 ? "+\u221E" : "\u2212\u221E"} (${formatCoord(y, 1)})` : `${isLeft ? "c\u207B" : "c\u207A"} y=${formatCoord(y, 1e-3)}`;
      ctx.font = '700 11px "Space Mono", monospace';
      const tw = ctx.measureText(tagText).width + 12;
      const tagX = isLeft ? Math.max(10, droneX - tw + 12) : Math.min(plotW - tw - 10, droneX - 12);
      const tagY = Math.max(66, droneY - 30);
      ctx.fillStyle = "rgba(9, 20, 38, 0.88)";
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1;
      this.roundRect(ctx, tagX, tagY, tw, 20, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isLeft ? "#a5f3fc" : "#fde68a";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(tagText, tagX + 6, tagY + 10);
      ctx.restore();
    }
    drawZoomLensReticle(ctx, centerX, centerY, p, yL, yR, toSY) {
      const converged = Number.isFinite(yL) && Number.isFinite(yR) && Math.abs(yL - yR) < 0.15 && !p.level.hasOscillation;
      const focusY = converged ? toSY((yL + yR) * 0.5) : centerY;
      const clampedFocusY = Math.max(120, Math.min(this.height - 120, focusY));
      const radius = Math.min(110, 62 + Math.log10(Math.max(1, p.zoomFactor)) * 11);
      ctx.save();
      ctx.strokeStyle = converged ? "rgba(52, 211, 153, 0.48)" : p.alarmActive && !p.surgeActive ? "rgba(244, 63, 94, 0.52)" : "rgba(56, 189, 248, 0.34)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        const a0 = i * (Math.PI / 2) + 0.25 + p.time * 0.18;
        const a1 = a0 + 0.85;
        ctx.beginPath();
        ctx.arc(centerX, clampedFocusY, radius, a0, a1);
        ctx.stroke();
      }
      for (let i = 0; i < 4; i++) {
        const ang = i * (Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(centerX + Math.cos(ang) * (radius - 6), clampedFocusY + Math.sin(ang) * (radius - 6));
        ctx.lineTo(centerX + Math.cos(ang) * (radius + 6), clampedFocusY + Math.sin(ang) * (radius + 6));
        ctx.stroke();
      }
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
  };

  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/audio.ts
  var TRACKS = {
    bgm: "assets/audio/bgm_blueprint.mp3",
    zoom: "assets/audio/sfx_zoom_click.wav",
    pulse: "assets/audio/sfx_drone_pulse.wav",
    algebra: "assets/audio/sfx_algebra_solve.wav",
    surge: "assets/audio/sfx_surge_clamp.wav",
    alarm: "assets/audio/sfx_alarm.wav",
    success: "assets/audio/sfx_success.wav",
    error: "assets/audio/sfx_error.wav",
    click: "assets/audio/sfx_ui_click.wav"
  };
  var GameAudio = class {
    mgr;
    loading = false;
    tracksReady = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.62,
        muteStorageKey: "limit_bridge_inspector_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async unlockAndStart() {
      this.mgr.unlock();
      if (!this.loading) {
        this.loading = true;
        await this.mgr.load(TRACKS);
        this.tracksReady = true;
      }
      if (this.tracksReady && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playZoomClick(zoomUp) {
      if (!this.tracksReady) return;
      this.mgr.playSfx("zoom", {
        volume: 0.38,
        rate: zoomUp ? 1.12 : 0.9,
        minGapMs: 65
      });
    }
    playDronePulse(tier) {
      if (!this.tracksReady) return;
      const rate = 0.85 + Math.min(tier, 5) * 0.1;
      this.mgr.playSfx("pulse", { volume: 0.36, rate, minGapMs: 140 });
    }
    playAlgebraSolve() {
      if (!this.tracksReady) return;
      this.mgr.playSfx("algebra", { volume: 0.62, minGapMs: 120 });
    }
    playSurgeClamp() {
      if (!this.tracksReady) return;
      this.mgr.playSfx("surge", { volume: 0.65, minGapMs: 200 });
    }
    playAlarm() {
      if (!this.tracksReady) return;
      this.mgr.playSfx("alarm", { volume: 0.42, minGapMs: 620 });
    }
    playSuccess() {
      if (!this.tracksReady) return;
      this.mgr.playSfx("success", { volume: 0.72, minGapMs: 200 });
    }
    playError() {
      if (!this.tracksReady) return;
      this.mgr.playSfx("error", { volume: 0.6, minGapMs: 180 });
    }
    playUiClick() {
      if (!this.tracksReady) return;
      this.mgr.playSfx("click", { volume: 0.42, minGapMs: 40 });
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/main.ts
  var LimitBridgeGame = class {
    canvas;
    renderer;
    audio;
    screen = "title";
    paused = false;
    levelIndex = 0;
    score = 0;
    lives = 3;
    streak = 0;
    attemptsOnLevel = 0;
    // Simulation state
    time = 0;
    logDelta = 0.25;
    // delta = 10^logDelta (starts around 1.77, goes down to 10^-5)
    targetLogDelta = 0.25;
    zoomFactor = 1;
    targetZoomFactor = 1;
    autoZoom = true;
    yCenter = 6;
    lastPrecisionTier = 0;
    surgeActive = false;
    alarmActive = false;
    algebraSolved = false;
    leftTrail = [];
    rightTrail = [];
    // Report selections
    selectedLimit = null;
    selectedType = null;
    selectedContinuous = null;
    // Input flags
    keys = /* @__PURE__ */ new Set();
    holdIn = false;
    holdOut = false;
    holdZoomIn = false;
    holdZoomOut = false;
    dragActive = false;
    dragLastX = 0;
    dragLastY = 0;
    // DOM references
    hudLayer = document.getElementById("hud-layer");
    titleOverlay = document.getElementById("title-overlay");
    completeOverlay = document.getElementById("level-complete-overlay");
    gameoverOverlay = document.getElementById("gameover-overlay");
    helpOverlay = document.getElementById("help-overlay");
    inspectConsole = document.getElementById("inspect-console");
    elSector = document.getElementById("hud-sector");
    elTitle = document.getElementById("hud-title");
    elFormula = document.getElementById("hud-formula");
    elAtC = document.getElementById("hud-at-c");
    elScore = document.getElementById("hud-score");
    elReadoutLeft = document.getElementById("readout-left");
    elReadoutRight = document.getElementById("readout-right");
    elDelta = document.getElementById("hud-delta");
    elZoom = document.getElementById("hud-zoom");
    elHint = document.getElementById("hud-hint");
    elAlarmBanner = document.getElementById("alarm-banner");
    elAlarmText = document.getElementById("alarm-text");
    btnSurge = document.getElementById("btn-surge");
    elAlgebraSection = document.getElementById("algebra-section");
    elAlgebraBadge = document.getElementById("algebra-badge");
    elAlgebraPrompt = document.getElementById("algebra-prompt");
    elAlgebraOptions = document.getElementById("algebra-options");
    elAlgebraFeedback = document.getElementById("algebra-feedback");
    elLimitChoices = document.getElementById("limit-choices");
    elTypeChoices = document.getElementById("type-choices");
    elContChoices = document.getElementById("cont-choices");
    elReportFeedback = document.getElementById("report-feedback");
    btnMute = document.getElementById("btn-mute");
    rafId = 0;
    lastTs = 0;
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.renderer = new GraphRenderer(this.canvas);
      this.audio = new GameAudio();
      this.handleResize();
      window.addEventListener("resize", () => this.handleResize());
      this.adaptTouchLegend();
      this.bindControls();
      this.loadLevel(0, false);
      this.registerWindowHandle();
      document.fonts?.ready?.then(() => {
        this.renderFrame();
      });
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }
    get currentLevel() {
      return BRIDGE_LEVELS[this.levelIndex] ?? BRIDGE_LEVELS[0];
    }
    get delta() {
      return Math.pow(10, this.logDelta);
    }
    handleResize() {
      this.renderer.resize(window.innerWidth, window.innerHeight);
    }
    adaptTouchLegend() {
      if (window.matchMedia("(pointer: coarse)").matches) {
        const legend = document.getElementById("title-controls-legend");
        if (legend) {
          legend.innerHTML = `
          <div class="legend-item">
            <strong>APPROACH DRONES</strong>
            Hold Approach In / Out or drag left-right on graph
          </div>
          <div class="legend-item">
            <strong>INFINITE ZOOM LENS</strong>
            Tap Zoom +/- or drag vertically to inspect \u03B5-\u03B4 detail
          </div>
          <div class="legend-item">
            <strong>INSPECT REPORT</strong>
            Tap Inspect Report to solve 0/0 algebra &amp; classify
          </div>
          <div class="legend-item">
            <strong>RECIPROCAL SURGE</strong>
            Tap Reciprocal Surge to calm asymptote energy alarms
          </div>
        `;
        }
      }
    }
    bindControls() {
      const startBtn = document.getElementById("btn-start-game");
      const startAction = () => {
        void this.audio.unlockAndStart();
        this.audio.playUiClick();
        this.startGame();
      };
      startBtn.addEventListener("click", startAction);
      document.getElementById("btn-next-level").addEventListener("click", () => {
        this.audio.playUiClick();
        this.completeOverlay.classList.add("hidden");
        if (this.levelIndex + 1 < BRIDGE_LEVELS.length) {
          this.loadLevel(this.levelIndex + 1, true);
          this.screen = "playing";
        } else {
          this.showGameOver();
        }
      });
      document.getElementById("btn-play-again").addEventListener("click", () => {
        this.audio.playUiClick();
        this.gameoverOverlay.classList.add("hidden");
        this.score = 0;
        this.streak = 0;
        this.lives = 3;
        this.elScore.textContent = "0";
        this.loadLevel(0, true);
        this.screen = "playing";
      });
      document.getElementById("btn-help").addEventListener("click", () => {
        this.audio.playUiClick();
        this.helpOverlay.classList.remove("hidden");
        this.paused = true;
      });
      document.getElementById("btn-close-help").addEventListener("click", () => {
        this.audio.playUiClick();
        this.helpOverlay.classList.add("hidden");
        this.paused = false;
      });
      this.btnMute.addEventListener("click", () => {
        void this.audio.unlockAndStart();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
      });
      document.getElementById("btn-open-console").addEventListener("click", () => {
        this.audio.playUiClick();
        this.inspectConsole.classList.add("mobile-open");
      });
      document.getElementById("btn-close-console").addEventListener("click", () => {
        this.audio.playUiClick();
        this.inspectConsole.classList.remove("mobile-open");
      });
      const bindHold = (id, setter, onDown) => {
        const el = document.getElementById(id);
        const down = (e) => {
          e.preventDefault();
          void this.audio.unlockAndStart();
          setter(true);
          el.classList.add("active");
          onDown?.();
        };
        const up = () => {
          setter(false);
          el.classList.remove("active");
        };
        el.addEventListener("pointerdown", down);
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
      };
      bindHold("btn-approach-in", (v) => this.holdIn = v, () => {
        this.autoZoom = true;
      });
      bindHold("btn-approach-out", (v) => this.holdOut = v);
      bindHold("btn-zoom-in", (v) => this.holdZoomIn = v, () => {
        this.autoZoom = false;
        this.audio.playZoomClick(true);
      });
      bindHold("btn-zoom-out", (v) => this.holdZoomOut = v, () => {
        this.autoZoom = false;
        this.audio.playZoomClick(false);
      });
      document.getElementById("btn-reset-view").addEventListener("click", () => {
        this.audio.playUiClick();
        this.resetDroneView();
      });
      this.btnSurge.addEventListener("click", () => {
        this.activateReciprocalSurge();
      });
      this.elTypeChoices.querySelectorAll(".pill-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.playUiClick();
          this.selectedType = btn.dataset.type || null;
          this.elTypeChoices.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("selected"));
          btn.classList.add("selected");
          this.elReportFeedback.classList.add("hidden");
        });
      });
      this.elContChoices.querySelectorAll(".pill-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.playUiClick();
          this.selectedContinuous = btn.dataset.cont === "yes";
          this.elContChoices.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("selected"));
          btn.classList.add("selected");
          this.elReportFeedback.classList.add("hidden");
        });
      });
      document.getElementById("btn-submit-report").addEventListener("click", () => {
        this.submitReport();
      });
      window.addEventListener("keydown", (e) => {
        const code = e.code;
        if (this.screen === "title" && (code === "Enter" || code === "Space")) {
          e.preventDefault();
          startAction();
          return;
        }
        if (this.screen === "level_complete" && (code === "Enter" || code === "Space")) {
          e.preventDefault();
          document.getElementById("btn-next-level").click();
          return;
        }
        if (code === "Space" && this.screen === "playing") {
          if (this.currentLevel.hasAsymptote) {
            e.preventDefault();
            this.activateReciprocalSurge();
          }
          return;
        }
        if (code === "KeyR" && this.screen === "playing") {
          this.resetDroneView();
          return;
        }
        if (code === "ArrowRight" || code === "ArrowLeft" || code === "ArrowUp" || code === "ArrowDown" || code === "KeyA" || code === "KeyD" || code === "KeyW" || code === "KeyS" || code === "Equal" || code === "Minus") {
          this.keys.add(code);
          if (code === "KeyW" || code === "ArrowUp" || code === "Equal") {
            this.autoZoom = false;
          }
          if (code === "KeyS" || code === "ArrowDown" || code === "Minus") {
            this.autoZoom = false;
          }
          if (code === "KeyD" || code === "ArrowRight") {
            this.autoZoom = true;
          }
        }
      });
      window.addEventListener("keyup", (e) => {
        this.keys.delete(e.code);
      });
      this.canvas.addEventListener(
        "wheel",
        (e) => {
          if (this.screen !== "playing") return;
          e.preventDefault();
          void this.audio.unlockAndStart();
          this.autoZoom = false;
          const factor = e.deltaY < 0 ? 1.28 : 0.78;
          this.targetZoomFactor = Math.max(0.45, Math.min(25e4, this.targetZoomFactor * factor));
          this.audio.playZoomClick(e.deltaY < 0);
        },
        { passive: false }
      );
      this.canvas.addEventListener("pointerdown", (e) => {
        if (this.screen !== "playing") return;
        void this.audio.unlockAndStart();
        this.dragActive = true;
        this.dragLastX = e.clientX;
        this.dragLastY = e.clientY;
        this.canvas.setPointerCapture(e.pointerId);
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (!this.dragActive || this.screen !== "playing") return;
        const dx = e.clientX - this.dragLastX;
        const dy = e.clientY - this.dragLastY;
        this.dragLastX = e.clientX;
        this.dragLastY = e.clientY;
        if (Math.abs(dx) > 0.5) {
          this.targetLogDelta = Math.max(-5, Math.min(0.42, this.targetLogDelta - dx * 8e-3));
          this.autoZoom = true;
        }
        if (Math.abs(dy) > 1.2) {
          this.autoZoom = false;
          const zMul = Math.exp(-dy * 0.012);
          this.targetZoomFactor = Math.max(0.45, Math.min(25e4, this.targetZoomFactor * zMul));
        }
      });
      const endDrag = () => {
        this.dragActive = false;
      };
      this.canvas.addEventListener("pointerup", endDrag);
      this.canvas.addEventListener("pointercancel", endDrag);
    }
    startGame() {
      this.titleOverlay.classList.add("hidden");
      this.hudLayer.classList.remove("hidden");
      this.screen = "playing";
      this.score = 0;
      this.streak = 0;
      this.lives = 3;
      this.elScore.textContent = "0";
      this.loadLevel(0, true);
    }
    loadLevel(index, resetView) {
      this.levelIndex = Math.max(0, Math.min(BRIDGE_LEVELS.length - 1, index));
      const lvl = this.currentLevel;
      this.attemptsOnLevel = 0;
      this.surgeActive = false;
      this.alarmActive = false;
      this.algebraSolved = false;
      this.selectedLimit = null;
      this.selectedType = null;
      this.selectedContinuous = null;
      this.lastPrecisionTier = 0;
      if (resetView || this.screen === "title") {
        this.resetDroneView();
      }
      this.elSector.textContent = `${lvl.sectorCode}/${String(BRIDGE_LEVELS.length).padStart(2, "0")}`;
      this.elTitle.textContent = lvl.title;
      this.elFormula.textContent = lvl.formulaDisplay;
      this.elAtC.textContent = lvl.atCNote;
      this.elHint.textContent = `TIP: ${lvl.hint}`;
      this.elAlarmBanner.classList.add("hidden");
      this.elAlarmBanner.classList.remove("stabilized");
      this.elReportFeedback.classList.add("hidden");
      this.elTypeChoices.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("selected"));
      this.elContChoices.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("selected"));
      this.elLimitChoices.innerHTML = "";
      for (const opt of lvl.limitOptions) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pill-btn";
        btn.textContent = opt === "DNE" ? "DNE" : `L = ${opt}`;
        btn.addEventListener("click", () => {
          this.audio.playUiClick();
          this.selectedLimit = opt;
          this.elLimitChoices.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("selected"));
          btn.classList.add("selected");
          this.elReportFeedback.classList.add("hidden");
        });
        this.elLimitChoices.appendChild(btn);
      }
      if (lvl.algebraTool) {
        this.elAlgebraSection.classList.remove("hidden");
        this.elAlgebraBadge.textContent = lvl.algebraTool.indeterminateLabel;
        this.elAlgebraPrompt.textContent = lvl.algebraTool.prompt;
        this.elAlgebraFeedback.classList.add("hidden");
        this.elAlgebraFeedback.classList.remove("err");
        this.elAlgebraOptions.innerHTML = "";
        for (const opt of lvl.algebraTool.options) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "algebra-opt-btn";
          btn.textContent = opt.label;
          btn.addEventListener("click", () => {
            if (this.algebraSolved) return;
            if (opt.isCorrect) {
              this.algebraSolved = true;
              this.audio.playAlgebraSolve();
              btn.classList.add("correct");
              this.elAlgebraBadge.textContent = "RESOLVED";
              this.elAlgebraFeedback.textContent = opt.feedback;
              this.elAlgebraFeedback.classList.remove("hidden", "err");
            } else {
              this.audio.playError();
              btn.classList.add("wrong");
              this.elAlgebraFeedback.textContent = opt.feedback;
              this.elAlgebraFeedback.classList.remove("hidden");
              this.elAlgebraFeedback.classList.add("err");
            }
          });
          this.elAlgebraOptions.appendChild(btn);
        }
      } else {
        this.elAlgebraSection.classList.add("hidden");
      }
      this.inspectConsole.classList.remove("mobile-open");
      this.updateTelemetryDOM();
    }
    resetDroneView() {
      const lvl = this.currentLevel;
      this.logDelta = lvl.hasOscillation ? -0.2 : 0.18;
      this.targetLogDelta = this.logDelta;
      this.zoomFactor = 1;
      this.targetZoomFactor = 1;
      this.autoZoom = true;
      this.yCenter = lvl.defaultView.yCenter;
      this.leftTrail = [];
      this.rightTrail = [];
      this.pushTrailSamples();
    }
    activateReciprocalSurge() {
      if (!this.currentLevel.hasAsymptote || this.surgeActive) return;
      this.surgeActive = true;
      this.audio.playSurgeClamp();
      this.elAlarmBanner.classList.remove("hidden");
      this.elAlarmBanner.classList.add("stabilized");
      this.elAlarmText.textContent = "RECIPROCAL CLAMP LOCKED: 1/f(x) \u2192 0";
      this.btnSurge.classList.add("hidden");
    }
    submitReport() {
      const lvl = this.currentLevel;
      if (this.selectedLimit === null || this.selectedType === null || this.selectedContinuous === null) {
        this.audio.playError();
        this.elReportFeedback.textContent = "Select an answer for all 3 inspection fields before submitting.";
        this.elReportFeedback.classList.remove("hidden", "ok");
        return;
      }
      const errors = [];
      if (this.selectedLimit !== lvl.correctLimit) {
        errors.push(
          lvl.correctLimit === "DNE" ? "Check the Two-Sided Limit: left and right drones do not converge to a single finite height." : "Check the Two-Sided Limit: zoom in closer or use the 0/0 Algebra Lab to find the exact height L."
        );
      }
      if (this.selectedType !== lvl.correctType) {
        errors.push("Check the Bridge Classification: observe whether there is a hole, jump, vertical cliff, or rapid wave.");
      }
      if (this.selectedContinuous !== lvl.correctContinuous) {
        errors.push(
          lvl.definedAtC === null ? "Continuity requires f(c) to exist! Here f(c) is missing." : "Continuity requires lim f(x) = f(c). Compare the limit height to the defined bolt f(c)."
        );
      }
      if (errors.length > 0) {
        this.attemptsOnLevel++;
        this.streak = 0;
        this.audio.playError();
        this.elReportFeedback.textContent = errors[0];
        this.elReportFeedback.classList.remove("hidden", "ok");
        return;
      }
      this.audio.playSuccess();
      this.streak++;
      const basePts = 200;
      const algebraBonus = lvl.algebraTool && this.algebraSolved ? 50 : 0;
      const surgeBonus = lvl.hasAsymptote && this.surgeActive ? 50 : 0;
      const accuracyBonus = this.attemptsOnLevel === 0 ? 50 : 0;
      const earned = basePts + algebraBonus + surgeBonus + accuracyBonus;
      this.score += earned;
      this.elScore.textContent = String(this.score);
      this.inspectConsole.classList.remove("mobile-open");
      if (this.levelIndex + 1 >= BRIDGE_LEVELS.length) {
        this.showGameOver();
      } else {
        this.screen = "level_complete";
        document.getElementById("complete-eyebrow").textContent = `${lvl.sectorCode} CERTIFIED`;
        document.getElementById("complete-title").textContent = lvl.title.toUpperCase();
        document.getElementById("complete-summary").textContent = lvl.successSummary;
        document.getElementById("complete-points").textContent = `+${earned} PTS`;
        document.getElementById("complete-total").textContent = `TOTAL: ${this.score}`;
        document.getElementById("btn-next-level").textContent = `NEXT: SECTOR 0${this.levelIndex + 2}`;
        this.completeOverlay.classList.remove("hidden");
      }
    }
    showGameOver() {
      this.screen = "gameover";
      document.getElementById("final-score-chip").textContent = `FINAL SCORE: ${this.score}`;
      const rank = this.score >= 1500 ? "S-CLASS" : this.score >= 1200 ? "A-CLASS" : "B-CLASS";
      document.getElementById("final-rank-chip").textContent = `RANK: ${rank}`;
      this.gameoverOverlay.classList.remove("hidden");
    }
    pollGamepad(dt) {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      for (const pad of pads) {
        if (!pad) continue;
        const axX = pad.axes[0] ?? 0;
        const axY = pad.axes[1] ?? 0;
        if (Math.abs(axX) > 0.22) {
          this.targetLogDelta = Math.max(-5, Math.min(0.42, this.targetLogDelta - axX * 1.15 * dt));
          this.autoZoom = true;
        }
        if (Math.abs(axY) > 0.22) {
          this.autoZoom = false;
          this.targetZoomFactor = Math.max(0.45, Math.min(25e4, this.targetZoomFactor * Math.exp(-axY * 1.6 * dt)));
        }
        if (pad.buttons[0]?.pressed && this.currentLevel.hasAsymptote && !this.surgeActive) {
          this.activateReciprocalSurge();
        }
        break;
      }
    }
    stepSimulation(dt) {
      if (this.paused) return;
      const clampedDt = Math.min(0.05, Math.max(0, dt));
      this.time += clampedDt;
      const lvl = this.currentLevel;
      if (this.screen === "title") {
        this.logDelta = -0.35 + 0.55 * Math.sin(this.time * 0.65);
        this.targetLogDelta = this.logDelta;
        this.zoomFactor = Math.max(1, 0.7 / this.delta);
        this.targetZoomFactor = this.zoomFactor;
        this.pushTrailSamples();
        return;
      }
      if (this.screen !== "playing") return;
      this.pollGamepad(clampedDt);
      const movingIn = this.holdIn || this.keys.has("KeyD") || this.keys.has("ArrowRight");
      const movingOut = this.holdOut || this.keys.has("KeyA") || this.keys.has("ArrowLeft");
      const approachRate = 1.15;
      if (movingIn) {
        this.targetLogDelta = Math.max(-5, this.targetLogDelta - approachRate * clampedDt);
      }
      if (movingOut) {
        this.targetLogDelta = Math.min(0.42, this.targetLogDelta + approachRate * clampedDt);
      }
      const zIn = this.holdZoomIn || this.keys.has("KeyW") || this.keys.has("ArrowUp") || this.keys.has("Equal");
      const zOut = this.holdZoomOut || this.keys.has("KeyS") || this.keys.has("ArrowDown") || this.keys.has("Minus");
      if (zIn) {
        this.targetZoomFactor = Math.min(25e4, this.targetZoomFactor * Math.exp(1.8 * clampedDt));
      }
      if (zOut) {
        this.targetZoomFactor = Math.max(0.45, this.targetZoomFactor * Math.exp(-1.8 * clampedDt));
      }
      const prevLogDelta = this.logDelta;
      this.logDelta += (this.targetLogDelta - this.logDelta) * Math.min(1, clampedDt * 9);
      const tier = Math.max(0, Math.floor(-this.logDelta + 0.05));
      if (tier > this.lastPrecisionTier) {
        this.lastPrecisionTier = tier;
        this.audio.playDronePulse(tier);
      } else if (tier < this.lastPrecisionTier) {
        this.lastPrecisionTier = tier;
      }
      if (this.autoZoom) {
        const desiredXSpan = Math.max(lvl.defaultView.xSpan / 18e4, this.delta * 6.4);
        const desiredZoom = Math.max(1, Math.min(18e4, lvl.defaultView.xSpan / desiredXSpan));
        this.targetZoomFactor = desiredZoom;
      }
      const logZ = Math.log(this.zoomFactor);
      const targetLogZ = Math.log(Math.max(0.45, this.targetZoomFactor));
      this.zoomFactor = Math.exp(logZ + (targetLogZ - logZ) * Math.min(1, clampedDt * 7.5));
      const xL = lvl.c - this.delta;
      const xR = lvl.c + this.delta;
      const yL = lvl.evaluate(xL);
      const yR = lvl.evaluate(xR);
      if (!lvl.hasAsymptote && !lvl.hasOscillation && Number.isFinite(yL) && Number.isFinite(yR)) {
        const targetY = (yL + yR) * 0.5;
        this.yCenter += (targetY - this.yCenter) * Math.min(1, clampedDt * 4.5);
      }
      if (lvl.hasAsymptote) {
        const mag = Math.max(Math.abs(yL), Math.abs(yR));
        if (mag > 4.5 && !this.surgeActive) {
          if (!this.alarmActive) {
            this.alarmActive = true;
            this.elAlarmBanner.classList.remove("hidden", "stabilized");
            this.elAlarmText.textContent = "ASYMPTOTE ENERGY SURGE! |f(x)| \u2192 \u221E";
            this.btnSurge.classList.remove("hidden");
          }
          this.audio.playAlarm();
        } else if (this.surgeActive) {
          this.alarmActive = false;
        }
      }
      if (Math.abs(this.logDelta - prevLogDelta) > 5e-4 || this.leftTrail.length === 0) {
        this.pushTrailSamples();
      }
      this.updateTelemetryDOM();
    }
    pushTrailSamples() {
      const lvl = this.currentLevel;
      const xL = lvl.c - this.delta;
      const xR = lvl.c + this.delta;
      const yL = lvl.evaluate(xL);
      const yR = lvl.evaluate(xR);
      if (Number.isFinite(yL)) {
        this.leftTrail.push({ x: xL, y: yL });
        if (this.leftTrail.length > 48) this.leftTrail.shift();
      }
      if (Number.isFinite(yR)) {
        this.rightTrail.push({ x: xR, y: yR });
        if (this.rightTrail.length > 48) this.rightTrail.shift();
      }
    }
    updateTelemetryDOM() {
      const lvl = this.currentLevel;
      const d = this.delta;
      const xL = lvl.c - d;
      const xR = lvl.c + d;
      const yL = lvl.evaluate(xL);
      const yR = lvl.evaluate(xR);
      const xDecimals = Math.min(6, Math.max(3, Math.ceil(-this.logDelta) + 2));
      const fmtX = (v) => v.toFixed(xDecimals);
      const fmtY = (v) => {
        if (!Number.isFinite(v)) return "UNDEF";
        if (Math.abs(v) > 9999) return `${v > 0 ? "+" : "\u2212"}${Math.abs(v).toExponential(1)}`;
        return v.toFixed(4);
      };
      const extraL = lvl.hasAsymptote && this.surgeActive ? `<br>1/f(x) = ${(1 / yL).toFixed(4)}` : "";
      const extraR = lvl.hasAsymptote && this.surgeActive ? `<br>1/f(x) = ${(1 / yR).toFixed(4)}` : "";
      this.elReadoutLeft.innerHTML = `x = ${fmtX(xL)}<br>f(x) = ${fmtY(yL)}${extraL}`;
      this.elReadoutRight.innerHTML = `x = ${fmtX(xR)}<br>f(x) = ${fmtY(yR)}${extraR}`;
      this.elDelta.textContent = d < 1e-3 ? d.toExponential(1) : formatCoord(d, d * 0.1);
      this.elZoom.textContent = this.zoomFactor >= 1e3 ? `${(this.zoomFactor / 1e3).toFixed(1)}k\xD7` : `${this.zoomFactor.toFixed(1)}\xD7`;
    }
    renderFrame() {
      const rightInsetPx = this.screen === "playing" && window.innerWidth > 860 ? 336 : 0;
      this.renderer.render({
        level: this.currentLevel,
        time: this.time,
        delta: this.delta,
        zoomFactor: this.zoomFactor,
        yCenter: this.yCenter,
        surgeActive: this.surgeActive,
        alarmActive: this.alarmActive,
        algebraSolved: this.algebraSolved,
        leftTrail: this.leftTrail,
        rightTrail: this.rightTrail,
        rightInsetPx
      });
    }
    loop(ts) {
      const dt = (ts - this.lastTs) / 1e3;
      this.lastTs = ts;
      this.stepSimulation(dt);
      this.renderFrame();
      this.rafId = requestAnimationFrame((next) => this.loop(next));
    }
    getSnapshot() {
      const lvl = this.currentLevel;
      const d = this.delta;
      const xL = lvl.c - d;
      const xR = lvl.c + d;
      const yL = lvl.evaluate(xL);
      const yR = lvl.evaluate(xR);
      return {
        screen: this.screen,
        levelIndex: this.levelIndex,
        totalLevels: BRIDGE_LEVELS.length,
        score: this.score,
        lives: this.lives,
        streak: this.streak,
        logDelta: this.logDelta,
        delta: d,
        zoomLevel: this.zoomFactor,
        surgeActive: this.surgeActive,
        alarmActive: this.alarmActive,
        algebraSolved: this.algebraSolved,
        leftDrone: { x: xL, y: yL, valid: Number.isFinite(yL) },
        rightDrone: { x: xR, y: yR, valid: Number.isFinite(yR) },
        player: {
          x: xL,
          y: Number.isFinite(yL) ? yL : 0,
          delta: d,
          zoom: this.zoomFactor
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
          self.renderFrame();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        selectLevel(index) {
          self.titleOverlay.classList.add("hidden");
          self.completeOverlay.classList.add("hidden");
          self.gameoverOverlay.classList.add("hidden");
          self.hudLayer.classList.remove("hidden");
          self.screen = "playing";
          self.loadLevel(index, true);
          self.renderFrame();
        },
        setApproach(logDelta) {
          self.targetLogDelta = Math.max(-5, Math.min(0.42, logDelta));
          self.logDelta = self.targetLogDelta;
          self.stepSimulation(0.016);
          self.renderFrame();
        }
      };
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new LimitBridgeGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvZ3JhcGhSZW5kZXJlci50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJpbXBvcnQgdHlwZSB7IEJyaWRnZUxldmVsIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBCUklER0VfTEVWRUxTOiBCcmlkZ2VMZXZlbFtdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgc2VjdG9yQ29kZTogJ1NFQ1RPUiAwMScsXG4gICAgdGl0bGU6ICdQaWVyIEdhcCBTcGFuJyxcbiAgICBzdWJ0aXRsZTogJ0ZhY3RvcmluZyBhIDAvMCBSZW1vdmFibGUgSG9sZScsXG4gICAgZm9ybXVsYURpc3BsYXk6ICdmKHgpID0gKHhcdTAwQjIgXHUyMjEyIDkpIC8gKHggXHUyMjEyIDMpJyxcbiAgICBhdENOb3RlOiAnQXQgeCA9IDM6IDAvMCAocG9pbnQgbWlzc2luZyknLFxuICAgIGM6IDMsXG4gICAgZXZhbHVhdGU6ICh4OiBudW1iZXIpID0+IHtcbiAgICAgIGlmIChNYXRoLmFicyh4IC0gMykgPCAxZS0xMikgcmV0dXJuIE5hTjtcbiAgICAgIHJldHVybiAoeCAqIHggLSA5KSAvICh4IC0gMyk7XG4gICAgfSxcbiAgICBkZWZpbmVkQXRDOiBudWxsLFxuICAgIGxlZnRMaW1pdDogNixcbiAgICByaWdodExpbWl0OiA2LFxuICAgIGNvcnJlY3RMaW1pdDogJzYnLFxuICAgIGxpbWl0T3B0aW9uczogWyczJywgJzYnLCAnOScsICdETkUnXSxcbiAgICBjb3JyZWN0VHlwZTogJ3JlbW92YWJsZScsXG4gICAgY29ycmVjdENvbnRpbnVvdXM6IGZhbHNlLFxuICAgIGFsZ2VicmFUb29sOiB7XG4gICAgICBwcm9tcHQ6ICdEaXJlY3Qgc3Vic3RpdHV0aW9uIGdpdmVzIDAvMC4gRmFjdG9yIHRvIGNhbmNlbCB0aGUgKHggXHUyMjEyIDMpIGhvbGU6JyxcbiAgICAgIGluZGV0ZXJtaW5hdGVMYWJlbDogJzAvMCBGT1JNJyxcbiAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnZGlmZi1zcXVhcmVzJyxcbiAgICAgICAgICBsYWJlbDogJyh4IFx1MjIxMiAzKSh4ICsgMykgLyAoeCBcdTIyMTIgMykgIFx1MjE5MiAgeCArIDMnLFxuICAgICAgICAgIHNpbXBsaWZpZWQ6ICd4ICsgMyAgXHUyMUQyICAzICsgMyA9IDYnLFxuICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICBmZWVkYmFjazogJ0V4YWN0ISBDYW5jZWxpbmcgKHggXHUyMjEyIDMpIHJldmVhbHMgdGhlIGRlY2sgY29udmVyZ2VzIHRvIGhlaWdodCBMID0gNi4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICd3cm9uZy1taW51cycsXG4gICAgICAgICAgbGFiZWw6ICcoeCBcdTIyMTIgMylcdTAwQjIgLyAoeCBcdTIyMTIgMykgIFx1MjE5MiAgeCBcdTIyMTIgMycsXG4gICAgICAgICAgc2ltcGxpZmllZDogJ3ggXHUyMjEyIDMgIFx1MjFEMiAgMCcsXG4gICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICBmZWVkYmFjazogJ0NoZWNrIHRoZSBmYWN0b3JpemF0aW9uOiB4XHUwMEIyIFx1MjIxMiA5IGlzIGEgZGlmZmVyZW5jZSBvZiBzcXVhcmVzLCBub3QgKHggXHUyMjEyIDMpXHUwMEIyLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3dyb25nLWNvbnN0JyxcbiAgICAgICAgICBsYWJlbDogJ3hcdTAwQjIgLyB4IFx1MjIxMiA5IC8gMyAgXHUyMTkyICB4IFx1MjIxMiAzJyxcbiAgICAgICAgICBzaW1wbGlmaWVkOiAneCBcdTIyMTIgMycsXG4gICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICBmZWVkYmFjazogJ0Nhbm5vdCBzcGxpdCBhIGRlbm9taW5hdG9yIGFjcm9zcyBzdWJ0cmFjdGlvbi4gRmFjdG9yIHRoZSBudW1lcmF0b3IgZmlyc3QuJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgICBzb2x2ZWROb3RlOiAnU2ltcGxpZmllZDogZih4KSA9IHggKyAzICh4IFx1MjI2MCAzKSBcdTIxOTIgTCA9IDYnLFxuICAgIH0sXG4gICAgZGVmYXVsdFZpZXc6IHtcbiAgICAgIHlDZW50ZXI6IDYsXG4gICAgICB4U3BhbjogNixcbiAgICAgIHlTcGFuOiA2LFxuICAgIH0sXG4gICAgaGludDogJ0RyaXZlIGJvdGggZHJvbmVzIHRvd2FyZCB4ID0gMyBhbmQgdXNlIHRoZSAwLzAgQWxnZWJyYSBMYWIuIEJvdGggYXBwcm9hY2ggeSA9IDYsIGV2ZW4gdGhvdWdoIGYoMykgaXMgbWlzc2luZy4nLFxuICAgIHN1Y2Nlc3NTdW1tYXJ5OiAnQm90aCBkcm9uZXMgY29udmVyZ2VkIHRvIHkgPSA2ISBCZWNhdXNlIGYoMykgaXMgdW5kZWZpbmVkLCB0aGUgbGltaXQgZXhpc3RzIChMID0gNikgYnV0IHRoZXJlIGlzIGEgcmVtb3ZhYmxlIGhvbGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHNlY3RvckNvZGU6ICdTRUNUT1IgMDInLFxuICAgIHRpdGxlOiAnRGlzcGxhY2VkIERlY2sgQm9sdCcsXG4gICAgc3VidGl0bGU6ICdSZW1vdmFibGUgSG9sZSB3aXRoIE1pc21hdGNoZWQgZihjKSBcdTIyNjAgTCcsXG4gICAgZm9ybXVsYURpc3BsYXk6ICdmKHgpID0gKHhcdTAwQjIgXHUyMjEyIDEpLyh4IFx1MjIxMiAxKSBmb3IgeCBcdTIyNjAgMSwgIGYoMSkgPSA1JyxcbiAgICBhdENOb3RlOiAnQXQgeCA9IDE6IGFuY2hvciBib2x0IHNpdHMgYXQgZigxKSA9IDUnLFxuICAgIGM6IDEsXG4gICAgZXZhbHVhdGU6ICh4OiBudW1iZXIpID0+IHtcbiAgICAgIGlmIChNYXRoLmFicyh4IC0gMSkgPCAxZS0xMikgcmV0dXJuIDU7XG4gICAgICByZXR1cm4gKHggKiB4IC0gMSkgLyAoeCAtIDEpO1xuICAgIH0sXG4gICAgZGVmaW5lZEF0QzogNSxcbiAgICBsZWZ0TGltaXQ6IDIsXG4gICAgcmlnaHRMaW1pdDogMixcbiAgICBjb3JyZWN0TGltaXQ6ICcyJyxcbiAgICBsaW1pdE9wdGlvbnM6IFsnMScsICcyJywgJzUnLCAnRE5FJ10sXG4gICAgY29ycmVjdFR5cGU6ICdyZW1vdmFibGUnLFxuICAgIGNvcnJlY3RDb250aW51b3VzOiBmYWxzZSxcbiAgICBhbGdlYnJhVG9vbDoge1xuICAgICAgcHJvbXB0OiAnSWdub3JlIHRoZSBpc29sYXRlZCBib2x0IGF0IGYoMSkgPSA1LiBTaW1wbGlmeSB0aGUgY3VydmUgbmVhciB4ID0gMTonLFxuICAgICAgaW5kZXRlcm1pbmF0ZUxhYmVsOiAnMC8wIEZPUk0nLFxuICAgICAgb3B0aW9uczogW1xuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdmYWN0b3IteDEnLFxuICAgICAgICAgIGxhYmVsOiAnKHggXHUyMjEyIDEpKHggKyAxKSAvICh4IFx1MjIxMiAxKSAgXHUyMTkyICB4ICsgMScsXG4gICAgICAgICAgc2ltcGxpZmllZDogJ3ggKyAxICBcdTIxRDIgIDEgKyAxID0gMicsXG4gICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnQ29ycmVjdCEgVGhlIGFwcHJvYWNoIGxpbWl0IGlzIEwgPSAyLCBldmVuIHRob3VnaCB0aGUgc2luZ2xlIHBvaW50IGYoMSkgPSA1IGlzIGRpc3BsYWNlZC4nLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICd1c2UtZmMnLFxuICAgICAgICAgIGxhYmVsOiAnVXNlIGRlZmluZWQgdmFsdWUgIFx1MjE5MiAgZigxKSA9IDUnLFxuICAgICAgICAgIHNpbXBsaWZpZWQ6ICc1JyxcbiAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnQSBsaW1pdCBkZXBlbmRzIG9ubHkgb24gdmFsdWVzIGFyYml0cmFyaWx5IGNsb3NlIHRvIGMsIG5vdCB0aGUgaXNvbGF0ZWQgcG9pbnQgYXQgeCA9IGMuJyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnd3Jvbmctc3EnLFxuICAgICAgICAgIGxhYmVsOiAnKHhcdTAwQjIgXHUyMjEyIDEpIC8geCAgXHUyMTkyICB4IFx1MjIxMiAxL3gnLFxuICAgICAgICAgIHNpbXBsaWZpZWQ6ICcwJyxcbiAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnRmFjdG9yIHRoZSBudW1lcmF0b3IgKHhcdTAwQjIgXHUyMjEyIDEpIGFzICh4IFx1MjIxMiAxKSh4ICsgMSkgc28gKHggXHUyMjEyIDEpIGNhbmNlbHMgY2xlYW5seS4nLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICAgIHNvbHZlZE5vdGU6ICdMaW1pdCBMID0gMiwgYnV0IGYoMSkgPSA1IFx1MjI2MCBMIChub3QgY29udGludW91cyknLFxuICAgIH0sXG4gICAgZGVmYXVsdFZpZXc6IHtcbiAgICAgIHlDZW50ZXI6IDMsXG4gICAgICB4U3BhbjogNSxcbiAgICAgIHlTcGFuOiA2LFxuICAgIH0sXG4gICAgaGludDogJ1dhdGNoIHdoZXJlIHRoZSB0d2luIGRyb25lcyBtZWV0IGFzIHggXHUyMTkyIDEsIG5vdCB3aGVyZSB0aGUgZGV0YWNoZWQgc29saWQgYm9sdCBzaXRzIGF0IHkgPSA1IScsXG4gICAgc3VjY2Vzc1N1bW1hcnk6ICdHcmVhdCBleWUhIFRoZSB0d28tc2lkZWQgbGltaXQgaXMgTCA9IDIsIHlldCBmKDEpID0gNSBcdTIyNjAgMiwgc28gdGhlIGJyaWRnZSBpcyBOT1QgY29udGludW91cy4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgc2VjdG9yQ29kZTogJ1NFQ1RPUiAwMycsXG4gICAgdGl0bGU6ICdGYXVsdGxpbmUgU3BhbicsXG4gICAgc3VidGl0bGU6ICdQaWVjZXdpc2UgSnVtcCBEaXNjb250aW51aXR5JyxcbiAgICBmb3JtdWxhRGlzcGxheTogJ2YoeCkgPSAwLjV4ICsgMiAoeCA8IDIpICB8ICBcdTIyMTIwLjV4ICsgNiAoeCBcdTIyNjUgMiknLFxuICAgIGF0Q05vdGU6ICdBdCB4ID0gMjogZigyKSA9IDUgKHJpZ2h0IHNwYW4gY2xvc2VkKScsXG4gICAgYzogMixcbiAgICBldmFsdWF0ZTogKHg6IG51bWJlcikgPT4ge1xuICAgICAgcmV0dXJuIHggPCAyID8gMC41ICogeCArIDIgOiAtMC41ICogeCArIDY7XG4gICAgfSxcbiAgICBkZWZpbmVkQXRDOiA1LFxuICAgIGxlZnRMaW1pdDogMyxcbiAgICByaWdodExpbWl0OiA1LFxuICAgIGNvcnJlY3RMaW1pdDogJ0RORScsXG4gICAgbGltaXRPcHRpb25zOiBbJzMnLCAnNCcsICc1JywgJ0RORSddLFxuICAgIGNvcnJlY3RUeXBlOiAnanVtcCcsXG4gICAgY29ycmVjdENvbnRpbnVvdXM6IGZhbHNlLFxuICAgIGRlZmF1bHRWaWV3OiB7XG4gICAgICB5Q2VudGVyOiA0LFxuICAgICAgeFNwYW46IDYsXG4gICAgICB5U3BhbjogNixcbiAgICB9LFxuICAgIGhpbnQ6ICdDb21wYXJlIHRoZSBjeWFuIGxlZnQgcmVhZG91dCAoeCBcdTIxOTIgMlx1MjA3QikgYWdhaW5zdCB0aGUgYW1iZXIgcmlnaHQgcmVhZG91dCAoeCBcdTIxOTIgMlx1MjA3QSkuIERvIHRoZXkgYWdyZWU/JyxcbiAgICBzdWNjZXNzU3VtbWFyeTogJ0NvbmZpcm1lZCEgTGVmdCBsaW1pdCBpcyAzIGFuZCByaWdodCBsaW1pdCBpcyA1ICgzIFx1MjI2MCA1KSwgY3JlYXRpbmcgYSBqdW1wIGRpc2NvbnRpbnVpdHkgd2hlcmUgdGhlIHR3by1zaWRlZCBsaW1pdCBETkUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIHNlY3RvckNvZGU6ICdTRUNUT1IgMDQnLFxuICAgIHRpdGxlOiAnUmFkaWNhbCBUcnVzcycsXG4gICAgc3VidGl0bGU6ICdSYXRpb25hbGl6aW5nIGEgMC8wIFNxdWFyZS1Sb290IEZvcm0nLFxuICAgIGZvcm11bGFEaXNwbGF5OiAnZih4KSA9IChcdTIyMUEoeCArIDEpIFx1MjIxMiAxKSAvIHgnLFxuICAgIGF0Q05vdGU6ICdBdCB4ID0gMDogMC8wIChwb2ludCBtaXNzaW5nKScsXG4gICAgYzogMCxcbiAgICBldmFsdWF0ZTogKHg6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKHggPCAtMSkgcmV0dXJuIE5hTjtcbiAgICAgIGlmIChNYXRoLmFicyh4KSA8IDFlLTEyKSByZXR1cm4gTmFOO1xuICAgICAgLy8gVXNlIG51bWVyaWNhbGx5IHN0YWJsZSByYXRpb25hbGl6ZWQgZm9ybSBmb3IgdGlueSB8eHwgdG8gcHJldmVudCBjYXRhc3Ryb3BoaWMgY2FuY2VsbGF0aW9uXG4gICAgICBpZiAoTWF0aC5hYnMoeCkgPCAxZS00KSB7XG4gICAgICAgIHJldHVybiAxIC8gKE1hdGguc3FydCh4ICsgMSkgKyAxKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiAoTWF0aC5zcXJ0KHggKyAxKSAtIDEpIC8geDtcbiAgICB9LFxuICAgIGRlZmluZWRBdEM6IG51bGwsXG4gICAgbGVmdExpbWl0OiAwLjUsXG4gICAgcmlnaHRMaW1pdDogMC41LFxuICAgIGNvcnJlY3RMaW1pdDogJzAuNScsXG4gICAgbGltaXRPcHRpb25zOiBbJzAnLCAnMC41JywgJzEnLCAnRE5FJ10sXG4gICAgY29ycmVjdFR5cGU6ICdyZW1vdmFibGUnLFxuICAgIGNvcnJlY3RDb250aW51b3VzOiBmYWxzZSxcbiAgICBhbGdlYnJhVG9vbDoge1xuICAgICAgcHJvbXB0OiAnUmF0aW9uYWxpemUgdGhlIG51bWVyYXRvciBieSBtdWx0aXBseWluZyB0b3AgYW5kIGJvdHRvbSBieSBpdHMgY29uanVnYXRlOicsXG4gICAgICBpbmRldGVybWluYXRlTGFiZWw6ICcwLzAgRk9STScsXG4gICAgICBvcHRpb25zOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2Nvbmp1Z2F0ZScsXG4gICAgICAgICAgbGFiZWw6ICdNdWx0aXBseSBieSAoXHUyMjFBKHgrMSkrMSkvKFx1MjIxQSh4KzEpKzEpICBcdTIxOTIgIDEgLyAoXHUyMjFBKHgrMSkgKyAxKScsXG4gICAgICAgICAgc2ltcGxpZmllZDogJzEgLyAoXHUyMjFBMSArIDEpID0gMC41JyxcbiAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgZmVlZGJhY2s6ICdDbGVhbiByYXRpb25hbGl6YXRpb24hICgoeCsxKSBcdTIyMTIgMSkgLyAoeChcdTIyMUEoeCsxKSsxKSkgc2ltcGxpZmllcyB0byAxLyhcdTIyMUEoeCsxKSsxKSBcdTIxOTIgMC41LicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ3NxdWFyZS1ib3RoJyxcbiAgICAgICAgICBsYWJlbDogJ1NxdWFyZSBudW1lcmF0b3Igb25seSAgXHUyMTkyICAoeCArIDEgXHUyMjEyIDEpIC8geCA9IDEnLFxuICAgICAgICAgIHNpbXBsaWZpZWQ6ICcxJyxcbiAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgIGZlZWRiYWNrOiAnU3F1YXJpbmcgb25seSB0aGUgbnVtZXJhdG9yIGNoYW5nZXMgdGhlIGZ1bmN0aW9uIHZhbHVlLiBNdWx0aXBseSBieSB0aGUgY29uanVnYXRlIG92ZXIgaXRzZWxmLicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2Ryb3Atcm9vdCcsXG4gICAgICAgICAgbGFiZWw6ICdEcm9wIFx1MjIxQSBzaWduICBcdTIxOTIgICh4ICsgMSBcdTIyMTIgMSkgLyB4ID0gMScsXG4gICAgICAgICAgc2ltcGxpZmllZDogJzEnLFxuICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgZmVlZGJhY2s6ICdUaGUgc3F1YXJlIHJvb3QgY2Fubm90IGJlIGRyb3BwZWQuIFVzZSB0aGUgY29uanVnYXRlIChcdTIyMUEoeCArIDEpICsgMSkuJyxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgICBzb2x2ZWROb3RlOiAnUmF0aW9uYWxpemVkOiAxIC8gKFx1MjIxQSh4KzEpICsgMSkgXHUyMTkyIEwgPSAwLjUnLFxuICAgIH0sXG4gICAgZGVmYXVsdFZpZXc6IHtcbiAgICAgIHlDZW50ZXI6IDAuNSxcbiAgICAgIHhTcGFuOiAxLjgsXG4gICAgICB5U3BhbjogMS44LFxuICAgIH0sXG4gICAgaGludDogJ1pvb20gaW4gdGlnaHQgYXJvdW5kIHggPSAwIGFuZCByYXRpb25hbGl6ZSB0aGUgMC8wIHJhZGljYWwgZm9ybSB0byBwaW5wb2ludCB0aGUgZXhhY3QgbGltaXQgaGVpZ2h0LicsXG4gICAgc3VjY2Vzc1N1bW1hcnk6ICdQcmVjaXNpb24gbG9jayEgQm90aCBkcm9uZXMgY29udmVyZ2Ugc21vb3RobHkgdG8gTCA9IDAuNSwgY29uZmlybWluZyBhIHJlbW92YWJsZSBob2xlIGF0ICgwLCAwLjUpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBzZWN0b3JDb2RlOiAnU0VDVE9SIDA1JyxcbiAgICB0aXRsZTogJ0FieXNzYWwgQ2hhc20nLFxuICAgIHN1YnRpdGxlOiAnVmVydGljYWwgQXN5bXB0b3RlICYgUmVjaXByb2NhbCBTdXJnZScsXG4gICAgZm9ybXVsYURpc3BsYXk6ICdmKHgpID0gMSAvICh4IFx1MjIxMiAyKScsXG4gICAgYXRDTm90ZTogJ0F0IHggPSAyOiAxLzAgKHVuYm91bmRlZCBjbGlmZiknLFxuICAgIGM6IDIsXG4gICAgZXZhbHVhdGU6ICh4OiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGQgPSB4IC0gMjtcbiAgICAgIGlmIChNYXRoLmFicyhkKSA8IDFlLTEwKSByZXR1cm4gTmFOO1xuICAgICAgcmV0dXJuIDEgLyBkO1xuICAgIH0sXG4gICAgZGVmaW5lZEF0QzogbnVsbCxcbiAgICBsZWZ0TGltaXQ6ICctaW5mJyxcbiAgICByaWdodExpbWl0OiAnaW5mJyxcbiAgICBjb3JyZWN0TGltaXQ6ICdETkUnLFxuICAgIGxpbWl0T3B0aW9uczogWycwJywgJzInLCAnXHUyMjFFJywgJ0RORSddLFxuICAgIGNvcnJlY3RUeXBlOiAnaW5maW5pdGUnLFxuICAgIGNvcnJlY3RDb250aW51b3VzOiBmYWxzZSxcbiAgICBoYXNBc3ltcHRvdGU6IHRydWUsXG4gICAgZGVmYXVsdFZpZXc6IHtcbiAgICAgIHlDZW50ZXI6IDAsXG4gICAgICB4U3BhbjogNixcbiAgICAgIHlTcGFuOiAxNCxcbiAgICB9LFxuICAgIGhpbnQ6ICdXYXRjaCBmKHgpIHNob290IHRvd2FyZCBcdTIyMTJcdTIyMUUgYW5kICtcdTIyMUUhIEVuZ2FnZSB0aGUgUkVDSVBST0NBTCBTVVJHRSAoU3BhY2UpIHRvIGNhbG0gdGhlIGVuZXJneSBhbGFybSBhbmQgdmVyaWZ5IDEvZih4KSBcdTIxOTIgMC4nLFxuICAgIHN1Y2Nlc3NTdW1tYXJ5OiAnQXN5bXB0b3RlIGNvbnRhaW5lZCEgTGVmdCBzaWRlIHBsdW5nZXMgdG8gXHUyMjEyXHUyMjFFIHdoaWxlIHJpZ2h0IHNpZGUgcm9ja2V0cyB0byArXHUyMjFFIFx1MjAxNCBhbiBpbmZpbml0ZSBkaXNjb250aW51aXR5IChsaW1pdCBETkUpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBzZWN0b3JDb2RlOiAnU0VDVE9SIDA2JyxcbiAgICB0aXRsZTogJ0hhcm1vbmljIEdhbGUnLFxuICAgIHN1YnRpdGxlOiAnSGlnaC1GcmVxdWVuY3kgT3NjaWxsYXRpbmcgRGlzY29udGludWl0eScsXG4gICAgZm9ybXVsYURpc3BsYXk6ICdmKHgpID0gc2luKDEgLyB4KScsXG4gICAgYXRDTm90ZTogJ0F0IHggPSAwOiB1bmRlZmluZWQgKGluZmluaXRlIG9zY2lsbGF0aW9uKScsXG4gICAgYzogMCxcbiAgICBldmFsdWF0ZTogKHg6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKE1hdGguYWJzKHgpIDwgMWUtMTIpIHJldHVybiBOYU47XG4gICAgICByZXR1cm4gTWF0aC5zaW4oMSAvIHgpO1xuICAgIH0sXG4gICAgZGVmaW5lZEF0QzogbnVsbCxcbiAgICBsZWZ0TGltaXQ6ICdvc2MnLFxuICAgIHJpZ2h0TGltaXQ6ICdvc2MnLFxuICAgIGNvcnJlY3RMaW1pdDogJ0RORScsXG4gICAgbGltaXRPcHRpb25zOiBbJy0xJywgJzAnLCAnMScsICdETkUnXSxcbiAgICBjb3JyZWN0VHlwZTogJ29zY2lsbGF0aW5nJyxcbiAgICBjb3JyZWN0Q29udGludW91czogZmFsc2UsXG4gICAgaGFzT3NjaWxsYXRpb246IHRydWUsXG4gICAgZGVmYXVsdFZpZXc6IHtcbiAgICAgIHlDZW50ZXI6IDAsXG4gICAgICB4U3BhbjogMi4yLFxuICAgICAgeVNwYW46IDMuMixcbiAgICB9LFxuICAgIGhpbnQ6ICdab29tIGRlZXBlciBhbmQgZGVlcGVyIGludG8geCA9IDAuIE5vdGljZSB0aGUgd2F2ZSBuZXZlciBmbGF0dGVucyBcdTIwMTQgaXQga2VlcHMgZmxpcHBpbmcgcmFwaWRseSBiZXR3ZWVuIFx1MjIxMjEgYW5kICsxIScsXG4gICAgc3VjY2Vzc1N1bW1hcnk6ICdNYXN0ZXIgSW5zcGVjdG9yISBObyBtYXR0ZXIgaG93IHNtYWxsIFx1MDNCNCBnZXRzLCBzaW4oMS94KSBrZWVwcyBvc2NpbGxhdGluZyBiZXR3ZWVuIFx1MjIxMjEgYW5kICsxLCBzbyB0aGUgbGltaXQgRE5FLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB0eXBlIHsgQnJpZGdlTGV2ZWwgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBSZW5kZXJQYXJhbXMge1xuICBsZXZlbDogQnJpZGdlTGV2ZWw7XG4gIHRpbWU6IG51bWJlcjtcbiAgZGVsdGE6IG51bWJlcjsgLy8gfHggLSBjfCBmb3IgYm90aCBkcm9uZXNcbiAgem9vbUZhY3RvcjogbnVtYmVyOyAvLyAxID0gZGVmYXVsdCB2aWV3LCBoaWdoZXIgPSB6b29tZWQgaW5cbiAgeUNlbnRlcjogbnVtYmVyO1xuICBzdXJnZUFjdGl2ZTogYm9vbGVhbjtcbiAgYWxhcm1BY3RpdmU6IGJvb2xlYW47XG4gIGFsZ2VicmFTb2x2ZWQ6IGJvb2xlYW47XG4gIGxlZnRUcmFpbDogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9PjtcbiAgcmlnaHRUcmFpbDogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9PjtcbiAgcmlnaHRJbnNldFB4OiBudW1iZXI7IC8vIHNwYWNlIG9jY3VwaWVkIGJ5IHJpZ2h0IGluc3BlY3Rpb24gY29uc29sZSBvbiBkZXNrdG9wXG59XG5cbmZ1bmN0aW9uIG5pY2VTdGVwKHJhd1N0ZXA6IG51bWJlcik6IG51bWJlciB7XG4gIGlmICghTnVtYmVyLmlzRmluaXRlKHJhd1N0ZXApIHx8IHJhd1N0ZXAgPD0gMCkgcmV0dXJuIDE7XG4gIGNvbnN0IGV4cCA9IE1hdGguZmxvb3IoTWF0aC5sb2cxMChyYXdTdGVwKSk7XG4gIGNvbnN0IHBvdyA9IE1hdGgucG93KDEwLCBleHApO1xuICBjb25zdCBmcmFjID0gcmF3U3RlcCAvIHBvdztcbiAgaWYgKGZyYWMgPD0gMS41KSByZXR1cm4gMSAqIHBvdztcbiAgaWYgKGZyYWMgPD0gMy41KSByZXR1cm4gMiAqIHBvdztcbiAgaWYgKGZyYWMgPD0gNy41KSByZXR1cm4gNSAqIHBvdztcbiAgcmV0dXJuIDEwICogcG93O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0Q29vcmQodmFsOiBudW1iZXIsIHN0ZXA/OiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAoIU51bWJlci5pc0Zpbml0ZSh2YWwpKSByZXR1cm4gJ1x1MjAxNCc7XG4gIGlmIChNYXRoLmFicyh2YWwpIDwgMWUtMTEpIHJldHVybiAnMCc7XG4gIGNvbnN0IHJlZiA9IHN0ZXAgPz8gTWF0aC5hYnModmFsKTtcbiAgaWYgKE1hdGguYWJzKHZhbCkgPj0gMWU1IHx8IChNYXRoLmFicyh2YWwpID4gMCAmJiBNYXRoLmFicyh2YWwpIDwgMWUtNCAmJiByZWYgPCAxZS00KSkge1xuICAgIHJldHVybiB2YWwudG9FeHBvbmVudGlhbCgyKTtcbiAgfVxuICBjb25zdCBkZWNpbWFscyA9IHJlZiA8IDEgPyBNYXRoLm1pbig2LCBNYXRoLm1heCgxLCBNYXRoLmNlaWwoLU1hdGgubG9nMTAocmVmKSkgKyAxKSkgOiAxO1xuICBjb25zdCBmaXhlZCA9IHZhbC50b0ZpeGVkKGRlY2ltYWxzKTtcbiAgcmV0dXJuIGZpeGVkLnJlcGxhY2UoL1xcLjArJC8sICcnKS5yZXBsYWNlKC8oXFwuXFxkKj9bMS05XSkwKyQvLCAnJDEnKTtcbn1cblxuZXhwb3J0IGNsYXNzIEdyYXBoUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgbGVmdERyb25lSW1nOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIHJpZ2h0RHJvbmVJbWc6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgZHJvbmVzUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGRwciA9IDE7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcblxuICAgIHRoaXMubGVmdERyb25lSW1nID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5yaWdodERyb25lSW1nID0gbmV3IEltYWdlKCk7XG4gICAgbGV0IGxvYWRlZENvdW50ID0gMDtcbiAgICBjb25zdCBvbkxvYWQgPSAoKSA9PiB7XG4gICAgICBsb2FkZWRDb3VudCsrO1xuICAgICAgaWYgKGxvYWRlZENvdW50ID49IDIpIHRoaXMuZHJvbmVzUmVhZHkgPSB0cnVlO1xuICAgIH07XG4gICAgdGhpcy5sZWZ0RHJvbmVJbWcub25sb2FkID0gb25Mb2FkO1xuICAgIHRoaXMucmlnaHREcm9uZUltZy5vbmxvYWQgPSBvbkxvYWQ7XG4gICAgdGhpcy5sZWZ0RHJvbmVJbWcuc3JjID0gJ2Fzc2V0cy9zcHJpdGVzL2Ryb25lX2xlZnQucG5nJztcbiAgICB0aGlzLnJpZ2h0RHJvbmVJbWcuc3JjID0gJ2Fzc2V0cy9zcHJpdGVzL2Ryb25lX3JpZ2h0LnBuZyc7XG4gIH1cblxuICByZXNpemUod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMSwgd2lkdGgpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMSwgaGVpZ2h0KTtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gIH1cblxuICByZW5kZXIocDogUmVuZGVyUGFyYW1zKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgVyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgSCA9IHRoaXMuaGVpZ2h0O1xuICAgIGNvbnN0IHBsb3RXID0gTWF0aC5tYXgoMjYwLCBXIC0gcC5yaWdodEluc2V0UHgpO1xuICAgIGNvbnN0IGNlbnRlclggPSBwbG90VyAqIDAuNTtcbiAgICBjb25zdCBjZW50ZXJZID0gSCAqIDAuNTI7XG5cbiAgICAvLyBTdWJ0bGUgY2FtZXJhIHNoYWtlIHdoZW4gYXN5bXB0b3RlIGFsYXJtIGlzIGFjdGl2ZSBhbmQgdW5jbGFtcGVkXG4gICAgbGV0IHNoYWtlWCA9IDA7XG4gICAgbGV0IHNoYWtlWSA9IDA7XG4gICAgaWYgKHAuYWxhcm1BY3RpdmUgJiYgIXAuc3VyZ2VBY3RpdmUpIHtcbiAgICAgIHNoYWtlWCA9IE1hdGguc2luKHAudGltZSAqIDQ3KSAqIDIuNTtcbiAgICAgIHNoYWtlWSA9IE1hdGguY29zKHAudGltZSAqIDUzKSAqIDIuMDtcbiAgICB9XG5cbiAgICAvLyAxLiBEZWVwIEJsdWVwcmludCBTbGF0ZS1OYXZ5IEJhY2tncm91bmRcbiAgICBjb25zdCBiZ0dyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICBjZW50ZXJYLFxuICAgICAgY2VudGVyWSxcbiAgICAgIE1hdGgubWluKHBsb3RXLCBIKSAqIDAuMDgsXG4gICAgICBjZW50ZXJYLFxuICAgICAgY2VudGVyWSxcbiAgICAgIE1hdGgubWF4KFcsIEgpICogMC44NVxuICAgICk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzBmMjAzOCcpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJyMwOTE0MjYnKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDUwYjE2Jyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgVywgSCk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoc2hha2VYLCBzaGFrZVkpO1xuXG4gICAgLy8gQ29vcmRpbmF0ZSBtYXBwaW5nOiBrZWVwIHg9YyBhbmNob3JlZCBhdCBjZW50ZXJYXG4gICAgY29uc3QgeFNwYW4gPSBwLmxldmVsLmRlZmF1bHRWaWV3LnhTcGFuIC8gcC56b29tRmFjdG9yO1xuICAgIC8vIEZvciBhc3ltcHRvdGUgbGV2ZWxzLCB5U3BhbiBleHBhbmRzIGdlbnRseSBsZXNzIHRoYW4geFNwYW4gc28gdGhlIGJsb3ctdXAgaXMgZHJhbWF0aWMgYW5kIHZpc2libGVcbiAgICBjb25zdCB5Wm9vbSA9IHAubGV2ZWwuaGFzQXN5bXB0b3RlXG4gICAgICA/IE1hdGgucG93KHAuem9vbUZhY3RvciwgMC4zNSlcbiAgICAgIDogcC5sZXZlbC5oYXNPc2NpbGxhdGlvblxuICAgICAgICA/IE1hdGgubWluKHAuem9vbUZhY3RvciwgMS40NSlcbiAgICAgICAgOiBwLnpvb21GYWN0b3I7XG4gICAgY29uc3QgeVNwYW4gPSBwLmxldmVsLmRlZmF1bHRWaWV3LnlTcGFuIC8geVpvb207XG5cbiAgICBjb25zdCBweFBlclggPSAocGxvdFcgKiAwLjg2KSAvIHhTcGFuO1xuICAgIGNvbnN0IHB4UGVyWSA9IChIICogMC43MikgLyB5U3BhbjtcblxuICAgIGNvbnN0IHRvU1ggPSAoeDogbnVtYmVyKSA9PiBjZW50ZXJYICsgKHggLSBwLmxldmVsLmMpICogcHhQZXJYO1xuICAgIGNvbnN0IHRvU1kgPSAoeTogbnVtYmVyKSA9PiBjZW50ZXJZIC0gKHkgLSBwLnlDZW50ZXIpICogcHhQZXJZO1xuICAgIGNvbnN0IGZyb21TWCA9IChzeDogbnVtYmVyKSA9PiBwLmxldmVsLmMgKyAoc3ggLSBjZW50ZXJYKSAvIHB4UGVyWDtcblxuICAgIGNvbnN0IHhNaW4gPSBmcm9tU1goLTIwKTtcbiAgICBjb25zdCB4TWF4ID0gZnJvbVNYKFcgKyAyMCk7XG4gICAgY29uc3QgeU1pbiA9IHAueUNlbnRlciAtIChIIC0gY2VudGVyWSArIDQwKSAvIHB4UGVyWTtcbiAgICBjb25zdCB5TWF4ID0gcC55Q2VudGVyICsgKGNlbnRlclkgKyA0MCkgLyBweFBlclk7XG5cbiAgICAvLyAyLiBIaWVyYXJjaGljYWwgRHluYW1pYyBFbmdpbmVlcmluZyBHcmlkXG4gICAgdGhpcy5kcmF3R3JpZChjdHgsIFcsIEgsIHhNaW4sIHhNYXgsIHlNaW4sIHlNYXgsIHRvU1gsIHRvU1ksIHB4UGVyWCwgcHhQZXJZKTtcblxuICAgIC8vIDMuIERlbHRhIE5laWdoYm9yaG9vZCBCYW5kIGFyb3VuZCB4ID0gY1xuICAgIGNvbnN0IHN4TGVmdERlbHRhID0gdG9TWChwLmxldmVsLmMgLSBwLmRlbHRhKTtcbiAgICBjb25zdCBzeFJpZ2h0RGVsdGEgPSB0b1NYKHAubGV2ZWwuYyArIHAuZGVsdGEpO1xuICAgIGNvbnN0IGJhbmRXID0gTWF0aC5tYXgoMiwgc3hSaWdodERlbHRhIC0gc3hMZWZ0RGVsdGEpO1xuICAgIGNvbnN0IGJhbmRHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHN4TGVmdERlbHRhLCAwLCBzeFJpZ2h0RGVsdGEsIDApO1xuICAgIGJhbmRHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgzNCwgMjExLCAyMzgsIDAuMDgpJyk7XG4gICAgYmFuZEdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJ3JnYmEoOTksIDEwMiwgMjQxLCAwLjEzKScpO1xuICAgIGJhbmRHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNDUsIDE1OCwgMTEsIDAuMDgpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJhbmRHcmFkO1xuICAgIGN0eC5maWxsUmVjdChzeExlZnREZWx0YSwgMCwgYmFuZFcsIEgpO1xuXG4gICAgLy8gU3VidGxlIHZlcnRpY2FsIGVkZ2VzIG9mIGRlbHRhIGNvcnJpZG9yXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMzQsIDIxMSwgMjM4LCAwLjI1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oc3hMZWZ0RGVsdGEsIDApO1xuICAgIGN0eC5saW5lVG8oc3hMZWZ0RGVsdGEsIEgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NSwgMTU4LCAxMSwgMC4yNSknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHN4UmlnaHREZWx0YSwgMCk7XG4gICAgY3R4LmxpbmVUbyhzeFJpZ2h0RGVsdGEsIEgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gNC4gU3BlY2lhbCBMZXZlbCBBdG1vc3BoZXJlOiBPc2NpbGxhdGluZyBHdXN0cyBvciBBc3ltcHRvdGUgQmVhbVxuICAgIGlmIChwLmxldmVsLmhhc09zY2lsbGF0aW9uKSB7XG4gICAgICB0aGlzLmRyYXdPc2NpbGxhdGluZ0d1c3RzKGN0eCwgY2VudGVyWCwgY2VudGVyWSwgcGxvdFcsIEgsIHAudGltZSwgcC56b29tRmFjdG9yKTtcbiAgICB9XG4gICAgaWYgKHAubGV2ZWwuaGFzQXN5bXB0b3RlKSB7XG4gICAgICB0aGlzLmRyYXdBc3ltcHRvdGVGaWVsZChjdHgsIGNlbnRlclgsIEgsIHAudGltZSwgcC5hbGFybUFjdGl2ZSwgcC5zdXJnZUFjdGl2ZSk7XG4gICAgfVxuXG4gICAgLy8gNS4gVGFyZ2V0IExpbmUgeCA9IGNcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHAubGV2ZWwuaGFzQXN5bXB0b3RlXG4gICAgICA/IHAuc3VyZ2VBY3RpdmVcbiAgICAgICAgPyAncmdiYSg1NiwgMTg5LCAyNDgsIDAuODUpJ1xuICAgICAgICA6ICdyZ2JhKDI0NCwgNjMsIDk0LCAwLjg4KSdcbiAgICAgIDogJ3JnYmEoMTI5LCAxNDAsIDI0OCwgMC43MiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LnNldExpbmVEYXNoKFs3LCA1XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY2VudGVyWCwgNjQpO1xuICAgIGN0eC5saW5lVG8oY2VudGVyWCwgSCAtIDQwKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIHggPSBjIHBpbGwgbGFiZWwgbmVhciB0b3Agb2YgdGFyZ2V0IGxpbmVcbiAgICBjb25zdCBjTGFiZWwgPSBgeCA9ICR7cC5sZXZlbC5jfWA7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEycHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY29uc3QgY01ldHJpY3MgPSBjdHgubWVhc3VyZVRleHQoY0xhYmVsKTtcbiAgICBjb25zdCBwaWxsVyA9IGNNZXRyaWNzLndpZHRoICsgMTY7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1LCAyMywgNDIsIDAuOSknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHAubGV2ZWwuaGFzQXN5bXB0b3RlICYmICFwLnN1cmdlQWN0aXZlID8gJyNmNDNmNWUnIDogJyM4MThjZjgnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBjZW50ZXJYIC0gcGlsbFcgLyAyLCA3MiwgcGlsbFcsIDIyLCA2KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNlMmU4ZjAnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KGNMYWJlbCwgY2VudGVyWCwgODMpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyA2LiBQcmVkaWN0ZWQgTGltaXQgR3VpZGUgTGluZSB3aGVuIEFsZ2VicmEgMC8wIFRvb2wgaXMgU29sdmVkXG4gICAgaWYgKHAuYWxnZWJyYVNvbHZlZCAmJiBwLmxldmVsLmNvcnJlY3RMaW1pdCAhPT0gJ0RORScpIHtcbiAgICAgIGNvbnN0IEwgPSBOdW1iZXIocC5sZXZlbC5jb3JyZWN0TGltaXQpO1xuICAgICAgY29uc3Qgc3lMID0gdG9TWShMKTtcbiAgICAgIGlmIChzeUwgPiAyMCAmJiBzeUwgPCBIIC0gMjApIHtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjg1KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNF0pO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oMCwgc3lMKTtcbiAgICAgICAgY3R4LmxpbmVUbyhwbG90Vywgc3lMKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICAgIGNvbnN0IGxibCA9IGBQUkVESUNURUQgTCA9ICR7TH1gO1xuICAgICAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgICAgY29uc3QgbHcgPSBjdHgubWVhc3VyZVRleHQobGJsKS53aWR0aCArIDE0O1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNiwgNzgsIDU5LCAwLjkyKSc7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzRkMzk5JztcbiAgICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCAxOCwgc3lMIC0gMTEsIGx3LCAyMiwgNSk7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYTdmM2QwJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgICBjdHguZmlsbFRleHQobGJsLCAyNSwgc3lMKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA3LiBCcmlkZ2UgRnVuY3Rpb24gQ3VydmUgeSA9IGYoeCkgKyBTdHJ1Y3R1cmFsIFRydXNzIFVuZGVyc2lkZVxuICAgIHRoaXMuZHJhd0Z1bmN0aW9uQnJpZGdlKGN0eCwgcCwgcGxvdFcsIEgsIGZyb21TWCwgdG9TWSk7XG5cbiAgICAvLyA4LiBEaXNjb250aW51aXR5IE1hcmtlcnMgKE9wZW4gSG9sZXMgJiBTb2xpZCBQb2ludCBhdCB4ID0gYylcbiAgICB0aGlzLmRyYXdEaXNjb250aW51aXR5TWFya2VycyhjdHgsIHAubGV2ZWwsIHRvU1gsIHRvU1ksIHAudGltZSk7XG5cbiAgICAvLyA5LiBHbG93aW5nIExlZnQgKEN5YW4pIGFuZCBSaWdodCAoQW1iZXIpIEFwcHJvYWNoIFRyYWlsc1xuICAgIHRoaXMuZHJhd0FwcHJvYWNoVHJhaWwoY3R4LCBwLmxlZnRUcmFpbCwgdG9TWCwgdG9TWSwgJyMyMmQzZWUnLCAncmdiYSgzNCwgMjExLCAyMzgsIDAuMzUpJyk7XG4gICAgdGhpcy5kcmF3QXBwcm9hY2hUcmFpbChjdHgsIHAucmlnaHRUcmFpbCwgdG9TWCwgdG9TWSwgJyNmNTllMGInLCAncmdiYSgyNDUsIDE1OCwgMTEsIDAuMzUpJyk7XG5cbiAgICAvLyAxMC4gVHdpbiBJbnNwZWN0b3IgRHJvbmVzICYgTGFzZXIgU2NhbmxpbmVzXG4gICAgY29uc3QgeEwgPSBwLmxldmVsLmMgLSBwLmRlbHRhO1xuICAgIGNvbnN0IHhSID0gcC5sZXZlbC5jICsgcC5kZWx0YTtcbiAgICBjb25zdCB5TCA9IHAubGV2ZWwuZXZhbHVhdGUoeEwpO1xuICAgIGNvbnN0IHlSID0gcC5sZXZlbC5ldmFsdWF0ZSh4Uik7XG5cbiAgICB0aGlzLmRyYXdEcm9uZUFuZFNjYW5uZXIoY3R4LCB4TCwgeUwsIHRydWUsIHAsIHRvU1gsIHRvU1ksIGNlbnRlclgsIHBsb3RXLCBIKTtcbiAgICB0aGlzLmRyYXdEcm9uZUFuZFNjYW5uZXIoY3R4LCB4UiwgeVIsIGZhbHNlLCBwLCB0b1NYLCB0b1NZLCBjZW50ZXJYLCBwbG90VywgSCk7XG5cbiAgICAvLyAxMS4gU21vb3RoIEluZmluaXRlLVpvb20gRXBzaWxvbi1EZWx0YSBSZXRpY2xlIExlbnMgYXJvdW5kIChjLCBmb2N1c1kpXG4gICAgdGhpcy5kcmF3Wm9vbUxlbnNSZXRpY2xlKGN0eCwgY2VudGVyWCwgY2VudGVyWSwgcCwgeUwsIHlSLCB0b1NZKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyAxMi4gQXN5bXB0b3RlIEFsYXJtIFNjcmVlbiBFZGdlIFZpZ25ldHRlXG4gICAgaWYgKHAuYWxhcm1BY3RpdmUgJiYgIXAuc3VyZ2VBY3RpdmUpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC4yMiArIDAuMTYgKiBNYXRoLnNpbihwLnRpbWUgKiAxMCk7XG4gICAgICBjb25zdCB2R3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgICAgY2VudGVyWCxcbiAgICAgICAgY2VudGVyWSxcbiAgICAgICAgTWF0aC5taW4ocGxvdFcsIEgpICogMC4yNSxcbiAgICAgICAgY2VudGVyWCxcbiAgICAgICAgY2VudGVyWSxcbiAgICAgICAgTWF0aC5tYXgoVywgSCkgKiAwLjdcbiAgICAgICk7XG4gICAgICB2R3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjQ0LCA2MywgOTQsIDApJyk7XG4gICAgICB2R3JhZC5hZGRDb2xvclN0b3AoMSwgYHJnYmEoMjQ0LCA2MywgOTQsICR7cHVsc2UudG9GaXhlZCgzKX0pYCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gdkdyYWQ7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgVywgSCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R3JpZChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBXOiBudW1iZXIsXG4gICAgSDogbnVtYmVyLFxuICAgIHhNaW46IG51bWJlcixcbiAgICB4TWF4OiBudW1iZXIsXG4gICAgeU1pbjogbnVtYmVyLFxuICAgIHlNYXg6IG51bWJlcixcbiAgICB0b1NYOiAoeDogbnVtYmVyKSA9PiBudW1iZXIsXG4gICAgdG9TWTogKHk6IG51bWJlcikgPT4gbnVtYmVyLFxuICAgIHB4UGVyWDogbnVtYmVyLFxuICAgIHB4UGVyWTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHhTdGVwID0gbmljZVN0ZXAoOTUgLyBweFBlclgpO1xuICAgIGNvbnN0IHlTdGVwID0gbmljZVN0ZXAoODUgLyBweFBlclkpO1xuICAgIGNvbnN0IHhTdWIgPSB4U3RlcCAvIDU7XG4gICAgY29uc3QgeVN1YiA9IHlTdGVwIC8gNTtcblxuICAgIC8vIE1pbm9yIGdyaWRcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMDU1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGNvbnN0IHhTdWJTdGFydCA9IE1hdGguZmxvb3IoeE1pbiAvIHhTdWIpICogeFN1YjtcbiAgICBmb3IgKGxldCB4ID0geFN1YlN0YXJ0LCBuID0gMDsgeCA8PSB4TWF4ICYmIG4gPCAyNDA7IHggKz0geFN1YiwgbisrKSB7XG4gICAgICBjb25zdCBzeCA9IHRvU1goeCk7XG4gICAgICBjdHgubW92ZVRvKHN4LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oc3gsIEgpO1xuICAgIH1cbiAgICBjb25zdCB5U3ViU3RhcnQgPSBNYXRoLmZsb29yKHlNaW4gLyB5U3ViKSAqIHlTdWI7XG4gICAgZm9yIChsZXQgeSA9IHlTdWJTdGFydCwgbiA9IDA7IHkgPD0geU1heCAmJiBuIDwgMjQwOyB5ICs9IHlTdWIsIG4rKykge1xuICAgICAgY29uc3Qgc3kgPSB0b1NZKHkpO1xuICAgICAgY3R4Lm1vdmVUbygwLCBzeSk7XG4gICAgICBjdHgubGluZVRvKFcsIHN5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTWFqb3IgZ3JpZFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjb25zdCB4U3RhcnQgPSBNYXRoLmZsb29yKHhNaW4gLyB4U3RlcCkgKiB4U3RlcDtcbiAgICBmb3IgKGxldCB4ID0geFN0YXJ0LCBuID0gMDsgeCA8PSB4TWF4ICYmIG4gPCA4MDsgeCArPSB4U3RlcCwgbisrKSB7XG4gICAgICBjb25zdCBzeCA9IHRvU1goeCk7XG4gICAgICBjdHgubW92ZVRvKHN4LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oc3gsIEgpO1xuICAgIH1cbiAgICBjb25zdCB5U3RhcnQgPSBNYXRoLmZsb29yKHlNaW4gLyB5U3RlcCkgKiB5U3RlcDtcbiAgICBmb3IgKGxldCB5ID0geVN0YXJ0LCBuID0gMDsgeSA8PSB5TWF4ICYmIG4gPCA4MDsgeSArPSB5U3RlcCwgbisrKSB7XG4gICAgICBjb25zdCBzeSA9IHRvU1koeSk7XG4gICAgICBjdHgubW92ZVRvKDAsIHN5KTtcbiAgICAgIGN0eC5saW5lVG8oVywgc3kpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBNYWluIEF4ZXMgKHggPSAwIGFuZCB5ID0gMCkgaWYgaW4gdmlld1xuICAgIGNvbnN0IHN4MCA9IHRvU1goMCk7XG4gICAgY29uc3Qgc3kwID0gdG9TWSgwKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjM2KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBpZiAoc3gwID49IDAgJiYgc3gwIDw9IFcpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oc3gwLCAwKTtcbiAgICAgIGN0eC5saW5lVG8oc3gwLCBIKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgaWYgKHN5MCA+PSAwICYmIHN5MCA8PSBIKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIHN5MCk7XG4gICAgICBjdHgubGluZVRvKFcsIHN5MCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQ3Jpc3AgQXhpcyBUaWNrIExhYmVsc1xuICAgIGN0eC5mb250ID0gJzQwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjcyKSc7XG5cbiAgICBjb25zdCB4TGFiZWxZID0gTWF0aC5taW4oSCAtIDE0LCBNYXRoLm1heCg3Niwgc3kwICsgMTYpKTtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGZvciAobGV0IHggPSB4U3RhcnQsIG4gPSAwOyB4IDw9IHhNYXggJiYgbiA8IDYwOyB4ICs9IHhTdGVwLCBuKyspIHtcbiAgICAgIGNvbnN0IHN4ID0gdG9TWCh4KTtcbiAgICAgIGlmIChzeCA8IDM4IHx8IHN4ID4gVyAtIDM4KSBjb250aW51ZTtcbiAgICAgIGN0eC5maWxsVGV4dChmb3JtYXRDb29yZCh4LCB4U3RlcCksIHN4LCB4TGFiZWxZKTtcbiAgICB9XG5cbiAgICBjb25zdCB5TGFiZWxYID0gTWF0aC5tYXgoMTIsIE1hdGgubWluKFcgLSA2MCwgc3gwID4gNDYgJiYgc3gwIDwgVyAqIDAuNDUgPyBzeDAgLSA4IDogMTIpKTtcbiAgICBjdHgudGV4dEFsaWduID0geUxhYmVsWCA9PT0gMTIgPyAnbGVmdCcgOiAncmlnaHQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBmb3IgKGxldCB5ID0geVN0YXJ0LCBuID0gMDsgeSA8PSB5TWF4ICYmIG4gPCA2MDsgeSArPSB5U3RlcCwgbisrKSB7XG4gICAgICBjb25zdCBzeSA9IHRvU1koeSk7XG4gICAgICBpZiAoc3kgPCA3MiB8fCBzeSA+IEggLSA0OCkgY29udGludWU7XG4gICAgICBjdHguZmlsbFRleHQoZm9ybWF0Q29vcmQoeSwgeVN0ZXApLCB5TGFiZWxYLCBzeSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3T3NjaWxsYXRpbmdHdXN0cyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjZW50ZXJYOiBudW1iZXIsXG4gICAgY2VudGVyWTogbnVtYmVyLFxuICAgIHBsb3RXOiBudW1iZXIsXG4gICAgSDogbnVtYmVyLFxuICAgIHRpbWU6IG51bWJlcixcbiAgICB6b29tRmFjdG9yOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCBpbnRlbnNpdHkgPSBNYXRoLm1pbigxLCAwLjM1ICsgTWF0aC5sb2cxMChNYXRoLm1heCgxLCB6b29tRmFjdG9yKSkgKiAwLjE2KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgcGhhc2UgPSAodGltZSAqIDEuNCArIGkgKiAwLjI1KSAlIDE7XG4gICAgICBjb25zdCByYWRpdXMgPSAyNiArIHBoYXNlICogTWF0aC5taW4ocGxvdFcsIEgpICogMC4zNjtcbiAgICAgIGNvbnN0IGFscGhhID0gKDEgLSBwaGFzZSkgKiAwLjIyICogaW50ZW5zaXR5O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMTkyLCAxMzIsIDI1MiwgJHthbHBoYS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY2VudGVyWCwgY2VudGVyWSwgcmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBc3ltcHRvdGVGaWVsZChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjZW50ZXJYOiBudW1iZXIsXG4gICAgSDogbnVtYmVyLFxuICAgIHRpbWU6IG51bWJlcixcbiAgICBhbGFybUFjdGl2ZTogYm9vbGVhbixcbiAgICBzdXJnZUFjdGl2ZTogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IGhhbGZXID0gc3VyZ2VBY3RpdmUgPyAyMiA6IGFsYXJtQWN0aXZlID8gMzQgOiAxODtcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KGNlbnRlclggLSBoYWxmVywgMCwgY2VudGVyWCArIGhhbGZXLCAwKTtcbiAgICBpZiAoc3VyZ2VBY3RpdmUpIHtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDU2LCAxODksIDI0OCwgMCknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjIyKScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwKScpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBhID0gYWxhcm1BY3RpdmUgPyAwLjI2ICsgMC4xMiAqIE1hdGguc2luKHRpbWUgKiAxMikgOiAwLjE0O1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjQ0LCA2MywgOTQsIDApJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjUsIGByZ2JhKDI0NCwgNjMsIDk0LCAke2EudG9GaXhlZCgzKX0pYCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNDQsIDYzLCA5NCwgMCknKTtcbiAgICB9XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KGNlbnRlclggLSBoYWxmVywgMCwgaGFsZlcgKiAyLCBIKTtcblxuICAgIC8vIFJpc2luZy9mYWxsaW5nIGVuZXJneSBjaGV2cm9ucyBhbG9uZyB0aGUgYXN5bXB0b3RlXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3VyZ2VBY3RpdmVcbiAgICAgID8gJ3JnYmEoMTI1LCAyMTEsIDI1MiwgMC41NSknXG4gICAgICA6ICdyZ2JhKDI1MSwgMTEzLCAxMzMsIDAuNiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgY29uc3Qgc3BhY2luZyA9IDQyO1xuICAgIGNvbnN0IG9mZnNldCA9ICh0aW1lICogKHN1cmdlQWN0aXZlID8gMzAgOiA5MCkpICUgc3BhY2luZztcbiAgICBmb3IgKGxldCB5ID0gNzAgKyBvZmZzZXQ7IHkgPCBIIC0gNDA7IHkgKz0gc3BhY2luZykge1xuICAgICAgLy8gTGVmdCBzaWRlIGdvaW5nIGRvd24gKC1pbmYpXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGNlbnRlclggLSAxNCwgeSAtIDUpO1xuICAgICAgY3R4LmxpbmVUbyhjZW50ZXJYIC0gOSwgeSArIDIpO1xuICAgICAgY3R4LmxpbmVUbyhjZW50ZXJYIC0gNCwgeSAtIDUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gUmlnaHQgc2lkZSBnb2luZyB1cCAoK2luZilcbiAgICAgIGNvbnN0IHV5ID0gSCAtIHkgKyA0MDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY2VudGVyWCArIDQsIHV5ICsgNSk7XG4gICAgICBjdHgubGluZVRvKGNlbnRlclggKyA5LCB1eSAtIDIpO1xuICAgICAgY3R4LmxpbmVUbyhjZW50ZXJYICsgMTQsIHV5ICsgNSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdGdW5jdGlvbkJyaWRnZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBwOiBSZW5kZXJQYXJhbXMsXG4gICAgcGxvdFc6IG51bWJlcixcbiAgICBIOiBudW1iZXIsXG4gICAgZnJvbVNYOiAoc3g6IG51bWJlcikgPT4gbnVtYmVyLFxuICAgIHRvU1k6ICh5OiBudW1iZXIpID0+IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IHAubGV2ZWw7XG4gICAgY29uc3Qgc2FtcGxlcyA9IGxldmVsLmhhc09zY2lsbGF0aW9uID8gTWF0aC5taW4oMTgwMCwgTWF0aC5yb3VuZChwbG90VyAqIDIuMikpIDogTWF0aC5yb3VuZChwbG90VyAqIDEuMTUpO1xuICAgIGNvbnN0IHN0ZXBQeCA9IChwbG90VyArIDQwKSAvIHNhbXBsZXM7XG5cbiAgICAvLyBDb2xsZWN0IGNvbnRpbnVvdXMgcG9seWxpbmUgc2VnbWVudHNcbiAgICBjb25zdCBzZWdtZW50czogQXJyYXk8QXJyYXk8eyBzeDogbnVtYmVyOyBzeTogbnVtYmVyIH0+PiA9IFtdO1xuICAgIGxldCBjdXJyZW50OiBBcnJheTx7IHN4OiBudW1iZXI7IHN5OiBudW1iZXIgfT4gPSBbXTtcbiAgICBsZXQgcHJldlk6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICAgIGxldCBwcmV2WDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzYW1wbGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHN4ID0gLTIwICsgaSAqIHN0ZXBQeDtcbiAgICAgIGNvbnN0IHggPSBmcm9tU1goc3gpO1xuXG4gICAgICAvLyBCcmVhayBjbGVhbmx5IGFjcm9zcyB4ID0gYyBmb3IganVtcCAvIGFzeW1wdG90ZSAvIG9zY2lsbGF0aW9uXG4gICAgICBpZiAocHJldlggIT09IG51bGwgJiYgcHJldlggPCBsZXZlbC5jICYmIHggPj0gbGV2ZWwuYyAmJiAobGV2ZWwuY29ycmVjdFR5cGUgPT09ICdqdW1wJyB8fCBsZXZlbC5oYXNBc3ltcHRvdGUgfHwgbGV2ZWwuaGFzT3NjaWxsYXRpb24pKSB7XG4gICAgICAgIGlmIChjdXJyZW50Lmxlbmd0aCA+IDEpIHNlZ21lbnRzLnB1c2goY3VycmVudCk7XG4gICAgICAgIGN1cnJlbnQgPSBbXTtcbiAgICAgICAgcHJldlkgPSBudWxsO1xuICAgICAgfVxuXG4gICAgICBjb25zdCB5ID0gbGV2ZWwuZXZhbHVhdGUoeCk7XG4gICAgICBjb25zdCBzeSA9IHRvU1koeSk7XG5cbiAgICAgIGNvbnN0IHZhbGlkID0gTnVtYmVyLmlzRmluaXRlKHkpICYmIHN5ID4gLUggKiAxLjUgJiYgc3kgPCBIICogMi41O1xuICAgICAgaWYgKCF2YWxpZCkge1xuICAgICAgICBpZiAoY3VycmVudC5sZW5ndGggPiAxKSBzZWdtZW50cy5wdXNoKGN1cnJlbnQpO1xuICAgICAgICBjdXJyZW50ID0gW107XG4gICAgICAgIHByZXZZID0gbnVsbDtcbiAgICAgICAgcHJldlggPSB4O1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgLy8gQnJlYWsgb24gc3VkZGVuIHZlcnRpY2FsIGp1bXAgKGFzeW1wdG90ZSBvciBqdW1wIGRpc2NvbnRpbnVpdHkpXG4gICAgICBpZiAocHJldlkgIT09IG51bGwgJiYgTWF0aC5hYnMoc3kgLSBwcmV2WSkgPiBIICogMC43NSkge1xuICAgICAgICBpZiAoY3VycmVudC5sZW5ndGggPiAxKSBzZWdtZW50cy5wdXNoKGN1cnJlbnQpO1xuICAgICAgICBjdXJyZW50ID0gW107XG4gICAgICB9XG5cbiAgICAgIGN1cnJlbnQucHVzaCh7IHN4LCBzeSB9KTtcbiAgICAgIHByZXZZID0gc3k7XG4gICAgICBwcmV2WCA9IHg7XG4gICAgfVxuICAgIGlmIChjdXJyZW50Lmxlbmd0aCA+IDEpIHNlZ21lbnRzLnB1c2goY3VycmVudCk7XG5cbiAgICAvLyBEcmF3IHN1YnRsZSBicmlkZ2UgdHJ1c3Mgc3VwcG9ydCBkZWNrIHVuZGVybmVhdGggbm9uLW9zY2lsbGF0aW5nIGN1cnZlc1xuICAgIGlmICghbGV2ZWwuaGFzT3NjaWxsYXRpb24pIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTYpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgZm9yIChjb25zdCBzZWcgb2Ygc2VnbWVudHMpIHtcbiAgICAgICAgLy8gTG93ZXIgZ2lyZGVyIGNob3JkIDE0cHggYmVuZWF0aCBjdXJ2ZVxuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2VnLmxlbmd0aDsgaSArPSAyKSB7XG4gICAgICAgICAgY29uc3QgcHQgPSBzZWdbaV07XG4gICAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHQuc3gsIHB0LnN5ICsgMTQpO1xuICAgICAgICAgIGVsc2UgY3R4LmxpbmVUbyhwdC5zeCwgcHQuc3kgKyAxNCk7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIERpYWdvbmFsIHRydXNzIHN0cnV0c1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpICsgMTQgPCBzZWcubGVuZ3RoOyBpICs9IDE0KSB7XG4gICAgICAgICAgY29uc3QgYSA9IHNlZ1tpXTtcbiAgICAgICAgICBjb25zdCBiID0gc2VnW2kgKyA3XTtcbiAgICAgICAgICBjb25zdCBjUHQgPSBzZWdbaSArIDE0XTtcbiAgICAgICAgICBjdHgubW92ZVRvKGEuc3gsIGEuc3kpO1xuICAgICAgICAgIGN0eC5saW5lVG8oYi5zeCwgYi5zeSArIDE0KTtcbiAgICAgICAgICBjdHgubGluZVRvKGNQdC5zeCwgY1B0LnN5KTtcbiAgICAgICAgfVxuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIE91dGVyIGx1bWlub3VzIGJsdWVwcmludCBnbG93IG9mIHRoZSBicmlkZ2UgZGVja1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gbGV2ZWwuaGFzT3NjaWxsYXRpb25cbiAgICAgID8gJ3JnYmEoMTkyLCAxMzIsIDI1MiwgMC4zNSknXG4gICAgICA6ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4yOCknO1xuICAgIGN0eC5saW5lV2lkdGggPSA3O1xuICAgIGZvciAoY29uc3Qgc2VnIG9mIHNlZ21lbnRzKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNlZy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhzZWdbaV0uc3gsIHNlZ1tpXS5zeSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhzZWdbaV0uc3gsIHNlZ1tpXS5zeSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQ29yZSBjcmlzcCBicmlkZ2UgZGVjayBzdHJva2VcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBsZXZlbC5oYXNPc2NpbGxhdGlvbiA/ICcjZDhiNGZlJyA6ICcjN2RkM2ZjJztcbiAgICBjdHgubGluZVdpZHRoID0gMi42O1xuICAgIGZvciAoY29uc3Qgc2VnIG9mIHNlZ21lbnRzKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNlZy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhzZWdbaV0uc3gsIHNlZ1tpXS5zeSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhzZWdbaV0uc3gsIHNlZ1tpXS5zeSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEaXNjb250aW51aXR5TWFya2VycyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBsZXZlbDogQnJpZGdlTGV2ZWwsXG4gICAgdG9TWDogKHg6IG51bWJlcikgPT4gbnVtYmVyLFxuICAgIHRvU1k6ICh5OiBudW1iZXIpID0+IG51bWJlcixcbiAgICB0aW1lOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc3ggPSB0b1NYKGxldmVsLmMpO1xuICAgIGNvbnN0IHB1bHNlID0gMSArIDAuMTQgKiBNYXRoLnNpbih0aW1lICogNCk7XG5cbiAgICAvLyBSZW1vdmFibGUgaG9sZSBvciBsZWZ0IGp1bXAgZW5kcG9pbnQ6IGhvbGxvdyBnbG93aW5nIHJpbmdcbiAgICBpZiAodHlwZW9mIGxldmVsLmxlZnRMaW1pdCA9PT0gJ251bWJlcicpIHtcbiAgICAgIGNvbnN0IGlzSG9sZSA9IGxldmVsLmRlZmluZWRBdEMgPT09IG51bGwgfHwgbGV2ZWwuZGVmaW5lZEF0QyAhPT0gbGV2ZWwubGVmdExpbWl0O1xuICAgICAgaWYgKGlzSG9sZSkge1xuICAgICAgICBjb25zdCBzeSA9IHRvU1kobGV2ZWwubGVmdExpbWl0KTtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHN4LCBzeSwgOC41ICogcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMDkxNDI2JztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNjtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzOGJkZjgnO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmlnaHQganVtcCBlbmRwb2ludCBpZiBvcGVuXG4gICAgaWYgKHR5cGVvZiBsZXZlbC5yaWdodExpbWl0ID09PSAnbnVtYmVyJyAmJiBsZXZlbC5yaWdodExpbWl0ICE9PSBsZXZlbC5sZWZ0TGltaXQpIHtcbiAgICAgIGNvbnN0IGlzUmlnaHRPcGVuID0gbGV2ZWwuZGVmaW5lZEF0QyA9PT0gbnVsbCB8fCBsZXZlbC5kZWZpbmVkQXRDICE9PSBsZXZlbC5yaWdodExpbWl0O1xuICAgICAgaWYgKGlzUmlnaHRPcGVuKSB7XG4gICAgICAgIGNvbnN0IHN5ID0gdG9TWShsZXZlbC5yaWdodExpbWl0KTtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHN4LCBzeSwgOC41ICogcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMDkxNDI2JztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNjtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmNTllMGInO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRGVmaW5lZCBzb2xpZCBwb2ludCBmKGMpXG4gICAgaWYgKGxldmVsLmRlZmluZWRBdEMgIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IHN5ID0gdG9TWShsZXZlbC5kZWZpbmVkQXRDKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAnIzM0ZDM5OSc7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDEyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzeCwgc3ksIDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM0ZDM5OSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2VjZmRmNSc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIExhYmVsIGYoYykgY2xlYXJseVxuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNhN2YzZDAnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChgZigke2xldmVsLmN9KSA9ICR7bGV2ZWwuZGVmaW5lZEF0Q31gLCBzeCArIDE0LCBzeSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0FwcHJvYWNoVHJhaWwoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdHJhaWw6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4sXG4gICAgdG9TWDogKHg6IG51bWJlcikgPT4gbnVtYmVyLFxuICAgIHRvU1k6ICh5OiBudW1iZXIpID0+IG51bWJlcixcbiAgICBjb3JlQ29sb3I6IHN0cmluZyxcbiAgICBnbG93Q29sb3I6IHN0cmluZ1xuICApOiB2b2lkIHtcbiAgICBpZiAodHJhaWwubGVuZ3RoIDwgMikgcmV0dXJuO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG5cbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHRyYWlsLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gdHJhaWxbaSAtIDFdO1xuICAgICAgY29uc3QgYiA9IHRyYWlsW2ldO1xuICAgICAgaWYgKCFOdW1iZXIuaXNGaW5pdGUoYS55KSB8fCAhTnVtYmVyLmlzRmluaXRlKGIueSkpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3gxID0gdG9TWChhLngpO1xuICAgICAgY29uc3Qgc3kxID0gdG9TWShhLnkpO1xuICAgICAgY29uc3Qgc3gyID0gdG9TWChiLngpO1xuICAgICAgY29uc3Qgc3kyID0gdG9TWShiLnkpO1xuICAgICAgaWYgKE1hdGguYWJzKHN5MiAtIHN5MSkgPiA0MDApIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCB0ID0gaSAvIHRyYWlsLmxlbmd0aDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGdsb3dDb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IHQgKiAwLjc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNyAqIHQgKyAyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhzeDEsIHN5MSk7XG4gICAgICBjdHgubGluZVRvKHN4Miwgc3kyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gY29yZUNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gdCAqIDAuOTU7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi42ICogdCArIDAuODtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oc3gxLCBzeTEpO1xuICAgICAgY3R4LmxpbmVUbyhzeDIsIHN5Mik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEcm9uZUFuZFNjYW5uZXIoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBpc0xlZnQ6IGJvb2xlYW4sXG4gICAgcDogUmVuZGVyUGFyYW1zLFxuICAgIHRvU1g6ICh4OiBudW1iZXIpID0+IG51bWJlcixcbiAgICB0b1NZOiAoeTogbnVtYmVyKSA9PiBudW1iZXIsXG4gICAgY2VudGVyWDogbnVtYmVyLFxuICAgIHBsb3RXOiBudW1iZXIsXG4gICAgSDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGlmICghTnVtYmVyLmlzRmluaXRlKHkpKSByZXR1cm47XG4gICAgY29uc3Qgc3ggPSB0b1NYKHgpO1xuICAgIGNvbnN0IHJhd1NZID0gdG9TWSh5KTtcbiAgICBjb25zdCBjbGFtcGVkU1kgPSBNYXRoLm1heCg3NCwgTWF0aC5taW4oSCAtIDY0LCByYXdTWSkpO1xuICAgIGNvbnN0IGlzT2Zmc2NyZWVuWSA9IHJhd1NZIDwgNzQgfHwgcmF3U1kgPiBIIC0gNjQ7XG5cbiAgICBjb25zdCBhY2NlbnQgPSBpc0xlZnQgPyAnIzIyZDNlZScgOiAnI2Y1OWUwYic7XG4gICAgY29uc3QgZ2xvdyA9IGlzTGVmdCA/ICdyZ2JhKDM0LCAyMTEsIDIzOCwgMC40NSknIDogJ3JnYmEoMjQ1LCAxNTgsIDExLCAwLjQ1KSc7XG5cbiAgICAvLyBIb3Jpem9udGFsIGxhc2VyIHNjYW5saW5lIHByb2plY3RpbmcgZnJvbSBkcm9uZSB0b3dhcmQgeCA9IGNcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGdsb3c7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhzeCwgY2xhbXBlZFNZKTtcbiAgICBjdHgubGluZVRvKGNlbnRlclgsIGNsYW1wZWRTWSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBJbnRlcnNlY3Rpb24gbWFya2VyIG9uIHggPSBjIHRhcmdldCBsaW5lXG4gICAgY3R4LmZpbGxTdHlsZSA9IGFjY2VudDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjZW50ZXJYLCBjbGFtcGVkU1ksIDMuOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBFeGFjdCBjdXJ2ZSBjb250YWN0IGRvdFxuICAgIGN0eC5zaGFkb3dDb2xvciA9IGFjY2VudDtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDEyO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoc3gsIGNsYW1wZWRTWSwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBhY2NlbnQ7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcblxuICAgIC8vIERyb25lIHNwcml0ZSBob3ZlcmluZyBzbGlnaHRseSBhYm92ZSB0aGUgY29udGFjdCBwb2ludFxuICAgIGNvbnN0IGhvdmVyQm9iID0gTWF0aC5zaW4ocC50aW1lICogNC41ICsgKGlzTGVmdCA/IDAgOiAxLjcpKSAqIDIuNTtcbiAgICBjb25zdCBkcm9uZU9mZnNldFggPSBpc0xlZnQgPyAtMjYgOiAyNjtcbiAgICBjb25zdCBkcm9uZVggPSBNYXRoLm1heCgzNiwgTWF0aC5taW4ocGxvdFcgLSAzNiwgc3ggKyBkcm9uZU9mZnNldFgpKTtcbiAgICBjb25zdCBkcm9uZVkgPSBjbGFtcGVkU1kgLSAyNCArIGhvdmVyQm9iO1xuXG4gICAgLy8gU2Nhbm5lciBiZWFtIGNvbmUgZnJvbSBkcm9uZSBleWUgdG8gY3VydmUgcG9pbnRcbiAgICBjdHguZmlsbFN0eWxlID0gaXNMZWZ0ID8gJ3JnYmEoMzQsIDIxMSwgMjM4LCAwLjE4KScgOiAncmdiYSgyNDUsIDE1OCwgMTEsIDAuMTgpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhkcm9uZVggKyAoaXNMZWZ0ID8gMTQgOiAtMTQpLCBkcm9uZVkgKyAyKTtcbiAgICBjdHgubGluZVRvKHN4IC0gNiwgY2xhbXBlZFNZKTtcbiAgICBjdHgubGluZVRvKHN4ICsgNiwgY2xhbXBlZFNZKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIERyYXcgcmFzdGVyIGRyb25lIHNwcml0ZVxuICAgIGNvbnN0IGltZyA9IGlzTGVmdCA/IHRoaXMubGVmdERyb25lSW1nIDogdGhpcy5yaWdodERyb25lSW1nO1xuICAgIGlmICh0aGlzLmRyb25lc1JlYWR5KSB7XG4gICAgICBjb25zdCBkcmF3VyA9IDU0O1xuICAgICAgY29uc3QgZHJhd0ggPSAyNztcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKGRyb25lWCwgZHJvbmVZKTtcbiAgICAgIGlmIChwLnN1cmdlQWN0aXZlICYmIHAubGV2ZWwuaGFzQXN5bXB0b3RlKSB7XG4gICAgICAgIC8vIFJlY2lwcm9jYWwgc3VyZ2Ugc3RhYmlsaXphdGlvbiBoYWxvXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC43NSknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5lbGxpcHNlKDAsIDAsIDMyLCAxOCwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBjdHguZHJhd0ltYWdlKGltZywgLWRyYXdXIC8gMiwgLWRyYXdIIC8gMiwgZHJhd1csIGRyYXdIKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBhY2NlbnQ7XG4gICAgICBjdHguZmlsbFJlY3QoZHJvbmVYIC0gMTYsIGRyb25lWSAtIDgsIDMyLCAxNik7XG4gICAgfVxuXG4gICAgLy8gRmxvYXRpbmcgY29tcGFjdCByZWFkb3V0IHRhZyBuZWFyIGRyb25lXG4gICAgY29uc3QgdGFnVGV4dCA9IGlzT2Zmc2NyZWVuWVxuICAgICAgPyBgJHtpc0xlZnQgPyAnTCcgOiAnUid9OiAke3kgPiAwID8gJytcdTIyMUUnIDogJ1x1MjIxMlx1MjIxRSd9ICgke2Zvcm1hdENvb3JkKHksIDEpfSlgXG4gICAgICA6IGAke2lzTGVmdCA/ICdjXHUyMDdCJyA6ICdjXHUyMDdBJ30geT0ke2Zvcm1hdENvb3JkKHksIDAuMDAxKX1gO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KHRhZ1RleHQpLndpZHRoICsgMTI7XG4gICAgY29uc3QgdGFnWCA9IGlzTGVmdCA/IE1hdGgubWF4KDEwLCBkcm9uZVggLSB0dyArIDEyKSA6IE1hdGgubWluKHBsb3RXIC0gdHcgLSAxMCwgZHJvbmVYIC0gMTIpO1xuICAgIGNvbnN0IHRhZ1kgPSBNYXRoLm1heCg2NiwgZHJvbmVZIC0gMzApO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDksIDIwLCAzOCwgMC44OCknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGFjY2VudDtcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHRhZ1gsIHRhZ1ksIHR3LCAyMCwgNCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzTGVmdCA/ICcjYTVmM2ZjJyA6ICcjZmRlNjhhJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQodGFnVGV4dCwgdGFnWCArIDYsIHRhZ1kgKyAxMCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Wm9vbUxlbnNSZXRpY2xlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGNlbnRlclg6IG51bWJlcixcbiAgICBjZW50ZXJZOiBudW1iZXIsXG4gICAgcDogUmVuZGVyUGFyYW1zLFxuICAgIHlMOiBudW1iZXIsXG4gICAgeVI6IG51bWJlcixcbiAgICB0b1NZOiAoeTogbnVtYmVyKSA9PiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY29udmVyZ2VkID1cbiAgICAgIE51bWJlci5pc0Zpbml0ZSh5TCkgJiZcbiAgICAgIE51bWJlci5pc0Zpbml0ZSh5UikgJiZcbiAgICAgIE1hdGguYWJzKHlMIC0geVIpIDwgMC4xNSAmJlxuICAgICAgIXAubGV2ZWwuaGFzT3NjaWxsYXRpb247XG4gICAgY29uc3QgZm9jdXNZID0gY29udmVyZ2VkID8gdG9TWSgoeUwgKyB5UikgKiAwLjUpIDogY2VudGVyWTtcbiAgICBjb25zdCBjbGFtcGVkRm9jdXNZID0gTWF0aC5tYXgoMTIwLCBNYXRoLm1pbih0aGlzLmhlaWdodCAtIDEyMCwgZm9jdXNZKSk7XG4gICAgY29uc3QgcmFkaXVzID0gTWF0aC5taW4oMTEwLCA2MiArIE1hdGgubG9nMTAoTWF0aC5tYXgoMSwgcC56b29tRmFjdG9yKSkgKiAxMSk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbnZlcmdlZFxuICAgICAgPyAncmdiYSg1MiwgMjExLCAxNTMsIDAuNDgpJ1xuICAgICAgOiBwLmFsYXJtQWN0aXZlICYmICFwLnN1cmdlQWN0aXZlXG4gICAgICAgID8gJ3JnYmEoMjQ0LCA2MywgOTQsIDAuNTIpJ1xuICAgICAgICA6ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4zNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG5cbiAgICAvLyBTZWdtZW50ZWQgb3B0aWNhbCBsZW5zIGFyY3NcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgYTAgPSBpICogKE1hdGguUEkgLyAyKSArIDAuMjUgKyBwLnRpbWUgKiAwLjE4O1xuICAgICAgY29uc3QgYTEgPSBhMCArIDAuODU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGNlbnRlclgsIGNsYW1wZWRGb2N1c1ksIHJhZGl1cywgYTAsIGExKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgY3Jvc3NoYWlyIHRpY2tzIG9uIG91dGVyIHJpbmdcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gaSAqIChNYXRoLlBJIC8gMik7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGNlbnRlclggKyBNYXRoLmNvcyhhbmcpICogKHJhZGl1cyAtIDYpLCBjbGFtcGVkRm9jdXNZICsgTWF0aC5zaW4oYW5nKSAqIChyYWRpdXMgLSA2KSk7XG4gICAgICBjdHgubGluZVRvKGNlbnRlclggKyBNYXRoLmNvcyhhbmcpICogKHJhZGl1cyArIDYpLCBjbGFtcGVkRm9jdXNZICsgTWF0aC5zaW4oYW5nKSAqIChyYWRpdXMgKyA2KSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHJvdW5kUmVjdChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByLCB5KTtcbiAgICBjdHguYXJjVG8oeCArIHcsIHksIHggKyB3LCB5ICsgaCwgcik7XG4gICAgY3R4LmFyY1RvKHggKyB3LCB5ICsgaCwgeCwgeSArIGgsIHIpO1xuICAgIGN0eC5hcmNUbyh4LCB5ICsgaCwgeCwgeSwgcik7XG4gICAgY3R4LmFyY1RvKHgsIHksIHggKyB3LCB5LCByKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9ibHVlcHJpbnQubXAzJyxcbiAgem9vbTogJ2Fzc2V0cy9hdWRpby9zZnhfem9vbV9jbGljay53YXYnLFxuICBwdWxzZTogJ2Fzc2V0cy9hdWRpby9zZnhfZHJvbmVfcHVsc2Uud2F2JyxcbiAgYWxnZWJyYTogJ2Fzc2V0cy9hdWRpby9zZnhfYWxnZWJyYV9zb2x2ZS53YXYnLFxuICBzdXJnZTogJ2Fzc2V0cy9hdWRpby9zZnhfc3VyZ2VfY2xhbXAud2F2JyxcbiAgYWxhcm06ICdhc3NldHMvYXVkaW8vc2Z4X2FsYXJtLndhdicsXG4gIHN1Y2Nlc3M6ICdhc3NldHMvYXVkaW8vc2Z4X3N1Y2Nlc3Mud2F2JyxcbiAgZXJyb3I6ICdhc3NldHMvYXVkaW8vc2Z4X2Vycm9yLndhdicsXG4gIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF91aV9jbGljay53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEdhbWVBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGluZyA9IGZhbHNlO1xuICBwcml2YXRlIHRyYWNrc1JlYWR5ID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjYyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdsaW1pdF9icmlkZ2VfaW5zcGVjdG9yX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyB1bmxvY2tBbmRTdGFydCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGluZykge1xuICAgICAgdGhpcy5sb2FkaW5nID0gdHJ1ZTtcbiAgICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoVFJBQ0tTKTtcbiAgICAgIHRoaXMudHJhY2tzUmVhZHkgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAodGhpcy50cmFja3NSZWFkeSAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlab29tQ2xpY2soem9vbVVwOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRyYWNrc1JlYWR5KSByZXR1cm47XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnem9vbScsIHtcbiAgICAgIHZvbHVtZTogMC4zOCxcbiAgICAgIHJhdGU6IHpvb21VcCA/IDEuMTIgOiAwLjksXG4gICAgICBtaW5HYXBNczogNjUsXG4gICAgfSk7XG4gIH1cblxuICBwbGF5RHJvbmVQdWxzZSh0aWVyOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudHJhY2tzUmVhZHkpIHJldHVybjtcbiAgICBjb25zdCByYXRlID0gMC44NSArIE1hdGgubWluKHRpZXIsIDUpICogMC4xO1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3B1bHNlJywgeyB2b2x1bWU6IDAuMzYsIHJhdGUsIG1pbkdhcE1zOiAxNDAgfSk7XG4gIH1cblxuICBwbGF5QWxnZWJyYVNvbHZlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50cmFja3NSZWFkeSkgcmV0dXJuO1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2FsZ2VicmEnLCB7IHZvbHVtZTogMC42MiwgbWluR2FwTXM6IDEyMCB9KTtcbiAgfVxuXG4gIHBsYXlTdXJnZUNsYW1wKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50cmFja3NSZWFkeSkgcmV0dXJuO1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3N1cmdlJywgeyB2b2x1bWU6IDAuNjUsIG1pbkdhcE1zOiAyMDAgfSk7XG4gIH1cblxuICBwbGF5QWxhcm0oKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRyYWNrc1JlYWR5KSByZXR1cm47XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnYWxhcm0nLCB7IHZvbHVtZTogMC40MiwgbWluR2FwTXM6IDYyMCB9KTtcbiAgfVxuXG4gIHBsYXlTdWNjZXNzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50cmFja3NSZWFkeSkgcmV0dXJuO1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3N1Y2Nlc3MnLCB7IHZvbHVtZTogMC43MiwgbWluR2FwTXM6IDIwMCB9KTtcbiAgfVxuXG4gIHBsYXlFcnJvcigpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudHJhY2tzUmVhZHkpIHJldHVybjtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdlcnJvcicsIHsgdm9sdW1lOiAwLjYsIG1pbkdhcE1zOiAxODAgfSk7XG4gIH1cblxuICBwbGF5VWlDbGljaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudHJhY2tzUmVhZHkpIHJldHVybjtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjQyLCBtaW5HYXBNczogNDAgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBCUklER0VfTEVWRUxTIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHsgR3JhcGhSZW5kZXJlciwgZm9ybWF0Q29vcmQgfSBmcm9tICcuL2dyYXBoUmVuZGVyZXInO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IEJyaWRnZUxldmVsLCBEaXNjb250aW51aXR5VHlwZSwgR2FtZVN0YXRlU25hcHNob3QgfSBmcm9tICcuL3R5cGVzJztcblxuY2xhc3MgTGltaXRCcmlkZ2VHYW1lIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHJlbmRlcmVyOiBHcmFwaFJlbmRlcmVyO1xuICBwcml2YXRlIGF1ZGlvOiBHYW1lQXVkaW87XG5cbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTdGF0ZVNuYXBzaG90WydzY3JlZW4nXSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGF0dGVtcHRzT25MZXZlbCA9IDA7XG5cbiAgLy8gU2ltdWxhdGlvbiBzdGF0ZVxuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIGxvZ0RlbHRhID0gMC4yNTsgLy8gZGVsdGEgPSAxMF5sb2dEZWx0YSAoc3RhcnRzIGFyb3VuZCAxLjc3LCBnb2VzIGRvd24gdG8gMTBeLTUpXG4gIHByaXZhdGUgdGFyZ2V0TG9nRGVsdGEgPSAwLjI1O1xuICBwcml2YXRlIHpvb21GYWN0b3IgPSAxLjA7XG4gIHByaXZhdGUgdGFyZ2V0Wm9vbUZhY3RvciA9IDEuMDtcbiAgcHJpdmF0ZSBhdXRvWm9vbSA9IHRydWU7XG4gIHByaXZhdGUgeUNlbnRlciA9IDY7XG4gIHByaXZhdGUgbGFzdFByZWNpc2lvblRpZXIgPSAwO1xuXG4gIHByaXZhdGUgc3VyZ2VBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhbGFybUFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGFsZ2VicmFTb2x2ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsZWZ0VHJhaWw6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbXTtcbiAgcHJpdmF0ZSByaWdodFRyYWlsOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0gW107XG5cbiAgLy8gUmVwb3J0IHNlbGVjdGlvbnNcbiAgcHJpdmF0ZSBzZWxlY3RlZExpbWl0OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZWxlY3RlZFR5cGU6IERpc2NvbnRpbnVpdHlUeXBlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRDb250aW51b3VzOiBib29sZWFuIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gSW5wdXQgZmxhZ3NcbiAgcHJpdmF0ZSBrZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgaG9sZEluID0gZmFsc2U7XG4gIHByaXZhdGUgaG9sZE91dCA9IGZhbHNlO1xuICBwcml2YXRlIGhvbGRab29tSW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBob2xkWm9vbU91dCA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnTGFzdFggPSAwO1xuICBwcml2YXRlIGRyYWdMYXN0WSA9IDA7XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSBodWRMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGF5ZXInKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgY29tcGxldGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVsLWNvbXBsZXRlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZ2FtZW92ZXJPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgaGVscE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGVscC1vdmVybGF5JykhO1xuICBwcml2YXRlIGluc3BlY3RDb25zb2xlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3QtY29uc29sZScpITtcblxuICBwcml2YXRlIGVsU2VjdG9yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zZWN0b3InKSE7XG4gIHByaXZhdGUgZWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGl0bGUnKSE7XG4gIHByaXZhdGUgZWxGb3JtdWxhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1mb3JtdWxhJykhO1xuICBwcml2YXRlIGVsQXRDID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hdC1jJykhO1xuICBwcml2YXRlIGVsU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGVsUmVhZG91dExlZnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVhZG91dC1sZWZ0JykhO1xuICBwcml2YXRlIGVsUmVhZG91dFJpZ2h0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWRvdXQtcmlnaHQnKSE7XG4gIHByaXZhdGUgZWxEZWx0YSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGVsdGEnKSE7XG4gIHByaXZhdGUgZWxab29tID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC16b29tJykhO1xuICBwcml2YXRlIGVsSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaGludCcpITtcblxuICBwcml2YXRlIGVsQWxhcm1CYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWxhcm0tYmFubmVyJykhO1xuICBwcml2YXRlIGVsQWxhcm1UZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FsYXJtLXRleHQnKSE7XG4gIHByaXZhdGUgYnRuU3VyZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN1cmdlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbEFsZ2VicmFTZWN0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FsZ2VicmEtc2VjdGlvbicpITtcbiAgcHJpdmF0ZSBlbEFsZ2VicmFCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbGdlYnJhLWJhZGdlJykhO1xuICBwcml2YXRlIGVsQWxnZWJyYVByb21wdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbGdlYnJhLXByb21wdCcpITtcbiAgcHJpdmF0ZSBlbEFsZ2VicmFPcHRpb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FsZ2VicmEtb3B0aW9ucycpITtcbiAgcHJpdmF0ZSBlbEFsZ2VicmFGZWVkYmFjayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbGdlYnJhLWZlZWRiYWNrJykhO1xuXG4gIHByaXZhdGUgZWxMaW1pdENob2ljZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGltaXQtY2hvaWNlcycpITtcbiAgcHJpdmF0ZSBlbFR5cGVDaG9pY2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R5cGUtY2hvaWNlcycpITtcbiAgcHJpdmF0ZSBlbENvbnRDaG9pY2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnQtY2hvaWNlcycpITtcbiAgcHJpdmF0ZSBlbFJlcG9ydEZlZWRiYWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC1mZWVkYmFjaycpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRzID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgR3JhcGhSZW5kZXJlcih0aGlzLmNhbnZhcyk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcblxuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMuaGFuZGxlUmVzaXplKCkpO1xuXG4gICAgdGhpcy5hZGFwdFRvdWNoTGVnZW5kKCk7XG4gICAgdGhpcy5iaW5kQ29udHJvbHMoKTtcbiAgICB0aGlzLmxvYWRMZXZlbCgwLCBmYWxzZSk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuXG4gICAgZG9jdW1lbnQuZm9udHM/LnJlYWR5Py50aGVuKCgpID0+IHtcbiAgICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSgodHMpID0+IHRoaXMubG9vcCh0cykpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXQgY3VycmVudExldmVsKCk6IEJyaWRnZUxldmVsIHtcbiAgICByZXR1cm4gQlJJREdFX0xFVkVMU1t0aGlzLmxldmVsSW5kZXhdID8/IEJSSURHRV9MRVZFTFNbMF07XG4gIH1cblxuICBwcml2YXRlIGdldCBkZWx0YSgpOiBudW1iZXIge1xuICAgIHJldHVybiBNYXRoLnBvdygxMCwgdGhpcy5sb2dEZWx0YSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSh3aW5kb3cuaW5uZXJXaWR0aCwgd2luZG93LmlubmVySGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgYWRhcHRUb3VjaExlZ2VuZCgpOiB2b2lkIHtcbiAgICBpZiAod2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcykge1xuICAgICAgY29uc3QgbGVnZW5kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWNvbnRyb2xzLWxlZ2VuZCcpO1xuICAgICAgaWYgKGxlZ2VuZCkge1xuICAgICAgICBsZWdlbmQuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsZWdlbmQtaXRlbVwiPlxuICAgICAgICAgICAgPHN0cm9uZz5BUFBST0FDSCBEUk9ORVM8L3N0cm9uZz5cbiAgICAgICAgICAgIEhvbGQgQXBwcm9hY2ggSW4gLyBPdXQgb3IgZHJhZyBsZWZ0LXJpZ2h0IG9uIGdyYXBoXG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxlZ2VuZC1pdGVtXCI+XG4gICAgICAgICAgICA8c3Ryb25nPklORklOSVRFIFpPT00gTEVOUzwvc3Ryb25nPlxuICAgICAgICAgICAgVGFwIFpvb20gKy8tIG9yIGRyYWcgdmVydGljYWxseSB0byBpbnNwZWN0IFx1MDNCNS1cdTAzQjQgZGV0YWlsXG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxlZ2VuZC1pdGVtXCI+XG4gICAgICAgICAgICA8c3Ryb25nPklOU1BFQ1QgUkVQT1JUPC9zdHJvbmc+XG4gICAgICAgICAgICBUYXAgSW5zcGVjdCBSZXBvcnQgdG8gc29sdmUgMC8wIGFsZ2VicmEgJmFtcDsgY2xhc3NpZnlcbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibGVnZW5kLWl0ZW1cIj5cbiAgICAgICAgICAgIDxzdHJvbmc+UkVDSVBST0NBTCBTVVJHRTwvc3Ryb25nPlxuICAgICAgICAgICAgVGFwIFJlY2lwcm9jYWwgU3VyZ2UgdG8gY2FsbSBhc3ltcHRvdGUgZW5lcmd5IGFsYXJtc1xuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZENvbnRyb2xzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykhO1xuICAgIGNvbnN0IHN0YXJ0QWN0aW9uID0gKCkgPT4ge1xuICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH07XG4gICAgc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBzdGFydEFjdGlvbik7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtbGV2ZWwnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmNvbXBsZXRlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGlmICh0aGlzLmxldmVsSW5kZXggKyAxIDwgQlJJREdFX0xFVkVMUy5sZW5ndGgpIHtcbiAgICAgICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4ICsgMSwgdHJ1ZSk7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zaG93R2FtZU92ZXIoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGxheS1hZ2FpbicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zY29yZSA9IDA7XG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICB0aGlzLmxpdmVzID0gMztcbiAgICAgIHRoaXMuZWxTY29yZS50ZXh0Q29udGVudCA9ICcwJztcbiAgICAgIHRoaXMubG9hZExldmVsKDAsIHRydWUpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhlbHAnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmhlbHBPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1oZWxwJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5oZWxwT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuICAgIH0pO1xuXG4gICAgLy8gTW9iaWxlIGluc3BlY3Rpb24gY29uc29sZSBkcmF3ZXJcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW9wZW4tY29uc29sZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuaW5zcGVjdENvbnNvbGUuY2xhc3NMaXN0LmFkZCgnbW9iaWxlLW9wZW4nKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWNvbnNvbGUnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmluc3BlY3RDb25zb2xlLmNsYXNzTGlzdC5yZW1vdmUoJ21vYmlsZS1vcGVuJyk7XG4gICAgfSk7XG5cbiAgICAvLyBIb2xkYWJsZSBhcHByb2FjaCAmIHpvb20gYnV0dG9uc1xuICAgIGNvbnN0IGJpbmRIb2xkID0gKGlkOiBzdHJpbmcsIHNldHRlcjogKHY6IGJvb2xlYW4pID0+IHZvaWQsIG9uRG93bj86ICgpID0+IHZvaWQpID0+IHtcbiAgICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpITtcbiAgICAgIGNvbnN0IGRvd24gPSAoZTogRXZlbnQpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgICAgc2V0dGVyKHRydWUpO1xuICAgICAgICBlbC5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgICAgb25Eb3duPy4oKTtcbiAgICAgIH07XG4gICAgICBjb25zdCB1cCA9ICgpID0+IHtcbiAgICAgICAgc2V0dGVyKGZhbHNlKTtcbiAgICAgICAgZWwuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgICB9O1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBkb3duKTtcbiAgICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCB1cCk7XG4gICAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIHVwKTtcbiAgICB9O1xuXG4gICAgYmluZEhvbGQoJ2J0bi1hcHByb2FjaC1pbicsICh2KSA9PiAodGhpcy5ob2xkSW4gPSB2KSwgKCkgPT4ge1xuICAgICAgdGhpcy5hdXRvWm9vbSA9IHRydWU7XG4gICAgfSk7XG4gICAgYmluZEhvbGQoJ2J0bi1hcHByb2FjaC1vdXQnLCAodikgPT4gKHRoaXMuaG9sZE91dCA9IHYpKTtcbiAgICBiaW5kSG9sZCgnYnRuLXpvb20taW4nLCAodikgPT4gKHRoaXMuaG9sZFpvb21JbiA9IHYpLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1dG9ab29tID0gZmFsc2U7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlab29tQ2xpY2sodHJ1ZSk7XG4gICAgfSk7XG4gICAgYmluZEhvbGQoJ2J0bi16b29tLW91dCcsICh2KSA9PiAodGhpcy5ob2xkWm9vbU91dCA9IHYpLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1dG9ab29tID0gZmFsc2U7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlab29tQ2xpY2soZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldC12aWV3JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5yZXNldERyb25lVmlldygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TdXJnZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aXZhdGVSZWNpcHJvY2FsU3VyZ2UoKTtcbiAgICB9KTtcblxuICAgIC8vIERpc2NvbnRpbnVpdHkgdHlwZSAmIGNvbnRpbnVpdHkgcGlsbCBjaG9pY2VzXG4gICAgdGhpcy5lbFR5cGVDaG9pY2VzLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcucGlsbC1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgICB0aGlzLnNlbGVjdGVkVHlwZSA9IChidG4uZGF0YXNldC50eXBlIGFzIERpc2NvbnRpbnVpdHlUeXBlKSB8fCBudWxsO1xuICAgICAgICB0aGlzLmVsVHlwZUNob2ljZXMucXVlcnlTZWxlY3RvckFsbCgnLnBpbGwtYnRuJykuZm9yRWFjaCgoYikgPT4gYi5jbGFzc0xpc3QucmVtb3ZlKCdzZWxlY3RlZCcpKTtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG4gICAgICAgIHRoaXMuZWxSZXBvcnRGZWVkYmFjay5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbENvbnRDaG9pY2VzLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcucGlsbC1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgICB0aGlzLnNlbGVjdGVkQ29udGludW91cyA9IGJ0bi5kYXRhc2V0LmNvbnQgPT09ICd5ZXMnO1xuICAgICAgICB0aGlzLmVsQ29udENob2ljZXMucXVlcnlTZWxlY3RvckFsbCgnLnBpbGwtYnRuJykuZm9yRWFjaCgoYikgPT4gYi5jbGFzc0xpc3QucmVtb3ZlKCdzZWxlY3RlZCcpKTtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG4gICAgICAgIHRoaXMuZWxSZXBvcnRGZWVkYmFjay5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdWJtaXQtcmVwb3J0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdWJtaXRSZXBvcnQoKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIGlucHV0XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgY29uc3QgY29kZSA9IGUuY29kZTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoY29kZSA9PT0gJ0VudGVyJyB8fCBjb2RlID09PSAnU3BhY2UnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHN0YXJ0QWN0aW9uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2xldmVsX2NvbXBsZXRlJyAmJiAoY29kZSA9PT0gJ0VudGVyJyB8fCBjb2RlID09PSAnU3BhY2UnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1sZXZlbCcpIS5jbGljaygpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY29kZSA9PT0gJ1NwYWNlJyAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGlmICh0aGlzLmN1cnJlbnRMZXZlbC5oYXNBc3ltcHRvdGUpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5hY3RpdmF0ZVJlY2lwcm9jYWxTdXJnZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjb2RlID09PSAnS2V5UicgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnJlc2V0RHJvbmVWaWV3KCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChcbiAgICAgICAgY29kZSA9PT0gJ0Fycm93UmlnaHQnIHx8XG4gICAgICAgIGNvZGUgPT09ICdBcnJvd0xlZnQnIHx8XG4gICAgICAgIGNvZGUgPT09ICdBcnJvd1VwJyB8fFxuICAgICAgICBjb2RlID09PSAnQXJyb3dEb3duJyB8fFxuICAgICAgICBjb2RlID09PSAnS2V5QScgfHxcbiAgICAgICAgY29kZSA9PT0gJ0tleUQnIHx8XG4gICAgICAgIGNvZGUgPT09ICdLZXlXJyB8fFxuICAgICAgICBjb2RlID09PSAnS2V5UycgfHxcbiAgICAgICAgY29kZSA9PT0gJ0VxdWFsJyB8fFxuICAgICAgICBjb2RlID09PSAnTWludXMnXG4gICAgICApIHtcbiAgICAgICAgdGhpcy5rZXlzLmFkZChjb2RlKTtcbiAgICAgICAgaWYgKGNvZGUgPT09ICdLZXlXJyB8fCBjb2RlID09PSAnQXJyb3dVcCcgfHwgY29kZSA9PT0gJ0VxdWFsJykge1xuICAgICAgICAgIHRoaXMuYXV0b1pvb20gPSBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoY29kZSA9PT0gJ0tleVMnIHx8IGNvZGUgPT09ICdBcnJvd0Rvd24nIHx8IGNvZGUgPT09ICdNaW51cycpIHtcbiAgICAgICAgICB0aGlzLmF1dG9ab29tID0gZmFsc2U7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGNvZGUgPT09ICdLZXlEJyB8fCBjb2RlID09PSAnQXJyb3dSaWdodCcpIHtcbiAgICAgICAgICB0aGlzLmF1dG9ab29tID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleXVwJywgKGUpID0+IHtcbiAgICAgIHRoaXMua2V5cy5kZWxldGUoZS5jb2RlKTtcbiAgICB9KTtcblxuICAgIC8vIE1vdXNlIHdoZWVsIHNtb290aCBpbmZpbml0ZSB6b29tIG9uIGNhbnZhc1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgICAnd2hlZWwnLFxuICAgICAgKGUpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgICAgdGhpcy5hdXRvWm9vbSA9IGZhbHNlO1xuICAgICAgICBjb25zdCBmYWN0b3IgPSBlLmRlbHRhWSA8IDAgPyAxLjI4IDogMC43ODtcbiAgICAgICAgdGhpcy50YXJnZXRab29tRmFjdG9yID0gTWF0aC5tYXgoMC40NSwgTWF0aC5taW4oMjUwMDAwLCB0aGlzLnRhcmdldFpvb21GYWN0b3IgKiBmYWN0b3IpKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Wm9vbUNsaWNrKGUuZGVsdGFZIDwgMCk7XG4gICAgICB9LFxuICAgICAgeyBwYXNzaXZlOiBmYWxzZSB9XG4gICAgKTtcblxuICAgIC8vIERpcmVjdCBjYW52YXMgZHJhZzogaG9yaXpvbnRhbCBkcmFnIHNjcnVicyBkcm9uZSBhcHByb2FjaCwgdmVydGljYWwgZHJhZyBhZGp1c3RzIHpvb21cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICB0aGlzLmRyYWdBY3RpdmUgPSB0cnVlO1xuICAgICAgdGhpcy5kcmFnTGFzdFggPSBlLmNsaWVudFg7XG4gICAgICB0aGlzLmRyYWdMYXN0WSA9IGUuY2xpZW50WTtcbiAgICAgIHRoaXMuY2FudmFzLnNldFBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnQWN0aXZlIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IGR4ID0gZS5jbGllbnRYIC0gdGhpcy5kcmFnTGFzdFg7XG4gICAgICBjb25zdCBkeSA9IGUuY2xpZW50WSAtIHRoaXMuZHJhZ0xhc3RZO1xuICAgICAgdGhpcy5kcmFnTGFzdFggPSBlLmNsaWVudFg7XG4gICAgICB0aGlzLmRyYWdMYXN0WSA9IGUuY2xpZW50WTtcblxuICAgICAgaWYgKE1hdGguYWJzKGR4KSA+IDAuNSkge1xuICAgICAgICB0aGlzLnRhcmdldExvZ0RlbHRhID0gTWF0aC5tYXgoLTUuMCwgTWF0aC5taW4oMC40MiwgdGhpcy50YXJnZXRMb2dEZWx0YSAtIGR4ICogMC4wMDgpKTtcbiAgICAgICAgdGhpcy5hdXRvWm9vbSA9IHRydWU7XG4gICAgICB9XG4gICAgICBpZiAoTWF0aC5hYnMoZHkpID4gMS4yKSB7XG4gICAgICAgIHRoaXMuYXV0b1pvb20gPSBmYWxzZTtcbiAgICAgICAgY29uc3Qgek11bCA9IE1hdGguZXhwKC1keSAqIDAuMDEyKTtcbiAgICAgICAgdGhpcy50YXJnZXRab29tRmFjdG9yID0gTWF0aC5tYXgoMC40NSwgTWF0aC5taW4oMjUwMDAwLCB0aGlzLnRhcmdldFpvb21GYWN0b3IgKiB6TXVsKSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBjb25zdCBlbmREcmFnID0gKCkgPT4ge1xuICAgICAgdGhpcy5kcmFnQWN0aXZlID0gZmFsc2U7XG4gICAgfTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmREcmFnKTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kRHJhZyk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZExheWVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLmVsU2NvcmUudGV4dENvbnRlbnQgPSAnMCc7XG4gICAgdGhpcy5sb2FkTGV2ZWwoMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRMZXZlbChpbmRleDogbnVtYmVyLCByZXNldFZpZXc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihCUklER0VfTEVWRUxTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWw7XG5cbiAgICB0aGlzLmF0dGVtcHRzT25MZXZlbCA9IDA7XG4gICAgdGhpcy5zdXJnZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYWxhcm1BY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmFsZ2VicmFTb2x2ZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkTGltaXQgPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWRUeXBlID0gbnVsbDtcbiAgICB0aGlzLnNlbGVjdGVkQ29udGludW91cyA9IG51bGw7XG4gICAgdGhpcy5sYXN0UHJlY2lzaW9uVGllciA9IDA7XG5cbiAgICBpZiAocmVzZXRWaWV3IHx8IHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnJlc2V0RHJvbmVWaWV3KCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIEhVRCBsYWJlbHNcbiAgICB0aGlzLmVsU2VjdG9yLnRleHRDb250ZW50ID0gYCR7bHZsLnNlY3RvckNvZGV9LyR7U3RyaW5nKEJSSURHRV9MRVZFTFMubGVuZ3RoKS5wYWRTdGFydCgyLCAnMCcpfWA7XG4gICAgdGhpcy5lbFRpdGxlLnRleHRDb250ZW50ID0gbHZsLnRpdGxlO1xuICAgIHRoaXMuZWxGb3JtdWxhLnRleHRDb250ZW50ID0gbHZsLmZvcm11bGFEaXNwbGF5O1xuICAgIHRoaXMuZWxBdEMudGV4dENvbnRlbnQgPSBsdmwuYXRDTm90ZTtcbiAgICB0aGlzLmVsSGludC50ZXh0Q29udGVudCA9IGBUSVA6ICR7bHZsLmhpbnR9YDtcblxuICAgIC8vIFJlc2V0IEFsYXJtIGJhbm5lclxuICAgIHRoaXMuZWxBbGFybUJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsQWxhcm1CYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnc3RhYmlsaXplZCcpO1xuXG4gICAgLy8gUmVzZXQgcmVwb3J0IGZlZWRiYWNrICYgcGlsbCBzZWxlY3Rpb25zXG4gICAgdGhpcy5lbFJlcG9ydEZlZWRiYWNrLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxUeXBlQ2hvaWNlcy5xdWVyeVNlbGVjdG9yQWxsKCcucGlsbC1idG4nKS5mb3JFYWNoKChiKSA9PiBiLmNsYXNzTGlzdC5yZW1vdmUoJ3NlbGVjdGVkJykpO1xuICAgIHRoaXMuZWxDb250Q2hvaWNlcy5xdWVyeVNlbGVjdG9yQWxsKCcucGlsbC1idG4nKS5mb3JFYWNoKChiKSA9PiBiLmNsYXNzTGlzdC5yZW1vdmUoJ3NlbGVjdGVkJykpO1xuXG4gICAgLy8gQnVpbGQgZHluYW1pYyBsaW1pdCBjYW5kaWRhdGUgYnV0dG9uc1xuICAgIHRoaXMuZWxMaW1pdENob2ljZXMuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBvcHQgb2YgbHZsLmxpbWl0T3B0aW9ucykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdwaWxsLWJ0bic7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBvcHQgPT09ICdETkUnID8gJ0RORScgOiBgTCA9ICR7b3B0fWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZExpbWl0ID0gb3B0O1xuICAgICAgICB0aGlzLmVsTGltaXRDaG9pY2VzLnF1ZXJ5U2VsZWN0b3JBbGwoJy5waWxsLWJ0bicpLmZvckVhY2goKGIpID0+IGIuY2xhc3NMaXN0LnJlbW92ZSgnc2VsZWN0ZWQnKSk7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZCcpO1xuICAgICAgICB0aGlzLmVsUmVwb3J0RmVlZGJhY2suY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZWxMaW1pdENob2ljZXMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICAvLyBCdWlsZCBvcHRpb25hbCAwLzAgQWxnZWJyYSBMYWJcbiAgICBpZiAobHZsLmFsZ2VicmFUb29sKSB7XG4gICAgICB0aGlzLmVsQWxnZWJyYVNlY3Rpb24uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmVsQWxnZWJyYUJhZGdlLnRleHRDb250ZW50ID0gbHZsLmFsZ2VicmFUb29sLmluZGV0ZXJtaW5hdGVMYWJlbDtcbiAgICAgIHRoaXMuZWxBbGdlYnJhUHJvbXB0LnRleHRDb250ZW50ID0gbHZsLmFsZ2VicmFUb29sLnByb21wdDtcbiAgICAgIHRoaXMuZWxBbGdlYnJhRmVlZGJhY2suY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmVsQWxnZWJyYUZlZWRiYWNrLmNsYXNzTGlzdC5yZW1vdmUoJ2VycicpO1xuICAgICAgdGhpcy5lbEFsZ2VicmFPcHRpb25zLmlubmVySFRNTCA9ICcnO1xuXG4gICAgICBmb3IgKGNvbnN0IG9wdCBvZiBsdmwuYWxnZWJyYVRvb2wub3B0aW9ucykge1xuICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9ICdhbGdlYnJhLW9wdC1idG4nO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBvcHQubGFiZWw7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5hbGdlYnJhU29sdmVkKSByZXR1cm47XG4gICAgICAgICAgaWYgKG9wdC5pc0NvcnJlY3QpIHtcbiAgICAgICAgICAgIHRoaXMuYWxnZWJyYVNvbHZlZCA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlBbGdlYnJhU29sdmUoKTtcbiAgICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdjb3JyZWN0Jyk7XG4gICAgICAgICAgICB0aGlzLmVsQWxnZWJyYUJhZGdlLnRleHRDb250ZW50ID0gJ1JFU09MVkVEJztcbiAgICAgICAgICAgIHRoaXMuZWxBbGdlYnJhRmVlZGJhY2sudGV4dENvbnRlbnQgPSBvcHQuZmVlZGJhY2s7XG4gICAgICAgICAgICB0aGlzLmVsQWxnZWJyYUZlZWRiYWNrLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicsICdlcnInKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5RXJyb3IoKTtcbiAgICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCd3cm9uZycpO1xuICAgICAgICAgICAgdGhpcy5lbEFsZ2VicmFGZWVkYmFjay50ZXh0Q29udGVudCA9IG9wdC5mZWVkYmFjaztcbiAgICAgICAgICAgIHRoaXMuZWxBbGdlYnJhRmVlZGJhY2suY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICAgICAgICB0aGlzLmVsQWxnZWJyYUZlZWRiYWNrLmNsYXNzTGlzdC5hZGQoJ2VycicpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuZWxBbGdlYnJhT3B0aW9ucy5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsQWxnZWJyYVNlY3Rpb24uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgdGhpcy5pbnNwZWN0Q29uc29sZS5jbGFzc0xpc3QucmVtb3ZlKCdtb2JpbGUtb3BlbicpO1xuICAgIHRoaXMudXBkYXRlVGVsZW1ldHJ5RE9NKCk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0RHJvbmVWaWV3KCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIHRoaXMubG9nRGVsdGEgPSBsdmwuaGFzT3NjaWxsYXRpb24gPyAtMC4yIDogMC4xODtcbiAgICB0aGlzLnRhcmdldExvZ0RlbHRhID0gdGhpcy5sb2dEZWx0YTtcbiAgICB0aGlzLnpvb21GYWN0b3IgPSAxLjA7XG4gICAgdGhpcy50YXJnZXRab29tRmFjdG9yID0gMS4wO1xuICAgIHRoaXMuYXV0b1pvb20gPSB0cnVlO1xuICAgIHRoaXMueUNlbnRlciA9IGx2bC5kZWZhdWx0Vmlldy55Q2VudGVyO1xuICAgIHRoaXMubGVmdFRyYWlsID0gW107XG4gICAgdGhpcy5yaWdodFRyYWlsID0gW107XG4gICAgdGhpcy5wdXNoVHJhaWxTYW1wbGVzKCk7XG4gIH1cblxuICBwcml2YXRlIGFjdGl2YXRlUmVjaXByb2NhbFN1cmdlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50TGV2ZWwuaGFzQXN5bXB0b3RlIHx8IHRoaXMuc3VyZ2VBY3RpdmUpIHJldHVybjtcbiAgICB0aGlzLnN1cmdlQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTdXJnZUNsYW1wKCk7XG4gICAgdGhpcy5lbEFsYXJtQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWxBbGFybUJhbm5lci5jbGFzc0xpc3QuYWRkKCdzdGFiaWxpemVkJyk7XG4gICAgdGhpcy5lbEFsYXJtVGV4dC50ZXh0Q29udGVudCA9ICdSRUNJUFJPQ0FMIENMQU1QIExPQ0tFRDogMS9mKHgpIFx1MjE5MiAwJztcbiAgICB0aGlzLmJ0blN1cmdlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdWJtaXRSZXBvcnQoKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWw7XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRMaW1pdCA9PT0gbnVsbCB8fCB0aGlzLnNlbGVjdGVkVHlwZSA9PT0gbnVsbCB8fCB0aGlzLnNlbGVjdGVkQ29udGludW91cyA9PT0gbnVsbCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5RXJyb3IoKTtcbiAgICAgIHRoaXMuZWxSZXBvcnRGZWVkYmFjay50ZXh0Q29udGVudCA9ICdTZWxlY3QgYW4gYW5zd2VyIGZvciBhbGwgMyBpbnNwZWN0aW9uIGZpZWxkcyBiZWZvcmUgc3VibWl0dGluZy4nO1xuICAgICAgdGhpcy5lbFJlcG9ydEZlZWRiYWNrLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicsICdvaycpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGVycm9yczogc3RyaW5nW10gPSBbXTtcbiAgICBpZiAodGhpcy5zZWxlY3RlZExpbWl0ICE9PSBsdmwuY29ycmVjdExpbWl0KSB7XG4gICAgICBlcnJvcnMucHVzaChcbiAgICAgICAgbHZsLmNvcnJlY3RMaW1pdCA9PT0gJ0RORSdcbiAgICAgICAgICA/ICdDaGVjayB0aGUgVHdvLVNpZGVkIExpbWl0OiBsZWZ0IGFuZCByaWdodCBkcm9uZXMgZG8gbm90IGNvbnZlcmdlIHRvIGEgc2luZ2xlIGZpbml0ZSBoZWlnaHQuJ1xuICAgICAgICAgIDogJ0NoZWNrIHRoZSBUd28tU2lkZWQgTGltaXQ6IHpvb20gaW4gY2xvc2VyIG9yIHVzZSB0aGUgMC8wIEFsZ2VicmEgTGFiIHRvIGZpbmQgdGhlIGV4YWN0IGhlaWdodCBMLidcbiAgICAgICk7XG4gICAgfVxuICAgIGlmICh0aGlzLnNlbGVjdGVkVHlwZSAhPT0gbHZsLmNvcnJlY3RUeXBlKSB7XG4gICAgICBlcnJvcnMucHVzaCgnQ2hlY2sgdGhlIEJyaWRnZSBDbGFzc2lmaWNhdGlvbjogb2JzZXJ2ZSB3aGV0aGVyIHRoZXJlIGlzIGEgaG9sZSwganVtcCwgdmVydGljYWwgY2xpZmYsIG9yIHJhcGlkIHdhdmUuJyk7XG4gICAgfVxuICAgIGlmICh0aGlzLnNlbGVjdGVkQ29udGludW91cyAhPT0gbHZsLmNvcnJlY3RDb250aW51b3VzKSB7XG4gICAgICBlcnJvcnMucHVzaChcbiAgICAgICAgbHZsLmRlZmluZWRBdEMgPT09IG51bGxcbiAgICAgICAgICA/ICdDb250aW51aXR5IHJlcXVpcmVzIGYoYykgdG8gZXhpc3QhIEhlcmUgZihjKSBpcyBtaXNzaW5nLidcbiAgICAgICAgICA6ICdDb250aW51aXR5IHJlcXVpcmVzIGxpbSBmKHgpID0gZihjKS4gQ29tcGFyZSB0aGUgbGltaXQgaGVpZ2h0IHRvIHRoZSBkZWZpbmVkIGJvbHQgZihjKS4nXG4gICAgICApO1xuICAgIH1cblxuICAgIGlmIChlcnJvcnMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5hdHRlbXB0c09uTGV2ZWwrKztcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUVycm9yKCk7XG4gICAgICB0aGlzLmVsUmVwb3J0RmVlZGJhY2sudGV4dENvbnRlbnQgPSBlcnJvcnNbMF07XG4gICAgICB0aGlzLmVsUmVwb3J0RmVlZGJhY2suY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ29rJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gU3VjY2VzcyFcbiAgICB0aGlzLmF1ZGlvLnBsYXlTdWNjZXNzKCk7XG4gICAgdGhpcy5zdHJlYWsrKztcbiAgICBjb25zdCBiYXNlUHRzID0gMjAwO1xuICAgIGNvbnN0IGFsZ2VicmFCb251cyA9IGx2bC5hbGdlYnJhVG9vbCAmJiB0aGlzLmFsZ2VicmFTb2x2ZWQgPyA1MCA6IDA7XG4gICAgY29uc3Qgc3VyZ2VCb251cyA9IGx2bC5oYXNBc3ltcHRvdGUgJiYgdGhpcy5zdXJnZUFjdGl2ZSA/IDUwIDogMDtcbiAgICBjb25zdCBhY2N1cmFjeUJvbnVzID0gdGhpcy5hdHRlbXB0c09uTGV2ZWwgPT09IDAgPyA1MCA6IDA7XG4gICAgY29uc3QgZWFybmVkID0gYmFzZVB0cyArIGFsZ2VicmFCb251cyArIHN1cmdlQm9udXMgKyBhY2N1cmFjeUJvbnVzO1xuICAgIHRoaXMuc2NvcmUgKz0gZWFybmVkO1xuICAgIHRoaXMuZWxTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcblxuICAgIHRoaXMuaW5zcGVjdENvbnNvbGUuY2xhc3NMaXN0LnJlbW92ZSgnbW9iaWxlLW9wZW4nKTtcblxuICAgIGlmICh0aGlzLmxldmVsSW5kZXggKyAxID49IEJSSURHRV9MRVZFTFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnNob3dHYW1lT3ZlcigpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdsZXZlbF9jb21wbGV0ZSc7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcGxldGUtZXllYnJvdycpIS50ZXh0Q29udGVudCA9IGAke2x2bC5zZWN0b3JDb2RlfSBDRVJUSUZJRURgO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLXRpdGxlJykhLnRleHRDb250ZW50ID0gbHZsLnRpdGxlLnRvVXBwZXJDYXNlKCk7XG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcGxldGUtc3VtbWFyeScpIS50ZXh0Q29udGVudCA9IGx2bC5zdWNjZXNzU3VtbWFyeTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1wb2ludHMnKSEudGV4dENvbnRlbnQgPSBgKyR7ZWFybmVkfSBQVFNgO1xuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLXRvdGFsJykhLnRleHRDb250ZW50ID0gYFRPVEFMOiAke3RoaXMuc2NvcmV9YDtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1sZXZlbCcpIS50ZXh0Q29udGVudCA9IGBORVhUOiBTRUNUT1IgMCR7dGhpcy5sZXZlbEluZGV4ICsgMn1gO1xuICAgICAgdGhpcy5jb21wbGV0ZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93R2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmaW5hbC1zY29yZS1jaGlwJykhLnRleHRDb250ZW50ID0gYEZJTkFMIFNDT1JFOiAke3RoaXMuc2NvcmV9YDtcbiAgICBjb25zdCByYW5rID0gdGhpcy5zY29yZSA+PSAxNTAwID8gJ1MtQ0xBU1MnIDogdGhpcy5zY29yZSA+PSAxMjAwID8gJ0EtQ0xBU1MnIDogJ0ItQ0xBU1MnO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmaW5hbC1yYW5rLWNoaXAnKSEudGV4dENvbnRlbnQgPSBgUkFOSzogJHtyYW5rfWA7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICBpZiAoIXBhZCkgY29udGludWU7XG4gICAgICBjb25zdCBheFggPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgICAgY29uc3QgYXhZID0gcGFkLmF4ZXNbMV0gPz8gMDtcbiAgICAgIGlmIChNYXRoLmFicyhheFgpID4gMC4yMikge1xuICAgICAgICB0aGlzLnRhcmdldExvZ0RlbHRhID0gTWF0aC5tYXgoLTUuMCwgTWF0aC5taW4oMC40MiwgdGhpcy50YXJnZXRMb2dEZWx0YSAtIGF4WCAqIDEuMTUgKiBkdCkpO1xuICAgICAgICB0aGlzLmF1dG9ab29tID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGlmIChNYXRoLmFicyhheFkpID4gMC4yMikge1xuICAgICAgICB0aGlzLmF1dG9ab29tID0gZmFsc2U7XG4gICAgICAgIHRoaXMudGFyZ2V0Wm9vbUZhY3RvciA9IE1hdGgubWF4KDAuNDUsIE1hdGgubWluKDI1MDAwMCwgdGhpcy50YXJnZXRab29tRmFjdG9yICogTWF0aC5leHAoLWF4WSAqIDEuNiAqIGR0KSkpO1xuICAgICAgfVxuICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkICYmIHRoaXMuY3VycmVudExldmVsLmhhc0FzeW1wdG90ZSAmJiAhdGhpcy5zdXJnZUFjdGl2ZSkge1xuICAgICAgICB0aGlzLmFjdGl2YXRlUmVjaXByb2NhbFN1cmdlKCk7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCBkdCkpO1xuICAgIHRoaXMudGltZSArPSBjbGFtcGVkRHQ7XG5cbiAgICBjb25zdCBsdmwgPSB0aGlzLmN1cnJlbnRMZXZlbDtcblxuICAgIC8vIEdlbnRsZSBpZGxlIHNob3djYXNlIGFuaW1hdGlvbiBvbiB0aGUgdGl0bGUgc2NyZWVuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLmxvZ0RlbHRhID0gLTAuMzUgKyAwLjU1ICogTWF0aC5zaW4odGhpcy50aW1lICogMC42NSk7XG4gICAgICB0aGlzLnRhcmdldExvZ0RlbHRhID0gdGhpcy5sb2dEZWx0YTtcbiAgICAgIHRoaXMuem9vbUZhY3RvciA9IE1hdGgubWF4KDEsIDAuNyAvIHRoaXMuZGVsdGEpO1xuICAgICAgdGhpcy50YXJnZXRab29tRmFjdG9yID0gdGhpcy56b29tRmFjdG9yO1xuICAgICAgdGhpcy5wdXNoVHJhaWxTYW1wbGVzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIHRoaXMucG9sbEdhbWVwYWQoY2xhbXBlZER0KTtcblxuICAgIC8vIEtleWJvYXJkICYgYnV0dG9uIGFwcHJvYWNoIGNvbnRyb2xcbiAgICBjb25zdCBtb3ZpbmdJbiA9IHRoaXMuaG9sZEluIHx8IHRoaXMua2V5cy5oYXMoJ0tleUQnKSB8fCB0aGlzLmtleXMuaGFzKCdBcnJvd1JpZ2h0Jyk7XG4gICAgY29uc3QgbW92aW5nT3V0ID0gdGhpcy5ob2xkT3V0IHx8IHRoaXMua2V5cy5oYXMoJ0tleUEnKSB8fCB0aGlzLmtleXMuaGFzKCdBcnJvd0xlZnQnKTtcbiAgICBjb25zdCBhcHByb2FjaFJhdGUgPSAxLjE1OyAvLyBkZWNhZGVzIHBlciBzZWNvbmRcblxuICAgIGlmIChtb3ZpbmdJbikge1xuICAgICAgdGhpcy50YXJnZXRMb2dEZWx0YSA9IE1hdGgubWF4KC01LjAsIHRoaXMudGFyZ2V0TG9nRGVsdGEgLSBhcHByb2FjaFJhdGUgKiBjbGFtcGVkRHQpO1xuICAgIH1cbiAgICBpZiAobW92aW5nT3V0KSB7XG4gICAgICB0aGlzLnRhcmdldExvZ0RlbHRhID0gTWF0aC5taW4oMC40MiwgdGhpcy50YXJnZXRMb2dEZWx0YSArIGFwcHJvYWNoUmF0ZSAqIGNsYW1wZWREdCk7XG4gICAgfVxuXG4gICAgLy8gTWFudWFsIHpvb20gY29udHJvbFxuICAgIGNvbnN0IHpJbiA9IHRoaXMuaG9sZFpvb21JbiB8fCB0aGlzLmtleXMuaGFzKCdLZXlXJykgfHwgdGhpcy5rZXlzLmhhcygnQXJyb3dVcCcpIHx8IHRoaXMua2V5cy5oYXMoJ0VxdWFsJyk7XG4gICAgY29uc3Qgek91dCA9IHRoaXMuaG9sZFpvb21PdXQgfHwgdGhpcy5rZXlzLmhhcygnS2V5UycpIHx8IHRoaXMua2V5cy5oYXMoJ0Fycm93RG93bicpIHx8IHRoaXMua2V5cy5oYXMoJ01pbnVzJyk7XG4gICAgaWYgKHpJbikge1xuICAgICAgdGhpcy50YXJnZXRab29tRmFjdG9yID0gTWF0aC5taW4oMjUwMDAwLCB0aGlzLnRhcmdldFpvb21GYWN0b3IgKiBNYXRoLmV4cCgxLjggKiBjbGFtcGVkRHQpKTtcbiAgICB9XG4gICAgaWYgKHpPdXQpIHtcbiAgICAgIHRoaXMudGFyZ2V0Wm9vbUZhY3RvciA9IE1hdGgubWF4KDAuNDUsIHRoaXMudGFyZ2V0Wm9vbUZhY3RvciAqIE1hdGguZXhwKC0xLjggKiBjbGFtcGVkRHQpKTtcbiAgICB9XG5cbiAgICAvLyBTbW9vdGggaW50ZXJwb2xhdGlvbiBvZiBsb2dEZWx0YVxuICAgIGNvbnN0IHByZXZMb2dEZWx0YSA9IHRoaXMubG9nRGVsdGE7XG4gICAgdGhpcy5sb2dEZWx0YSArPSAodGhpcy50YXJnZXRMb2dEZWx0YSAtIHRoaXMubG9nRGVsdGEpICogTWF0aC5taW4oMSwgY2xhbXBlZER0ICogOSk7XG5cbiAgICAvLyBUcmlnZ2VyIHN1YnRsZSBzb25hciBwaW5nIHdoZW4gY3Jvc3NpbmcgYSBuZXcgZGVjaW1hbCBwcmVjaXNpb24gdGllciAoMC4xLCAwLjAxLCAwLjAwMSwgLi4uKVxuICAgIGNvbnN0IHRpZXIgPSBNYXRoLm1heCgwLCBNYXRoLmZsb29yKC10aGlzLmxvZ0RlbHRhICsgMC4wNSkpO1xuICAgIGlmICh0aWVyID4gdGhpcy5sYXN0UHJlY2lzaW9uVGllcikge1xuICAgICAgdGhpcy5sYXN0UHJlY2lzaW9uVGllciA9IHRpZXI7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlEcm9uZVB1bHNlKHRpZXIpO1xuICAgIH0gZWxzZSBpZiAodGllciA8IHRoaXMubGFzdFByZWNpc2lvblRpZXIpIHtcbiAgICAgIHRoaXMubGFzdFByZWNpc2lvblRpZXIgPSB0aWVyO1xuICAgIH1cblxuICAgIC8vIEF1dG8tZm9sbG93IHpvb20ga2VlcHMgdGhlIHR3byBkcm9uZXMgZnJhbWVkIGNsZWFubHkgaW5zaWRlIHRoZSBpbmZpbml0ZS16b29tIGxlbnNcbiAgICBpZiAodGhpcy5hdXRvWm9vbSkge1xuICAgICAgY29uc3QgZGVzaXJlZFhTcGFuID0gTWF0aC5tYXgobHZsLmRlZmF1bHRWaWV3LnhTcGFuIC8gMTgwMDAwLCB0aGlzLmRlbHRhICogNi40KTtcbiAgICAgIGNvbnN0IGRlc2lyZWRab29tID0gTWF0aC5tYXgoMS4wLCBNYXRoLm1pbigxODAwMDAsIGx2bC5kZWZhdWx0Vmlldy54U3BhbiAvIGRlc2lyZWRYU3BhbikpO1xuICAgICAgdGhpcy50YXJnZXRab29tRmFjdG9yID0gZGVzaXJlZFpvb207XG4gICAgfVxuICAgIC8vIFNtb290aCBsb2dhcml0aG1pYyB6b29tIGludGVycG9sYXRpb25cbiAgICBjb25zdCBsb2daID0gTWF0aC5sb2codGhpcy56b29tRmFjdG9yKTtcbiAgICBjb25zdCB0YXJnZXRMb2daID0gTWF0aC5sb2coTWF0aC5tYXgoMC40NSwgdGhpcy50YXJnZXRab29tRmFjdG9yKSk7XG4gICAgdGhpcy56b29tRmFjdG9yID0gTWF0aC5leHAobG9nWiArICh0YXJnZXRMb2daIC0gbG9nWikgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiA3LjUpKTtcblxuICAgIC8vIFNtb290aGx5IHRyYWNrIHlDZW50ZXIgdG93YXJkIG1pZHBvaW50IG9mIGRyb25lcyBmb3IgZmluaXRlIGxpbWl0c1xuICAgIGNvbnN0IHhMID0gbHZsLmMgLSB0aGlzLmRlbHRhO1xuICAgIGNvbnN0IHhSID0gbHZsLmMgKyB0aGlzLmRlbHRhO1xuICAgIGNvbnN0IHlMID0gbHZsLmV2YWx1YXRlKHhMKTtcbiAgICBjb25zdCB5UiA9IGx2bC5ldmFsdWF0ZSh4Uik7XG4gICAgaWYgKCFsdmwuaGFzQXN5bXB0b3RlICYmICFsdmwuaGFzT3NjaWxsYXRpb24gJiYgTnVtYmVyLmlzRmluaXRlKHlMKSAmJiBOdW1iZXIuaXNGaW5pdGUoeVIpKSB7XG4gICAgICBjb25zdCB0YXJnZXRZID0gKHlMICsgeVIpICogMC41O1xuICAgICAgdGhpcy55Q2VudGVyICs9ICh0YXJnZXRZIC0gdGhpcy55Q2VudGVyKSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDQuNSk7XG4gICAgfVxuXG4gICAgLy8gQXN5bXB0b3RlIGVuZXJneSBhbGFybSB0cmlnZ2VyXG4gICAgaWYgKGx2bC5oYXNBc3ltcHRvdGUpIHtcbiAgICAgIGNvbnN0IG1hZyA9IE1hdGgubWF4KE1hdGguYWJzKHlMKSwgTWF0aC5hYnMoeVIpKTtcbiAgICAgIGlmIChtYWcgPiA0LjUgJiYgIXRoaXMuc3VyZ2VBY3RpdmUpIHtcbiAgICAgICAgaWYgKCF0aGlzLmFsYXJtQWN0aXZlKSB7XG4gICAgICAgICAgdGhpcy5hbGFybUFjdGl2ZSA9IHRydWU7XG4gICAgICAgICAgdGhpcy5lbEFsYXJtQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicsICdzdGFiaWxpemVkJyk7XG4gICAgICAgICAgdGhpcy5lbEFsYXJtVGV4dC50ZXh0Q29udGVudCA9ICdBU1lNUFRPVEUgRU5FUkdZIFNVUkdFISB8Zih4KXwgXHUyMTkyIFx1MjIxRSc7XG4gICAgICAgICAgdGhpcy5idG5TdXJnZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlBbGFybSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnN1cmdlQWN0aXZlKSB7XG4gICAgICAgIHRoaXMuYWxhcm1BY3RpdmUgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoTWF0aC5hYnModGhpcy5sb2dEZWx0YSAtIHByZXZMb2dEZWx0YSkgPiAwLjAwMDUgfHwgdGhpcy5sZWZ0VHJhaWwubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnB1c2hUcmFpbFNhbXBsZXMoKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVRlbGVtZXRyeURPTSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwdXNoVHJhaWxTYW1wbGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIGNvbnN0IHhMID0gbHZsLmMgLSB0aGlzLmRlbHRhO1xuICAgIGNvbnN0IHhSID0gbHZsLmMgKyB0aGlzLmRlbHRhO1xuICAgIGNvbnN0IHlMID0gbHZsLmV2YWx1YXRlKHhMKTtcbiAgICBjb25zdCB5UiA9IGx2bC5ldmFsdWF0ZSh4Uik7XG5cbiAgICBpZiAoTnVtYmVyLmlzRmluaXRlKHlMKSkge1xuICAgICAgdGhpcy5sZWZ0VHJhaWwucHVzaCh7IHg6IHhMLCB5OiB5TCB9KTtcbiAgICAgIGlmICh0aGlzLmxlZnRUcmFpbC5sZW5ndGggPiA0OCkgdGhpcy5sZWZ0VHJhaWwuc2hpZnQoKTtcbiAgICB9XG4gICAgaWYgKE51bWJlci5pc0Zpbml0ZSh5UikpIHtcbiAgICAgIHRoaXMucmlnaHRUcmFpbC5wdXNoKHsgeDogeFIsIHk6IHlSIH0pO1xuICAgICAgaWYgKHRoaXMucmlnaHRUcmFpbC5sZW5ndGggPiA0OCkgdGhpcy5yaWdodFRyYWlsLnNoaWZ0KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUZWxlbWV0cnlET00oKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWw7XG4gICAgY29uc3QgZCA9IHRoaXMuZGVsdGE7XG4gICAgY29uc3QgeEwgPSBsdmwuYyAtIGQ7XG4gICAgY29uc3QgeFIgPSBsdmwuYyArIGQ7XG4gICAgY29uc3QgeUwgPSBsdmwuZXZhbHVhdGUoeEwpO1xuICAgIGNvbnN0IHlSID0gbHZsLmV2YWx1YXRlKHhSKTtcblxuICAgIGNvbnN0IHhEZWNpbWFscyA9IE1hdGgubWluKDYsIE1hdGgubWF4KDMsIE1hdGguY2VpbCgtdGhpcy5sb2dEZWx0YSkgKyAyKSk7XG4gICAgY29uc3QgZm10WCA9ICh2OiBudW1iZXIpID0+IHYudG9GaXhlZCh4RGVjaW1hbHMpO1xuICAgIGNvbnN0IGZtdFkgPSAodjogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAoIU51bWJlci5pc0Zpbml0ZSh2KSkgcmV0dXJuICdVTkRFRic7XG4gICAgICBpZiAoTWF0aC5hYnModikgPiA5OTk5KSByZXR1cm4gYCR7diA+IDAgPyAnKycgOiAnXHUyMjEyJ30ke01hdGguYWJzKHYpLnRvRXhwb25lbnRpYWwoMSl9YDtcbiAgICAgIHJldHVybiB2LnRvRml4ZWQoNCk7XG4gICAgfTtcblxuICAgIGNvbnN0IGV4dHJhTCA9IGx2bC5oYXNBc3ltcHRvdGUgJiYgdGhpcy5zdXJnZUFjdGl2ZSA/IGA8YnI+MS9mKHgpID0gJHsoMSAvIHlMKS50b0ZpeGVkKDQpfWAgOiAnJztcbiAgICBjb25zdCBleHRyYVIgPSBsdmwuaGFzQXN5bXB0b3RlICYmIHRoaXMuc3VyZ2VBY3RpdmUgPyBgPGJyPjEvZih4KSA9ICR7KDEgLyB5UikudG9GaXhlZCg0KX1gIDogJyc7XG5cbiAgICB0aGlzLmVsUmVhZG91dExlZnQuaW5uZXJIVE1MID0gYHggPSAke2ZtdFgoeEwpfTxicj5mKHgpID0gJHtmbXRZKHlMKX0ke2V4dHJhTH1gO1xuICAgIHRoaXMuZWxSZWFkb3V0UmlnaHQuaW5uZXJIVE1MID0gYHggPSAke2ZtdFgoeFIpfTxicj5mKHgpID0gJHtmbXRZKHlSKX0ke2V4dHJhUn1gO1xuXG4gICAgdGhpcy5lbERlbHRhLnRleHRDb250ZW50ID0gZCA8IDAuMDAxID8gZC50b0V4cG9uZW50aWFsKDEpIDogZm9ybWF0Q29vcmQoZCwgZCAqIDAuMSk7XG4gICAgdGhpcy5lbFpvb20udGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy56b29tRmFjdG9yID49IDEwMDBcbiAgICAgICAgPyBgJHsodGhpcy56b29tRmFjdG9yIC8gMTAwMCkudG9GaXhlZCgxKX1rXHUwMEQ3YFxuICAgICAgICA6IGAke3RoaXMuem9vbUZhY3Rvci50b0ZpeGVkKDEpfVx1MDBEN2A7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZyYW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IHJpZ2h0SW5zZXRQeCA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgd2luZG93LmlubmVyV2lkdGggPiA4NjAgPyAzMzYgOiAwO1xuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHtcbiAgICAgIGxldmVsOiB0aGlzLmN1cnJlbnRMZXZlbCxcbiAgICAgIHRpbWU6IHRoaXMudGltZSxcbiAgICAgIGRlbHRhOiB0aGlzLmRlbHRhLFxuICAgICAgem9vbUZhY3RvcjogdGhpcy56b29tRmFjdG9yLFxuICAgICAgeUNlbnRlcjogdGhpcy55Q2VudGVyLFxuICAgICAgc3VyZ2VBY3RpdmU6IHRoaXMuc3VyZ2VBY3RpdmUsXG4gICAgICBhbGFybUFjdGl2ZTogdGhpcy5hbGFybUFjdGl2ZSxcbiAgICAgIGFsZ2VicmFTb2x2ZWQ6IHRoaXMuYWxnZWJyYVNvbHZlZCxcbiAgICAgIGxlZnRUcmFpbDogdGhpcy5sZWZ0VHJhaWwsXG4gICAgICByaWdodFRyYWlsOiB0aGlzLnJpZ2h0VHJhaWwsXG4gICAgICByaWdodEluc2V0UHgsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGxvb3AodHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gKHRzIC0gdGhpcy5sYXN0VHMpIC8gMTAwMDtcbiAgICB0aGlzLmxhc3RUcyA9IHRzO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKChuZXh0KSA9PiB0aGlzLmxvb3AobmV4dCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWw7XG4gICAgY29uc3QgZCA9IHRoaXMuZGVsdGE7XG4gICAgY29uc3QgeEwgPSBsdmwuYyAtIGQ7XG4gICAgY29uc3QgeFIgPSBsdmwuYyArIGQ7XG4gICAgY29uc3QgeUwgPSBsdmwuZXZhbHVhdGUoeEwpO1xuICAgIGNvbnN0IHlSID0gbHZsLmV2YWx1YXRlKHhSKTtcblxuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgbGV2ZWxJbmRleDogdGhpcy5sZXZlbEluZGV4LFxuICAgICAgdG90YWxMZXZlbHM6IEJSSURHRV9MRVZFTFMubGVuZ3RoLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBsb2dEZWx0YTogdGhpcy5sb2dEZWx0YSxcbiAgICAgIGRlbHRhOiBkLFxuICAgICAgem9vbUxldmVsOiB0aGlzLnpvb21GYWN0b3IsXG4gICAgICBzdXJnZUFjdGl2ZTogdGhpcy5zdXJnZUFjdGl2ZSxcbiAgICAgIGFsYXJtQWN0aXZlOiB0aGlzLmFsYXJtQWN0aXZlLFxuICAgICAgYWxnZWJyYVNvbHZlZDogdGhpcy5hbGdlYnJhU29sdmVkLFxuICAgICAgbGVmdERyb25lOiB7IHg6IHhMLCB5OiB5TCwgdmFsaWQ6IE51bWJlci5pc0Zpbml0ZSh5TCkgfSxcbiAgICAgIHJpZ2h0RHJvbmU6IHsgeDogeFIsIHk6IHlSLCB2YWxpZDogTnVtYmVyLmlzRmluaXRlKHlSKSB9LFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IHhMLFxuICAgICAgICB5OiBOdW1iZXIuaXNGaW5pdGUoeUwpID8geUwgOiAwLFxuICAgICAgICBkZWx0YTogZCxcbiAgICAgICAgem9vbTogdGhpcy56b29tRmFjdG9yLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuc3RlcFNpbXVsYXRpb24oc3RlcER0KTtcbiAgICAgICAgfVxuICAgICAgICBzZWxmLnJlbmRlckZyYW1lKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc2VsZWN0TGV2ZWwoaW5kZXg6IG51bWJlcikge1xuICAgICAgICBzZWxmLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgc2VsZi5jb21wbGV0ZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHNlbGYuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICBzZWxmLmh1ZExheWVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICBzZWxmLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgICAgc2VsZi5sb2FkTGV2ZWwoaW5kZXgsIHRydWUpO1xuICAgICAgICBzZWxmLnJlbmRlckZyYW1lKCk7XG4gICAgICB9LFxuICAgICAgc2V0QXBwcm9hY2gobG9nRGVsdGE6IG51bWJlcikge1xuICAgICAgICBzZWxmLnRhcmdldExvZ0RlbHRhID0gTWF0aC5tYXgoLTUuMCwgTWF0aC5taW4oMC40MiwgbG9nRGVsdGEpKTtcbiAgICAgICAgc2VsZi5sb2dEZWx0YSA9IHNlbGYudGFyZ2V0TG9nRGVsdGE7XG4gICAgICAgIHNlbGYuc3RlcFNpbXVsYXRpb24oMC4wMTYpO1xuICAgICAgICBzZWxmLnJlbmRlckZyYW1lKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxud2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCAoKSA9PiB7XG4gIG5ldyBMaW1pdEJyaWRnZUdhbWUoKTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUFFTyxNQUFNLGdCQUErQjtBQUFBLElBQzFDO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixZQUFZO0FBQUEsTUFDWixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixnQkFBZ0I7QUFBQSxNQUNoQixTQUFTO0FBQUEsTUFDVCxHQUFHO0FBQUEsTUFDSCxVQUFVLENBQUMsTUFBYztBQUN2QixZQUFJLEtBQUssSUFBSSxJQUFJLENBQUMsSUFBSSxNQUFPLFFBQU87QUFDcEMsZ0JBQVEsSUFBSSxJQUFJLE1BQU0sSUFBSTtBQUFBLE1BQzVCO0FBQUEsTUFDQSxZQUFZO0FBQUEsTUFDWixXQUFXO0FBQUEsTUFDWCxZQUFZO0FBQUEsTUFDWixjQUFjO0FBQUEsTUFDZCxjQUFjLENBQUMsS0FBSyxLQUFLLEtBQUssS0FBSztBQUFBLE1BQ25DLGFBQWE7QUFBQSxNQUNiLG1CQUFtQjtBQUFBLE1BQ25CLGFBQWE7QUFBQSxRQUNYLFFBQVE7QUFBQSxRQUNSLG9CQUFvQjtBQUFBLFFBQ3BCLFNBQVM7QUFBQSxVQUNQO0FBQUEsWUFDRSxJQUFJO0FBQUEsWUFDSixPQUFPO0FBQUEsWUFDUCxZQUFZO0FBQUEsWUFDWixXQUFXO0FBQUEsWUFDWCxVQUFVO0FBQUEsVUFDWjtBQUFBLFVBQ0E7QUFBQSxZQUNFLElBQUk7QUFBQSxZQUNKLE9BQU87QUFBQSxZQUNQLFlBQVk7QUFBQSxZQUNaLFdBQVc7QUFBQSxZQUNYLFVBQVU7QUFBQSxVQUNaO0FBQUEsVUFDQTtBQUFBLFlBQ0UsSUFBSTtBQUFBLFlBQ0osT0FBTztBQUFBLFlBQ1AsWUFBWTtBQUFBLFlBQ1osV0FBVztBQUFBLFlBQ1gsVUFBVTtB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
