(() => {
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

  // src/deskCanvas.ts
  var DeskCanvas = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    bgImg = null;
    mugImg = null;
    stampImg = null;
    steamPuffs = [];
    steamSpawnAccum = 0;
    dustMotes = [];
    sparks = [];
    stampPulse = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not acquire 2D context for desk canvas");
      }
      this.ctx = context;
      this.loadImage("assets/backgrounds/desk_surface.png").then((img) => {
        this.bgImg = img;
      });
      this.loadImage("assets/sprites/coffee_mug.png").then((img) => {
        this.mugImg = img;
      });
      this.loadImage("assets/sprites/rubber_stamp.png").then((img) => {
        this.stampImg = img;
      });
      this.resize();
      this.seedDustMotes();
    }
    loadImage(src) {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });
    }
    seedDustMotes() {
      this.dustMotes = [];
      for (let i = 0; i < 18; i++) {
        this.dustMotes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: 4 + Math.random() * 6,
          vy: 1.5 + Math.random() * 3.5,
          r: 1.1 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(320, Math.round(rect.width || window.innerWidth));
      this.height = Math.max(240, Math.round(rect.height || window.innerHeight));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    triggerApprovalBurst(normX = 0.68, normY = 0.56) {
      this.stampPulse = 1;
      const cx = this.width * normX;
      const cy = this.height * normY;
      const palette = ["#2d7a4f", "#3ea36a", "#d8a648", "#f2e6cf", "#6bbf8e"];
      for (let i = 0; i < 28; i++) {
        const angle = Math.PI * 2 * i / 28 + (Math.random() - 0.5) * 0.25;
        const speed = 75 + Math.random() * 165;
        this.sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          size: 3 + Math.random() * 4.5,
          color: palette[i % palette.length],
          age: 0,
          life: 0.75 + Math.random() * 0.45,
          rotation: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 8
        });
      }
    }
    getMugPosition() {
      const compact = this.width < 920 || this.height < 520;
      const size = compact ? 74 : 112;
      return {
        x: compact ? 44 : 74,
        y: this.height - (compact ? 40 : 66),
        size
      };
    }
    getStampPosition() {
      const compact = this.width < 920 || this.height < 520;
      const size = compact ? 74 : 108;
      return {
        x: this.width - (compact ? 48 : 78),
        y: this.height - (compact ? 38 : 64),
        size
      };
    }
    step(dt) {
      const clamped = Math.min(dt, 0.05);
      this.time += clamped;
      if (this.stampPulse > 0) {
        this.stampPulse = Math.max(0, this.stampPulse - clamped * 2.4);
      }
      this.steamSpawnAccum += clamped;
      if (this.steamSpawnAccum >= 0.34) {
        this.steamSpawnAccum = 0;
        const mug = this.getMugPosition();
        if (this.steamPuffs.length < 16) {
          this.steamPuffs.push({
            x: mug.x - 4 + (Math.random() - 0.5) * 18,
            y: mug.y - 6 + (Math.random() - 0.5) * 10,
            vx: 4 + Math.random() * 7,
            vy: -16 - Math.random() * 14,
            radius: 9 + Math.random() * 8,
            alpha: 0.22 + Math.random() * 0.1,
            age: 0,
            life: 2.3 + Math.random() * 1.1
          });
        }
      }
      for (let i = this.steamPuffs.length - 1; i >= 0; i--) {
        const p = this.steamPuffs[i];
        p.age += clamped;
        p.x += (p.vx + Math.sin(this.time * 1.8 + p.age * 2.5) * 6) * clamped;
        p.y += p.vy * clamped;
        p.radius += clamped * 7;
        if (p.age >= p.life) {
          this.steamPuffs.splice(i, 1);
        }
      }
      for (const m of this.dustMotes) {
        m.x += m.vx * clamped;
        m.y += (m.vy + Math.sin(this.time * 0.9 + m.phase) * 2) * clamped;
        if (m.x > this.width + 12) m.x = -12;
        if (m.y > this.height + 12) m.y = -12;
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.age += clamped;
        s.x += s.vx * clamped;
        s.y += s.vy * clamped;
        s.vy += 190 * clamped;
        s.vx *= 0.98;
        s.rotation += s.vRot * clamped;
        if (s.age >= s.life) {
          this.sparks.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.fillStyle = "#5c402c";
      ctx.fillRect(0, 0, w, h);
      if (this.bgImg && this.bgImg.naturalWidth > 0) {
        const iw = this.bgImg.naturalWidth;
        const ih = this.bgImg.naturalHeight;
        const scale = Math.max(w / iw, h / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = (w - dw) * 0.5;
        const dy = (h - dh) * 0.5;
        ctx.drawImage(this.bgImg, dx, dy, dw, dh);
      }
      const sunGrad = ctx.createRadialGradient(w * 0.08, h * 0.06, 20, w * 0.25, h * 0.22, w * 0.72);
      sunGrad.addColorStop(0, "rgba(255, 238, 202, 0.16)");
      sunGrad.addColorStop(0.5, "rgba(255, 224, 172, 0.04)");
      sunGrad.addColorStop(1, "rgba(26, 17, 10, 0.14)");
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, w, h);
      const mug = this.getMugPosition();
      if (this.mugImg && this.mugImg.naturalWidth > 0) {
        ctx.save();
        ctx.shadowColor = "rgba(18, 10, 4, 0.38)";
        ctx.shadowBlur = 16;
        ctx.shadowOffsetX = 6;
        ctx.shadowOffsetY = 8;
        ctx.drawImage(this.mugImg, mug.x - mug.size / 2, mug.y - mug.size / 2, mug.size, mug.size);
        ctx.restore();
      }
      for (const p of this.steamPuffs) {
        const t = p.age / p.life;
        const a = p.alpha * Math.sin(t * Math.PI);
        const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.radius);
        g.addColorStop(0, `rgba(255, 249, 238, ${a.toFixed(3)})`);
        g.addColorStop(1, "rgba(255, 249, 238, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      const stamp = this.getStampPosition();
      if (this.stampImg && this.stampImg.naturalWidth > 0) {
        ctx.save();
        const bounce = 1 + Math.sin(this.stampPulse * Math.PI) * 0.12;
        ctx.translate(stamp.x, stamp.y);
        ctx.scale(bounce, bounce);
        ctx.shadowColor = "rgba(18, 10, 4, 0.35)";
        ctx.shadowBlur = 14;
        ctx.shadowOffsetX = 4;
        ctx.shadowOffsetY = 7;
        ctx.drawImage(this.stampImg, -stamp.size / 2, -stamp.size / 2, stamp.size, stamp.size);
        ctx.restore();
      }
      for (const m of this.dustMotes) {
        const flicker = 0.25 + 0.2 * Math.sin(this.time * 1.4 + m.phase);
        ctx.fillStyle = `rgba(255, 243, 214, ${flicker.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const s of this.sparks) {
        const alpha = Math.max(0, 1 - s.age / s.life);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rotation);
        ctx.fillStyle = s.color;
        ctx.fillRect(-s.size / 2, -s.size / 2, s.size, s.size * 0.65);
        ctx.restore();
      }
    }
  };

  // src/scenarios.ts
  function val(placements, tokensById, slotId) {
    const tid = placements[slotId];
    return tid ? tokensById[tid] ?? null : null;
  }
  var SCENARIOS = [
    {
      id: "coffee-breakeven",
      numberLabel: "CASE 01",
      shortName: "01 Coffee",
      department: "ROASTERY POP-UP \xB7 BREAK-EVEN",
      title: "Break-Even Coffee Sales",
      category: "rate",
      categoryLabel: "Cost & Revenue Model",
      objective: "Balance Total Cost against Total Revenue to find the break-even cup volume (x).",
      sentences: [
        {
          id: "c1-s1",
          segments: [
            { text: "Running the Saturday sidewalk espresso cart requires " },
            { tokenId: "c1-fixed" },
            { text: " for the market permit and generator fuel." }
          ],
          verificationProof: "Fixed overhead confirmed: $120.00"
        },
        {
          id: "c1-s2",
          segments: [
            { text: "Each specialty latte uses " },
            { tokenId: "c1-unit" },
            { text: " in espresso beans, oat milk, and compostable cups." }
          ],
          verificationProof: "40 cups \xD7 $1.50/cup = $60.00 variable cost"
        },
        {
          id: "c1-s3",
          segments: [
            { text: "Customers pay " },
            { tokenId: "c1-price" },
            { text: " at the window. Solve for " },
            { tokenId: "c1-x" },
            { text: " where total cost equals total revenue." }
          ],
          verificationProof: "40 cups \xD7 $4.50/cup = $180.00 revenue (= $120 + $60)"
        }
      ],
      tokens: [
        {
          id: "c1-fixed",
          inlineText: "$120 fixed",
          chipLabel: "$120",
          unit: "fixed $",
          numericValue: 120,
          role: "fixed",
          sentenceId: "c1-s1"
        },
        {
          id: "c1-unit",
          inlineText: "$1.50 / cup",
          chipLabel: "$1.50",
          unit: "$/cup cost",
          numericValue: 1.5,
          role: "unit_rate",
          sentenceId: "c1-s2"
        },
        {
          id: "c1-price",
          inlineText: "$4.50 / cup",
          chipLabel: "$4.50",
          unit: "$/cup sale",
          numericValue: 4.5,
          role: "sale_rate",
          sentenceId: "c1-s3"
        },
        {
          id: "c1-x",
          inlineText: "x cups",
          chipLabel: "x",
          unit: "cups",
          numericValue: null,
          symbol: "x",
          role: "unknown",
          sentenceId: "c1-s3"
        }
      ],
      slots: [
        {
          id: "fixed_cost",
          label: "Fixed Cost",
          unitHint: "$",
          acceptedTokenIds: ["c1-fixed"],
          mismatchHints: {
            "c1-unit": "Check units: $1.50/cup is a per-cup variable rate, not a one-time fixed cost.",
            "c1-price": "Check units: $4.50/cup is the selling price per cup, not a fixed overhead.",
            "c1-x": "Fixed cost must be a dollar amount ($), not the unknown cup count."
          },
          defaultMismatchHint: "Place the one-time fixed dollar overhead in the Fixed Cost slot."
        },
        {
          id: "unit_cost",
          label: "Unit Cost",
          unitHint: "$/cup",
          acceptedTokenIds: ["c1-unit"],
          mismatchHints: {
            "c1-fixed": "Check units: fixed cost ($120) should not multiply by cups.",
            "c1-price": "$4.50/cup is revenue collected from customers\u2014put the ingredient cost here.",
            "c1-x": "Unit cost should be a dollar rate per cup ($/cup), not the cup count."
          },
          defaultMismatchHint: "Place the ingredient cost per cup ($/cup) in the Unit Cost slot."
        },
        {
          id: "sale_price",
          label: "Selling Price",
          unitHint: "$/cup",
          acceptedTokenIds: ["c1-price"],
          mismatchHints: {
            "c1-fixed": "Revenue per cup needs a $/cup rate, not the fixed market permit.",
            "c1-unit": "$1.50/cup is your brewing expense\u2014revenue uses the customer price.",
            "c1-x": "Place the customer price per cup ($/cup) before the \xD7 volume multiplier."
          },
          defaultMismatchHint: "Place the customer selling price ($/cup) on the Revenue side."
        },
        {
          id: "volume_x",
          label: "Break-Even Vol",
          unitHint: "cups",
          acceptedTokenIds: ["c1-x"],
          mismatchHints: {
            "c1-fixed": "The multiplier on the revenue side must be the unknown volume in cups.",
            "c1-unit": "Check units: multiplying $/cup by $/cup does not produce dollars.",
            "c1-price": "You already have a price rate\u2014multiply by the unknown volume (x cups)."
          },
          defaultMismatchHint: "Multiply Selling Price by the unknown cup volume (x cups)."
        }
      ],
      lhsParts: [
        { kind: "slot", slotId: "fixed_cost" },
        { kind: "op", text: "+" },
        { kind: "slot", slotId: "unit_cost" },
        { kind: "op", text: "\xD7" },
        { kind: "var", text: "x" }
      ],
      rhsParts: [
        { kind: "slot", slotId: "sale_price" },
        { kind: "op", text: "\xD7" },
        { kind: "slot", slotId: "volume_x" }
      ],
      solution: {
        variableLabel: "Break-Even Volume",
        solvedValueText: "x = 40 cups",
        equationExpanded: "$120 + $1.50(40) = $4.50(40)",
        lhsNumericLabel: "$180.00 Cost",
        rhsNumericLabel: "$180.00 Revenue",
        decisionNote: "Commit funds: selling 40 lattes covers all permit & ingredient costs."
      },
      evaluateBalance: (placements, tokensById) => {
        const f = val(placements, tokensById, "fixed_cost");
        const u = val(placements, tokensById, "unit_cost");
        const p = val(placements, tokensById, "sale_price");
        const v = val(placements, tokensById, "volume_x");
        const lhsVal = (f?.numericValue ?? 0) + (u?.numericValue ?? 0) * 40;
        const rhsVal = (p?.numericValue ?? 0) * (v?.symbol === "x" ? 40 : v?.numericValue ?? 0);
        const diff = rhsVal - lhsVal;
        const tilt = Math.max(-1, Math.min(1, diff / 180));
        return {
          lhsLabel: f || u ? `$${lhsVal.toFixed(0)} Cost` : "Total Cost",
          rhsLabel: p || v ? `$${rhsVal.toFixed(0)} Rev` : "Total Revenue",
          tilt
        };
      }
    },
    {
      id: "pipe-work-rate",
      numberLabel: "CASE 02",
      shortName: "02 Pipes",
      department: "BREWERY TANK ROOM \xB7 WORK RATE",
      title: "Combined Pipe-Fill Work Rates",
      category: "work",
      categoryLabel: "Combined Work Model",
      objective: "Sum both hourly fill rates and multiply by time (t) to complete 1 full cold-brew tank.",
      sentences: [
        {
          id: "c2-s1",
          segments: [
            { text: "The main brass inlet fills the reserve tank alone in 6 hours, a rate of " },
            { tokenId: "c2-rateA" },
            { text: "." }
          ],
          verificationProof: "Main inlet in 2 hrs: 2 \xD7 (1/6) = 1/3 of tank"
        },
        {
          id: "c2-s2",
          segments: [
            { text: "An auxiliary filter line fills the same tank alone in 3 hours, adding " },
            { tokenId: "c2-rateB" },
            { text: "." }
          ],
          verificationProof: "Auxiliary line in 2 hrs: 2 \xD7 (1/3) = 2/3 of tank"
        },
        {
          id: "c2-s3",
          segments: [
            { text: "Opening both valves together for " },
            { tokenId: "c2-time" },
            { text: " fills exactly " },
            { tokenId: "c2-job" },
            { text: "." }
          ],
          verificationProof: "Combined output: 1/3 + 2/3 = 1 full tank in 2 hrs"
        }
      ],
      tokens: [
        {
          id: "c2-rateA",
          inlineText: "1/6 tank/hr",
          chipLabel: "1/6",
          unit: "tank/hr",
          numericValue: 1 / 6,
          role: "work_rate",
          sentenceId: "c2-s1"
        },
        {
          id: "c2-rateB",
          inlineText: "1/3 tank/hr",
          chipLabel: "1/3",
          unit: "tank/hr",
          numericValue: 1 / 3,
          role: "work_rate",
          sentenceId: "c2-s2"
        },
        {
          id: "c2-time",
          inlineText: "t hrs",
          chipLabel: "t",
          unit: "hrs",
          numericValue: null,
          symbol: "t",
          role: "time",
          sentenceId: "c2-s3"
        },
        {
          id: "c2-job",
          inlineText: "1 full tank",
          chipLabel: "1",
          unit: "full tank",
          numericValue: 1,
          role: "job",
          sentenceId: "c2-s3"
        }
      ],
      slots: [
        {
          id: "rate_a",
          label: "Pipe A Rate",
          unitHint: "tank/hr",
          acceptedTokenIds: ["c2-rateA", "c2-rateB"],
          commutativeGroup: "pipe-rates",
          mismatchHints: {
            "c2-time": "Check units: hours (t) multiply the combined rate rather than adding to it.",
            "c2-job": "1 full tank is the total completed job on the right side, not an hourly rate."
          },
          defaultMismatchHint: "Place an hourly fill rate (tank/hr) inside the combined rate sum."
        },
        {
          id: "rate_b",
          label: "Pipe B Rate",
          unitHint: "tank/hr",
          acceptedTokenIds: ["c2-rateA", "c2-rateB"],
          commutativeGroup: "pipe-rates",
          mismatchHints: {
            "c2-time": "Check units: hours (t) multiply the combined rate rather than adding to it.",
            "c2-job": "1 full tank is the target job volume, not an hourly pipe rate."
          },
          defaultMismatchHint: "Place the second pipe fill rate (tank/hr) here."
        },
        {
          id: "shared_time",
          label: "Elapsed Time",
          unitHint: "hrs",
          acceptedTokenIds: ["c2-time"],
          mismatchHints: {
            "c2-rateA": "You need time in hours (t hrs) to cancel /hr into total tanks filled.",
            "c2-rateB": "You need time in hours (t hrs) to cancel /hr into total tanks filled.",
            "c2-job": "1 full tank is the finished target, not the unknown fill time."
          },
          defaultMismatchHint: "Multiply the combined rate by the shared elapsed time (t hrs)."
        },
        {
          id: "total_job",
          label: "Target Job",
          unitHint: "tanks",
          acceptedTokenIds: ["c2-job"],
          mismatchHints: {
            "c2-rateA": "The right side represents the completed job (1 full tank), not an hourly rate.",
            "c2-rateB": "The right side represents the completed job (1 full tank), not an hourly rate.",
            "c2-time": "Time (t hrs) belongs on the left multiplying the combined fill rate."
          },
          defaultMismatchHint: "Set the right side equal to the completed job (1 full tank)."
        }
      ],
      lhsParts: [
        { kind: "op", text: "(" },
        { kind: "slot", slotId: "rate_a" },
        { kind: "op", text: "+" },
        { kind: "slot", slotId: "rate_b" },
        { kind: "op", text: ")" },
        { kind: "op", text: "\xD7" },
        { kind: "slot", slotId: "shared_time" }
      ],
      rhsParts: [{ kind: "slot", slotId: "total_job" }],
      solution: {
        variableLabel: "Combined Fill Time",
        solvedValueText: "t = 2 hours",
        equationExpanded: "(1/6 + 1/3) \xD7 2 = 1 tank",
        lhsNumericLabel: "1.00 Tank Filled",
        rhsNumericLabel: "1.00 Target Tank",
        decisionNote: "Schedule shift: reserve tank fills completely in 2.0 hours with both valves open."
      },
      evaluateBalance: (placements, tokensById) => {
        const a = val(placements, tokensById, "rate_a");
        const b = val(placements, tokensById, "rate_b");
        const t = val(placements, tokensById, "shared_time");
        const j = val(placements, tokensById, "total_job");
        const lhsVal = ((a?.numericValue ?? 0) + (b?.numericValue ?? 0)) * (t?.symbol === "t" ? 2 : t?.numericValue ?? 0);
        const rhsVal = j?.numericValue ?? 0;
        const diff = rhsVal - lhsVal;
        const tilt = Math.max(-1, Math.min(1, diff));
        return {
          lhsLabel: a || b || t ? `${lhsVal.toFixed(2)} Tank` : "Work Done",
          rhsLabel: j ? `${rhsVal.toFixed(2)} Target` : "Target Job",
          tilt
        };
      }
    },
    {
      id: "solution-mixture",
      numberLabel: "CASE 03",
      shortName: "03 Mixture",
      department: "BOTANICAL LAB \xB7 SOLUTION MIXTURE",
      title: "Botanical Concentrate Blend",
      category: "mixture",
      categoryLabel: "Concentration Model",
      objective: "Balance pure extract liters from the base and booster against the final 30% batch.",
      sentences: [
        {
          id: "c3-s1",
          segments: [
            { text: "The blending vat starts with " },
            { tokenId: "c3-volA" },
            { text: " of a mild " },
            { tokenId: "c3-concA" },
            { text: " botanical base." }
          ],
          verificationProof: "Base extract: 10 L \xD7 20% = 2.0 L pure botanical"
        },
        {
          id: "c3-s2",
          segments: [
            { text: "The chemist pours in x L of a stronger " },
            { tokenId: "c3-concB" },
            { text: " concentrate booster." }
          ],
          verificationProof: "Booster extract: 5 L \xD7 50% = 2.5 L pure botanical"
        },
        {
          id: "c3-s3",
          segments: [
            { text: "The finished (10 + x) L batch must test at exactly " },
            { tokenId: "c3-target" },
            { text: " before bottling." }
          ],
          verificationProof: "Final batch: 15 L \xD7 30% = 4.5 L (= 2.0 L + 2.5 L)"
        }
      ],
      tokens: [
        {
          id: "c3-volA",
          inlineText: "10 L",
          chipLabel: "10 L",
          unit: "base vol",
          numericValue: 10,
          role: "volume",
          sentenceId: "c3-s1"
        },
        {
          id: "c3-concA",
          inlineText: "20% base",
          chipLabel: "0.20",
          unit: "20% conc",
          numericValue: 0.2,
          role: "concentration",
          sentenceId: "c3-s1"
        },
        {
          id: "c3-concB",
          inlineText: "50% booster",
          chipLabel: "0.50",
          unit: "50% conc",
          numericValue: 0.5,
          role: "concentration",
          sentenceId: "c3-s2"
        },
        {
          id: "c3-target",
          inlineText: "30% target",
          chipLabel: "0.30",
          unit: "30% final",
          numericValue: 0.3,
          role: "concentration",
          sentenceId: "c3-s3"
        }
      ],
      slots: [
        {
          id: "base_vol",
          label: "Base Volume",
          unitHint: "L",
          acceptedTokenIds: ["c3-volA"],
          mismatchHints: {
            "c3-concA": "Check units: place the starting liter volume (10 L) before the base %.",
            "c3-concB": "Check units: a concentration % cannot replace the base volume in liters.",
            "c3-target": "Check units: 30% is the final batch concentration, not a liter volume."
          },
          defaultMismatchHint: "Place the starting base volume (10 L) here."
        },
        {
          id: "base_conc",
          label: "Base Conc.",
          unitHint: "%",
          acceptedTokenIds: ["c3-concA"],
          mismatchHints: {
            "c3-volA": "10 L is the volume\u2014multiply it by the 20% base concentration.",
            "c3-concB": "50% belongs to the booster (x L), not the 10 L base batch.",
            "c3-target": "30% is the target concentration of the combined (10 + x) L batch."
          },
          defaultMismatchHint: "Pair the 10 L base with its 20% concentration."
        },
        {
          id: "boost_conc",
          label: "Booster Conc.",
          unitHint: "%",
          acceptedTokenIds: ["c3-concB"],
          mismatchHints: {
            "c3-volA": "Check units: x L is already a volume\u2014multiply by the booster %.",
            "c3-concA": "20% is the base concentration; x L is the 50% booster.",
            "c3-target": "30% is the final target concentration, not the incoming booster."
          },
          defaultMismatchHint: "Multiply the added booster volume (x L) by 50%."
        },
        {
          id: "target_conc",
          label: "Target Conc.",
          unitHint: "%",
          acceptedTokenIds: ["c3-target"],
          mismatchHints: {
            "c3-volA": "Check units: (10 + x) L is already total volume\u2014multiply by the target %.",
            "c3-concA": "20% is the starting base; the finished batch must hit 30%.",
            "c3-concB": "50% is the raw booster; the finished blend targets 30%."
          },
          defaultMismatchHint: "Multiply total batch volume (10 + x) by the 30% target concentration."
        }
      ],
      lhsParts: [
        { kind: "slot", slotId: "base_vol" },
        { kind: "op", text: "\xD7" },
        { kind: "slot", slotId: "base_conc" },
        { kind: "op", text: "+" },
        { kind: "var", text: "x" },
        { kind: "op", text: "\xD7" },
        { kind: "slot", slotId: "boost_conc" }
      ],
      rhsParts: [
        { kind: "var", text: "(10 + x)" },
        { kind: "op", text: "\xD7" },
        { kind: "slot", slotId: "target_conc" }
      ],
      solution: {
        variableLabel: "Booster Required",
        solvedValueText: "x = 5 L booster",
        equationExpanded: "10(0.20) + 5(0.50) = 15(0.30)",
        lhsNumericLabel: "4.50 L Pure",
        rhsNumericLabel: "4.50 L Pure",
        decisionNote: "Approve batch: add 5 L of 50% booster to produce 15 L at exactly 30%."
      },
      evaluateBalance: (placements, tokensById) => {
        const vA = val(placements, tokensById, "base_vol");
        const cA = val(placements, tokensById, "base_conc");
        const cB = val(placements, tokensById, "boost_conc");
        const cT = val(placements, tokensById, "target_conc");
        const lhsVal = (vA?.numericValue ?? 0) * (cA?.numericValue ?? 0) + 5 * (cB?.numericValue ?? 0);
        const rhsVal = 15 * (cT?.numericValue ?? 0);
        const diff = rhsVal - lhsVal;
        const tilt = Math.max(-1, Math.min(1, diff / 4.5));
        return {
          lhsLabel: vA || cA || cB ? `${lhsVal.toFixed(1)} L Pure` : "Input Extract",
          rhsLabel: cT ? `${rhsVal.toFixed(1)} L Pure` : "Final Extract",
          tilt
        };
      }
    },
    {
      id: "fleet-budget",
      numberLabel: "CASE 04",
      shortName: "04 Fleet",
      department: "BAKERY LOGISTICS \xB7 BUDGET CAP",
      title: "Delivery Route Budget Cap",
      category: "budget",
      categoryLabel: "Linear Budget Model",
      objective: "Model fixed depot costs plus per-mile fuel against the weekly budget cap to find max miles (m).",
      sentences: [
        {
          id: "c4-s1",
          segments: [
            { text: "Weekly delivery operations are strictly capped at " },
            { tokenId: "c4-cap" },
            { text: " across all city routes." }
          ],
          verificationProof: "Total weekly spend equals the $460.00 cap"
        },
        {
          id: "c4-s2",
          segments: [
            { text: "Van insurance and depot parking require " },
            { tokenId: "c4-fixed" },
            { text: " every week before a single mile is driven." }
          ],
          verificationProof: "Fixed depot overhead confirmed: $160.00"
        },
        {
          id: "c4-s3",
          segments: [
            { text: "Fuel and wear average " },
            { tokenId: "c4-rate" },
            { text: " over " },
            { tokenId: "c4-miles" },
            { text: " of bread deliveries." }
          ],
          verificationProof: "400 miles \xD7 $0.75/mi = $300.00 ($160 + $300 = $460)"
        }
      ],
      tokens: [
        {
          id: "c4-cap",
          inlineText: "$460 cap",
          chipLabel: "$460",
          unit: "weekly cap",
          numericValue: 460,
          role: "cap",
          sentenceId: "c4-s1"
        },
        {
          id: "c4-fixed",
          inlineText: "$160 fixed",
          chipLabel: "$160",
          unit: "depot $",
          numericValue: 160,
          role: "fixed",
          sentenceId: "c4-s2"
        },
        {
          id: "c4-rate",
          inlineText: "$0.75 / mi",
          chipLabel: "$0.75",
          unit: "$/mile",
          numericValue: 0.75,
          role: "unit_rate",
          sentenceId: "c4-s3"
        },
        {
          id: "c4-miles",
          inlineText: "m miles",
          chipLabel: "m",
          unit: "miles",
          numericValue: null,
          symbol: "m",
          role: "unknown",
          sentenceId: "c4-s3"
        }
      ],
      slots: [
        {
          id: "depot_fixed",
          label: "Fixed Depot",
          unitHint: "$",
          acceptedTokenIds: ["c4-fixed"],
          mismatchHints: {
            "c4-cap": "$460 is the total weekly ceiling on the right side, not the depot fee.",
            "c4-rate": "Check units: $0.75/mile varies with distance, so it multiplies by miles.",
            "c4-miles": "Fixed depot overhead must be a flat dollar cost ($160)."
          },
          defaultMismatchHint: "Place the flat weekly depot & insurance fee ($160) here."
        },
        {
          id: "mile_rate",
          label: "Cost / Mile",
          unitHint: "$/mi",
          acceptedTokenIds: ["c4-rate"],
          mismatchHints: {
            "c4-fixed": "Check units: fixed depot cost ($160) does not multiply by miles.",
            "c4-cap": "Check units: the $460 budget cap belongs on the right side.",
            "c4-miles": "Place the per-mile fuel rate ($0.75/mi) before the distance multiplier."
          },
          defaultMismatchHint: "Place the per-mile fuel & maintenance rate ($0.75/mi) here."
        },
        {
          id: "route_miles",
          label: "Distance",
          unitHint: "miles",
          acceptedTokenIds: ["c4-miles"],
          mismatchHints: {
            "c4-fixed": "Check units: multiply $/mi by miles (m) so units cancel to dollars.",
            "c4-rate": "You already placed a $/mi rate\u2014multiply by unknown distance (m miles).",
            "c4-cap": "$460 is the total budget cap, not a distance in miles."
          },
          defaultMismatchHint: "Multiply the per-mile rate by the route distance (m miles)."
        },
        {
          id: "weekly_cap",
          label: "Weekly Cap",
          unitHint: "$ total",
          acceptedTokenIds: ["c4-cap"],
          mismatchHints: {
            "c4-fixed": "$160 is only the fixed depot share; total spend balances against $460.",
            "c4-rate": "The right side is the total dollar budget ($460), not a per-mile rate.",
            "c4-miles": "Distance (m miles) belongs on the left side multiplying $0.75/mi."
          },
          defaultMismatchHint: "Set the equation equal to the $460 weekly budget cap."
        }
      ],
      lhsParts: [
        { kind: "slot", slotId: "depot_fixed" },
        { kind: "op", text: "+" },
        { kind: "slot", slotId: "mile_rate" },
        { kind: "op", text: "\xD7" },
        { kind: "slot", slotId: "route_miles" }
      ],
      rhsParts: [{ kind: "slot", slotId: "weekly_cap" }],
      solution: {
        variableLabel: "Max Route Allowance",
        solvedValueText: "m = 400 miles",
        equationExpanded: "$160 + $0.75(400) = $460",
        lhsNumericLabel: "$460.00 Spend",
        rhsNumericLabel: "$460.00 Cap",
        decisionNote: "Approve dispatch: fleet can safely run up to 400 delivery miles this week."
      },
      evaluateBalance: (placements, tokensById) => {
        const f = val(placements, tokensById, "depot_fixed");
        const r = val(placements, tokensById, "mile_rate");
        const m = val(placements, tokensById, "route_miles");
        const c = val(placements, tokensById, "weekly_cap");
        const lhsVal = (f?.numericValue ?? 0) + (r?.numericValue ?? 0) * (m?.symbol === "m" ? 400 : m?.numericValue ?? 0);
        const rhsVal = c?.numericValue ?? 0;
        const diff = rhsVal - lhsVal;
        const tilt = Math.max(-1, Math.min(1, diff / 460));
        return {
          lhsLabel: f || r || m ? `$${lhsVal.toFixed(0)} Spend` : "Weekly Spend",
          rhsLabel: c ? `$${rhsVal.toFixed(0)} Cap` : "Budget Cap",
          tilt
        };
      }
    }
  ];

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val2 = await loadState(key, null);
    return typeof val2 === "boolean" ? val2 : null;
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

  // src/sound.ts
  var DeskAudio = class {
    audio;
    bgmLoaded = false;
    radioEnabled = true;
    radioPlaying = false;
    unlocked = false;
    constructor(initialRadioMuted = false) {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "ledger-logic-desk-mute",
        defaultSfxMinGapMs: 30
      });
      this.radioEnabled = !initialRadioMuted;
    }
    async initAndUnlock() {
      if (!this.unlocked) {
        await this.audio.unlock();
        this.unlocked = true;
      }
      if (!this.bgmLoaded) {
        try {
          const res = await this.audio.load({
            radio: "assets/audio/desk_radio_bgm.mp3"
          });
          this.bgmLoaded = res.loaded.includes("radio");
        } catch {
          this.bgmLoaded = false;
        }
      }
      if (this.radioEnabled && !this.radioPlaying && this.bgmLoaded) {
        this.audio.playBgm("radio", { loop: true, volume: 0.34, fadeMs: 600 });
        this.radioPlaying = true;
      }
    }
    isRadioPlaying() {
      return this.radioEnabled && this.radioPlaying && !this.audio.isMuted();
    }
    isRadioEnabled() {
      return this.radioEnabled;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    async toggleRadio() {
      await this.initAndUnlock();
      this.playRadioClick();
      this.radioEnabled = !this.radioEnabled;
      if (this.radioEnabled) {
        if (this.bgmLoaded) {
          this.audio.playBgm("radio", { loop: true, volume: 0.34, fadeMs: 400 });
          this.radioPlaying = true;
        }
      } else {
        this.audio.stopBgm(350);
        this.radioPlaying = false;
      }
      return this.radioEnabled;
    }
    getCtxAndOut() {
      if (this.audio.isMuted()) return null;
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out) return null;
      if (ctx.state === "suspended") {
        void ctx.resume().catch(() => {
        });
      }
      return { ctx, out };
    }
    /** Crisp felt-tip highlighter swipe & click */
    playHighlight() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.06);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.085);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.09);
    }
    /** Tactile cardstock token lift */
    playPickup() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      this.playPaperNoise(ctx, out, now, 0.055, 1900, 0.09);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.05);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.06);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.065);
    }
    /** Warm wooden snap when placing token into an equation slot */
    playDrop() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      this.playPaperNoise(ctx, out, now, 0.045, 1100, 0.08);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.075);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.095);
    }
    /** Soft paper flick when removing a token */
    playRemove() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.06);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.065);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.07);
    }
    /** Mechanical brass toggle switch on wooden desk radio */
    playRadioClick() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.025);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.032);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.035);
    }
    /** Subtle warm low double-buzz for mismatched units or empty slots */
    playError() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      [0, 0.11].forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(idx === 0 ? 185 : 155, now + offset);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(420, now + offset);
        gain.gain.setValueAtTime(1e-3, now + offset);
        gain.gain.linearRampToValueAtTime(0.14, now + offset + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + offset + 0.1);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(now + offset);
        osc.stop(now + offset + 0.11);
      });
    }
    /** Ascending verification ping per sentence checkmark */
    playCheck(stepIndex) {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const freqs = [523.25, 659.25, 783.99, 1046.5];
      const freq = freqs[Math.min(stepIndex, freqs.length - 1)];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.2);
    }
    /** Rubber stamp thud + balanced warm major-9th editorial chime */
    playApprove() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = "sine";
      thud.frequency.setValueAtTime(145, now);
      thud.frequency.exponentialRampToValueAtTime(48, now + 0.11);
      thudGain.gain.setValueAtTime(0.32, now);
      thudGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.13);
      thud.connect(thudGain);
      thudGain.connect(out);
      thud.start(now);
      thud.stop(now + 0.14);
      this.playPaperNoise(ctx, out, now, 0.06, 850, 0.14);
      const chord = [523.25, 659.25, 783.99, 1174.66];
      chord.forEach((freq, i) => {
        const start = now + 0.08 + i * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.13, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.72);
        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + 0.75);
      });
    }
    playPaperNoise(ctx, out, startTime, duration, centerFreq, volume) {
      const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(centerFreq, startTime);
      filter.Q.setValueAtTime(1.4, startTime);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, startTime);
      gain.gain.exponentialRampToValueAtTime(1e-3, startTime + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      src.start(startTime);
      src.stop(startTime + duration + 0.01);
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/workspaceUI.ts
  var WorkspaceUI = class {
    callbacks;
    scenarioIndex = 0;
    highlightedIds = /* @__PURE__ */ new Set();
    selectedTokenId = null;
    placements = {};
    wrongSlotIds = /* @__PURE__ */ new Set();
    emptySlotIds = /* @__PURE__ */ new Set();
    flaggedSentenceIds = /* @__PURE__ */ new Set();
    verifiedSentenceCount = 0;
    verified = false;
    attemptsOnCurrent = 0;
    solvedIds = /* @__PURE__ */ new Set();
    cleanApprovals = 0;
    score = 0;
    verifyTimers = [];
    drag = null;
    isCoarsePointer = false;
    // DOM refs
    caseTabsEl;
    scoreValueEl;
    progressValueEl;
    radioBtnEl;
    radioStatusEl;
    muteBtnEl;
    briefDeptEl;
    briefTitleEl;
    briefBadgeEl;
    briefSentencesEl;
    tokenTrayEl;
    trayHintEl;
    eqCategoryEl;
    eqObjectiveEl;
    eqFrameEl;
    balanceBeamGroupEl;
    balanceLhsTextEl;
    balanceRhsTextEl;
    balanceStateTextEl;
    feedbackBannerEl;
    solutionCardEl;
    approvedStampEl;
    runBtnEl;
    resetBtnEl;
    nextBtnEl;
    summaryModalEl;
    summaryScoreEl;
    summaryCleanEl;
    summaryListEl;
    replayBtnEl;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.caseTabsEl = this.mustGet("case-tabs");
      this.scoreValueEl = this.mustGet("score-value");
      this.progressValueEl = this.mustGet("progress-value");
      this.radioBtnEl = this.mustGet("radio-toggle-btn");
      this.radioStatusEl = this.mustGet("radio-status-text");
      this.muteBtnEl = this.mustGet("mute-btn");
      this.briefDeptEl = this.mustGet("brief-dept");
      this.briefTitleEl = this.mustGet("brief-title");
      this.briefBadgeEl = this.mustGet("brief-badge");
      this.briefSentencesEl = this.mustGet("brief-sentences");
      this.tokenTrayEl = this.mustGet("token-tray");
      this.trayHintEl = this.mustGet("tray-hint");
      this.eqCategoryEl = this.mustGet("eq-category");
      this.eqObjectiveEl = this.mustGet("eq-objective");
      this.eqFrameEl = this.mustGet("eq-frame");
      this.balanceBeamGroupEl = document.getElementById("balance-beam-group");
      this.balanceLhsTextEl = this.mustGet("balance-lhs-label");
      this.balanceRhsTextEl = this.mustGet("balance-rhs-label");
      this.balanceStateTextEl = this.mustGet("balance-status-label");
      this.feedbackBannerEl = this.mustGet("feedback-banner");
      this.solutionCardEl = this.mustGet("solution-card");
      this.approvedStampEl = this.mustGet("approved-stamp");
      this.runBtnEl = this.mustGet("run-sim-btn");
      this.resetBtnEl = this.mustGet("reset-slots-btn");
      this.nextBtnEl = this.mustGet("next-case-btn");
      this.summaryModalEl = this.mustGet("summary-modal");
      this.summaryScoreEl = this.mustGet("summary-score");
      this.summaryCleanEl = this.mustGet("summary-clean");
      this.summaryListEl = this.mustGet("summary-cases-list");
      this.replayBtnEl = this.mustGet("replay-shift-btn");
      this.bindStaticEvents();
      this.loadScenario(0);
    }
    mustGet(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing DOM element #${id}`);
      return el;
    }
    bindStaticEvents() {
      this.radioBtnEl.addEventListener("click", () => this.callbacks.onToggleRadio());
      this.muteBtnEl.addEventListener("click", () => this.callbacks.onToggleMute());
      this.runBtnEl.addEventListener("click", () => this.runSimulation());
      this.resetBtnEl.addEventListener("click", () => this.resetCurrentSlots());
      this.nextBtnEl.addEventListener("click", () => this.advanceScenario());
      this.replayBtnEl.addEventListener("click", () => {
        this.summaryModalEl.classList.add("hidden");
        this.resetAllProgress();
        this.callbacks.onRestartShift();
      });
      window.addEventListener("pointermove", this.handlePointerMove);
      window.addEventListener("pointerup", this.handlePointerUp);
      window.addEventListener("pointercancel", this.handlePointerUp);
    }
    hydrateProgress(solvedIds, bestScore) {
      this.solvedIds = new Set(solvedIds.filter((id) => SCENARIOS.some((s) => s.id === id)));
      this.score = Math.max(this.score, bestScore);
      this.renderHeader();
    }
    getScenario() {
      return SCENARIOS[this.scenarioIndex];
    }
    getScenarioIndex() {
      return this.scenarioIndex;
    }
    getScore() {
      return this.score;
    }
    getSolvedIds() {
      return Array.from(this.solvedIds);
    }
    getCleanApprovals() {
      return this.cleanApprovals;
    }
    getHighlightedCount() {
      return this.highlightedIds.size;
    }
    getPlacedCount() {
      return Object.values(this.placements).filter(Boolean).length;
    }
    isVerified() {
      return this.verified;
    }
    setRadioVisual(playing, muted) {
      this.radioBtnEl.classList.toggle("is-playing", playing);
      this.radioBtnEl.setAttribute("aria-pressed", String(playing));
      this.radioStatusEl.textContent = playing ? "LO-FI ON" : "RADIO OFF";
      this.muteBtnEl.textContent = muted ? "Muted" : "SFX On";
      this.muteBtnEl.classList.toggle("is-muted", muted);
    }
    resetAllProgress() {
      this.solvedIds.clear();
      this.score = 0;
      this.cleanApprovals = 0;
      this.loadScenario(0);
    }
    loadScenario(index) {
      this.clearVerifyTimers();
      this.scenarioIndex = Math.max(0, Math.min(SCENARIOS.length - 1, index));
      const sc = this.getScenario();
      this.highlightedIds.clear();
      this.selectedTokenId = null;
      this.placements = {};
      for (const slot of sc.slots) {
        this.placements[slot.id] = null;
      }
      this.wrongSlotIds.clear();
      this.emptySlotIds.clear();
      this.flaggedSentenceIds.clear();
      this.verifiedSentenceCount = 0;
      this.verified = false;
      this.attemptsOnCurrent = 0;
      this.summaryModalEl.classList.add("hidden");
      this.approvedStampEl.classList.remove("is-stamped");
      this.solutionCardEl.classList.add("hidden");
      this.nextBtnEl.classList.add("hidden");
      this.runBtnEl.classList.remove("hidden");
      this.resetBtnEl.disabled = false;
      this.setFeedback(
        "neutral",
        this.isCoarsePointer ? "Tap highlighted quantities in the brief, then drag or tap slots to assemble the equation." : "Click quantities in the brief to highlight them, then drag (or click) into the equation frame."
      );
      this.renderAll();
      this.callbacks.onScenarioChange(this.scenarioIndex);
      this.callbacks.onStateChanged();
    }
    clearVerifyTimers() {
      for (const id of this.verifyTimers) {
        window.clearTimeout(id);
      }
      this.verifyTimers = [];
    }
    resetCurrentSlots() {
      if (this.verified) return;
      const sc = this.getScenario();
      for (const slot of sc.slots) {
        this.placements[slot.id] = null;
      }
      this.wrongSlotIds.clear();
      this.emptySlotIds.clear();
      this.flaggedSentenceIds.clear();
      this.selectedTokenId = null;
      this.callbacks.onRemove();
      this.setFeedback("neutral", "Slots cleared. Drag or select tokens to rebuild the equation.");
      this.renderAll();
      this.callbacks.onStateChanged();
    }
    getTokensMap(sc) {
      const map = {};
      for (const t of sc.tokens) {
        map[t.id] = t;
      }
      return map;
    }
    findSlotHoldingToken(tokenId) {
      for (const [slotId, tid] of Object.entries(this.placements)) {
        if (tid === tokenId) return slotId;
      }
      return null;
    }
    highlightToken(tokenId) {
      if (this.verified) return;
      const wasHighlighted = this.highlightedIds.has(tokenId);
      this.highlightedIds.add(tokenId);
      if (!this.findSlotHoldingToken(tokenId)) {
        this.selectedTokenId = this.selectedTokenId === tokenId && wasHighlighted ? null : tokenId;
      }
      this.callbacks.onHighlight();
      this.renderBrief();
      this.renderTray();
      this.renderEquationFrame();
      this.callbacks.onStateChanged();
    }
    placeTokenInSlot(tokenId, targetSlotId, fromSlotId = null) {
      if (this.verified) return;
      this.highlightedIds.add(tokenId);
      const existingInTarget = this.placements[targetSlotId];
      const currentHolder = fromSlotId ?? this.findSlotHoldingToken(tokenId);
      if (currentHolder && currentHolder !== targetSlotId) {
        this.placements[currentHolder] = existingInTarget ?? null;
      }
      this.placements[targetSlotId] = tokenId;
      this.selectedTokenId = null;
      this.wrongSlotIds.delete(targetSlotId);
      this.emptySlotIds.delete(targetSlotId);
      this.flaggedSentenceIds.clear();
      this.callbacks.onDrop();
      this.renderAll();
      this.callbacks.onStateChanged();
    }
    removeTokenFromSlot(slotId) {
      if (this.verified) return;
      const tokenId = this.placements[slotId];
      if (!tokenId) return;
      this.placements[slotId] = null;
      this.wrongSlotIds.delete(slotId);
      this.flaggedSentenceIds.clear();
      this.callbacks.onRemove();
      this.renderAll();
      this.callbacks.onStateChanged();
    }
    /** Validate current placements against the scenario's equation structure */
    validateCurrent() {
      const sc = this.getScenario();
      const tokensById = this.getTokensMap(sc);
      const emptySlotIds = [];
      const wrongSlotIds = [];
      const flaggedSentenceIds = /* @__PURE__ */ new Set();
      const hints = [];
      for (const slot of sc.slots) {
        if (!this.placements[slot.id]) {
          emptySlotIds.push(slot.id);
        }
      }
      if (emptySlotIds.length > 0) {
        return {
          ok: false,
          emptySlotIds,
          wrongSlotIds: [],
          flaggedSentenceIds: [],
          hint: `Fill all ${sc.slots.length} equation slots before running the simulation.`
        };
      }
      const usedInCommutativeGroup = {};
      for (const slot of sc.slots) {
        const placedId = this.placements[slot.id];
        let valid = slot.acceptedTokenIds.includes(placedId);
        if (valid && slot.commutativeGroup) {
          usedInCommutativeGroup[slot.commutativeGroup] ??= /* @__PURE__ */ new Set();
          if (usedInCommutativeGroup[slot.commutativeGroup].has(placedId)) {
            valid = false;
          } else {
            usedInCommutativeGroup[slot.commutativeGroup].add(placedId);
          }
        }
        if (!valid) {
          wrongSlotIds.push(slot.id);
          const placedToken = tokensById[placedId];
          if (placedToken) {
            flaggedSentenceIds.add(placedToken.sentenceId);
          }
          const expectedToken = tokensById[slot.acceptedTokenIds[0]];
          if (expectedToken) {
            flaggedSentenceIds.add(expectedToken.sentenceId);
          }
          const specificHint = slot.mismatchHints[placedId] ?? slot.defaultMismatchHint;
          if (!hints.includes(specificHint)) {
            hints.push(specificHint);
          }
        }
      }
      if (wrongSlotIds.length > 0) {
        return {
          ok: false,
          emptySlotIds: [],
          wrongSlotIds,
          flaggedSentenceIds: Array.from(flaggedSentenceIds),
          hint: hints[0] ?? "Check the highlighted units and try again."
        };
      }
      return {
        ok: true,
        emptySlotIds: [],
        wrongSlotIds: [],
        flaggedSentenceIds: [],
        hint: "All quantities and units verified! Equation balanced."
      };
    }
    runSimulation() {
      if (this.verified) return;
      this.attemptsOnCurrent += 1;
      const result = this.validateCurrent();
      this.emptySlotIds = new Set(result.emptySlotIds);
      this.wrongSlotIds = new Set(result.wrongSlotIds);
      this.flaggedSentenceIds = new Set(result.flaggedSentenceIds);
      if (!result.ok) {
        this.callbacks.onError();
        this.setFeedback("error", result.hint);
        this.renderBrief();
        this.renderEquationFrame();
        this.renderBalanceScale();
        this.eqFrameEl.classList.remove("shake");
        void this.eqFrameEl.offsetWidth;
        this.eqFrameEl.classList.add("shake");
        this.callbacks.onStateChanged();
        return;
      }
      this.verified = true;
      const sc = this.getScenario();
      const isNewSolve = !this.solvedIds.has(sc.id);
      const cleanFirstTry = this.attemptsOnCurrent === 1;
      if (isNewSolve) {
        this.solvedIds.add(sc.id);
        const earned = cleanFirstTry ? 250 : 175;
        this.score += earned;
        if (cleanFirstTry) {
          this.cleanApprovals += 1;
        }
      }
      this.runBtnEl.classList.add("hidden");
      this.resetBtnEl.disabled = true;
      this.setFeedback("success", `Balanced! ${sc.solution.solvedValueText} \u2014 verifying every sentence in brief...`);
      this.renderHeader();
      this.renderEquationFrame();
      this.renderBalanceScale();
      this.verifiedSentenceCount = 0;
      sc.sentences.forEach((_, idx) => {
        const tid = window.setTimeout(() => {
          this.verifiedSentenceCount = idx + 1;
          this.callbacks.onCheckStep(idx);
          this.renderBrief();
        }, 180 + idx * 240);
        this.verifyTimers.push(tid);
      });
      const stampDelay = 260 + sc.sentences.length * 240;
      const stampTid = window.setTimeout(() => {
        this.approvedStampEl.classList.add("is-stamped");
        this.setFeedback(
          "success",
          `Verified! All ${sc.sentences.length} sentences confirmed \u2014 ledger stamped APPROVED.`
        );
        this.renderSolutionCard(sc);
        this.solutionCardEl.classList.remove("hidden");
        const allSolved = this.solvedIds.size >= SCENARIOS.length;
        const isLast = this.scenarioIndex >= SCENARIOS.length - 1;
        this.nextBtnEl.textContent = allSolved && isLast ? "View Shift Summary \u2192" : isLast ? "Review Next Unsolved \u2192" : "Next Brief \u2192";
        this.nextBtnEl.classList.remove("hidden");
        this.callbacks.onApprove(sc.id, cleanFirstTry);
        this.callbacks.onStateChanged();
      }, stampDelay);
      this.verifyTimers.push(stampTid);
    }
    /** Instant deterministic solve helper exposed for automated playtesting */
    autoSolveCurrentForTest() {
      const sc = this.getScenario();
      const used = /* @__PURE__ */ new Set();
      for (const slot of sc.slots) {
        const tokenId = slot.acceptedTokenIds.find((id) => !used.has(id)) ?? slot.acceptedTokenIds[0];
        used.add(tokenId);
        this.highlightedIds.add(tokenId);
        this.placements[slot.id] = tokenId;
      }
      this.renderAll();
      this.runSimulation();
    }
    advanceScenario() {
      if (this.solvedIds.size >= SCENARIOS.length) {
        this.openSummaryModal();
        return;
      }
      const nextUnsolved = SCENARIOS.findIndex((s, i) => i > this.scenarioIndex && !this.solvedIds.has(s.id));
      if (nextUnsolved !== -1) {
        this.loadScenario(nextUnsolved);
        return;
      }
      const firstUnsolved = SCENARIOS.findIndex((s) => !this.solvedIds.has(s.id));
      if (firstUnsolved !== -1) {
        this.loadScenario(firstUnsolved);
      } else {
        this.openSummaryModal();
      }
    }
    openSummaryModal() {
      this.summaryScoreEl.textContent = String(this.score);
      this.summaryCleanEl.textContent = `${this.cleanApprovals} / ${SCENARIOS.length}`;
      this.summaryListEl.innerHTML = "";
      for (const sc of SCENARIOS) {
        const row = document.createElement("div");
        row.className = "summary-case-row";
        row.innerHTML = `
        <span class="summary-check">\u2713</span>
        <div class="summary-case-info">
          <strong>${sc.title}</strong>
          <span>${sc.solution.equationExpanded} \u2192 <em>${sc.solution.solvedValueText}</em></span>
        </div>
      `;
        this.summaryListEl.appendChild(row);
      }
      this.summaryModalEl.classList.remove("hidden");
      this.callbacks.onStateChanged();
    }
    isSummaryOpen() {
      return !this.summaryModalEl.classList.contains("hidden");
    }
    setFeedback(kind, text) {
      this.feedbackBannerEl.className = `feedback-banner is-${kind}`;
      this.feedbackBannerEl.textContent = text;
    }
    renderAll() {
      this.renderHeader();
      this.renderBrief();
      this.renderTray();
      this.renderEquationFrame();
      this.renderBalanceScale();
    }
    renderHeader() {
      this.scoreValueEl.textContent = String(this.score);
      this.progressValueEl.textContent = `${this.solvedIds.size}/${SCENARIOS.length}`;
      this.caseTabsEl.innerHTML = "";
      SCENARIOS.forEach((sc, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "case-tab";
        if (idx === this.scenarioIndex) btn.classList.add("is-active");
        if (this.solvedIds.has(sc.id)) btn.classList.add("is-solved");
        btn.innerHTML = `${this.solvedIds.has(sc.id) ? '<span class="tab-check">\u2713</span>' : ""}${sc.shortName}`;
        btn.addEventListener("click", () => {
          if (idx !== this.scenarioIndex) {
            this.callbacks.onHighlight();
            this.loadScenario(idx);
          }
        });
        this.caseTabsEl.appendChild(btn);
      });
    }
    renderBrief() {
      const sc = this.getScenario();
      const tokensById = this.getTokensMap(sc);
      this.briefDeptEl.textContent = `${sc.numberLabel} \xB7 ${sc.department}`;
      this.briefTitleEl.textContent = sc.title;
      this.briefBadgeEl.textContent = this.solvedIds.has(sc.id) ? "APPROVED" : "PENDING REVIEW";
      this.briefBadgeEl.classList.toggle("is-approved", this.solvedIds.has(sc.id));
      this.briefSentencesEl.innerHTML = "";
      sc.sentences.forEach((sentence, idx) => {
        const row = document.createElement("div");
        row.className = "brief-sentence";
        if (this.flaggedSentenceIds.has(sentence.id)) {
          row.classList.add("is-flagged");
        }
        const isSentenceVerified = this.verified && idx < this.verifiedSentenceCount;
        if (isSentenceVerified) {
          row.classList.add("is-verified");
        }
        const p = document.createElement("p");
        p.className = "sentence-copy";
        for (const seg of sentence.segments) {
          if (seg.text) {
            p.appendChild(document.createTextNode(seg.text));
          } else if (seg.tokenId) {
            const token = tokensById[seg.tokenId];
            if (token) {
              const chip = document.createElement("button");
              chip.type = "button";
              chip.className = "inline-token";
              chip.dataset.tokenId = token.id;
              chip.textContent = token.inlineText;
              const isHighlighted = this.highlightedIds.has(token.id);
              const isPlaced = Boolean(this.findSlotHoldingToken(token.id));
              if (isHighlighted) chip.classList.add("is-highlighted");
              if (isPlaced) chip.classList.add("is-placed");
              if (this.selectedTokenId === token.id) chip.classList.add("is-selected");
              chip.addEventListener("pointerdown", (e) => this.startTokenDrag(e, token.id, null, true));
              p.appendChild(chip);
            }
          }
        }
        row.appendChild(p);
        if (isSentenceVerified) {
          const proof = document.createElement("div");
          proof.className = "sentence-proof";
          proof.innerHTML = `<span class="proof-check">\u2713</span> ${sentence.verificationProof}`;
          row.appendChild(proof);
        }
        this.briefSentencesEl.appendChild(row);
      });
    }
    renderTray() {
      const sc = this.getScenario();
      const highlightedTokens = sc.tokens.filter((t) => this.highlightedIds.has(t.id));
      if (highlightedTokens.length === 0) {
        this.trayHintEl.textContent = `Highlight quantities in the brief above (0/${sc.tokens.length} extracted)`;
      } else {
        const remaining = highlightedTokens.filter((t) => !this.findSlotHoldingToken(t.id)).length;
        this.trayHintEl.textContent = remaining > 0 ? `Extracted tokens (${highlightedTokens.length}/${sc.tokens.length}) \u2014 drag or tap a slot:` : `All highlighted tokens placed (${highlightedTokens.length}/${sc.tokens.length})`;
      }
      this.tokenTrayEl.innerHTML = "";
      for (const token of sc.tokens) {
        const isHighlighted = this.highlightedIds.has(token.id);
        const isPlaced = Boolean(this.findSlotHoldingToken(token.id));
        if (!isHighlighted) continue;
        const card = document.createElement("button");
        card.type = "button";
        card.className = "tray-token";
        card.dataset.tokenId = token.id;
        if (isPlaced) card.classList.add("is-used");
        if (this.selectedTokenId === token.id) card.classList.add("is-selected");
        card.innerHTML = `
        <span class="token-val">${token.chipLabel}</span>
        <span class="token-unit">${token.unit}</span>
      `;
        card.addEventListener("pointerdown", (e) => {
          if (isPlaced || this.verified) return;
          this.startTokenDrag(e, token.id, null, false);
        });
        this.tokenTrayEl.appendChild(card);
      }
    }
    renderEquationFrame() {
      const sc = this.getScenario();
      const tokensById = this.getTokensMap(sc);
      const slotsById = {};
      for (const s of sc.slots) slotsById[s.id] = s;
      this.eqCategoryEl.textContent = sc.categoryLabel;
      this.eqObjectiveEl.textContent = sc.objective;
      this.eqFrameEl.innerHTML = "";
      const lhsWrap = document.createElement("div");
      lhsWrap.className = "eq-side eq-lhs";
      this.appendEquationParts(lhsWrap, sc.lhsParts, slotsById, tokensById);
      const eqBadge = document.createElement("div");
      eqBadge.className = "eq-equals";
      eqBadge.textContent = "=";
      const rhsWrap = document.createElement("div");
      rhsWrap.className = "eq-side eq-rhs";
      this.appendEquationParts(rhsWrap, sc.rhsParts, slotsById, tokensById);
      this.eqFrameEl.appendChild(lhsWrap);
      this.eqFrameEl.appendChild(eqBadge);
      this.eqFrameEl.appendChild(rhsWrap);
    }
    appendEquationParts(container, parts, slotsById, tokensById) {
      for (const part of parts) {
        if (part.kind === "op") {
          const op = document.createElement("span");
          op.className = "eq-op";
          op.textContent = part.text;
          container.appendChild(op);
        } else if (part.kind === "var") {
          const v = document.createElement("span");
          v.className = "eq-fixed-var";
          v.textContent = part.text;
          container.appendChild(v);
        } else if (part.kind === "slot") {
          const slot = slotsById[part.slotId];
          if (!slot) continue;
          const placedId = this.placements[slot.id];
          const placedToken = placedId ? tokensById[placedId] : null;
          const slotEl = document.createElement("div");
          slotEl.className = "eq-slot";
          slotEl.dataset.slotId = slot.id;
          if (placedToken) slotEl.classList.add("is-filled");
          if (this.wrongSlotIds.has(slot.id)) slotEl.classList.add("is-error");
          if (this.emptySlotIds.has(slot.id)) slotEl.classList.add("is-empty-error");
          if (this.verified) slotEl.classList.add("is-verified");
          if (this.selectedTokenId && !placedToken && !this.verified) {
            slotEl.classList.add("is-target-ready");
          }
          const header = document.createElement("span");
          header.className = "slot-label";
          header.textContent = slot.label;
          slotEl.appendChild(header);
          if (placedToken) {
            const placedChip = document.createElement("div");
            placedChip.className = "slot-placed-chip";
            placedChip.innerHTML = `
            <span class="token-val">${placedToken.chipLabel}</span>
            <span class="token-unit">${placedToken.unit}</span>
          `;
            if (!this.verified) {
              placedChip.addEventListener("pointerdown", (e) => {
                e.stopPropagation();
                this.startTokenDrag(e, placedToken.id, slot.id, false);
              });
            }
            slotEl.appendChild(placedChip);
          } else {
            const unitEl = document.createElement("span");
            unitEl.className = "slot-placeholder";
            unitEl.textContent = slot.unitHint;
            slotEl.appendChild(unitEl);
          }
          slotEl.addEventListener("click", () => {
            if (this.verified) return;
            if (this.selectedTokenId) {
              this.placeTokenInSlot(this.selectedTokenId, slot.id);
            } else if (placedToken) {
              this.removeTokenFromSlot(slot.id);
            }
          });
          container.appendChild(slotEl);
        }
      }
    }
    renderBalanceScale() {
      const sc = this.getScenario();
      const tokensById = this.getTokensMap(sc);
      const evalRes = sc.evaluateBalance(this.placements, tokensById);
      const deg = this.verified ? 0 : Math.round(evalRes.tilt * 11);
      if (this.balanceBeamGroupEl) {
        this.balanceBeamGroupEl.setAttribute("transform", `rotate(${deg} 150 28)`);
      }
      if (this.verified) {
        this.balanceLhsTextEl.textContent = sc.solution.lhsNumericLabel;
        this.balanceRhsTextEl.textContent = sc.solution.rhsNumericLabel;
        this.balanceStateTextEl.textContent = "BALANCED \xB7 VERIFIED";
        this.balanceStateTextEl.className = "balance-status is-balanced";
      } else if (this.wrongSlotIds.size > 0) {
        this.balanceLhsTextEl.textContent = evalRes.lhsLabel;
        this.balanceRhsTextEl.textContent = evalRes.rhsLabel;
        this.balanceStateTextEl.textContent = "UNBALANCED \xB7 CHECK UNITS";
        this.balanceStateTextEl.className = "balance-status is-error";
      } else {
        this.balanceLhsTextEl.textContent = evalRes.lhsLabel;
        this.balanceRhsTextEl.textContent = evalRes.rhsLabel;
        this.balanceStateTextEl.textContent = "MODELING LEDGER";
        this.balanceStateTextEl.className = "balance-status";
      }
    }
    renderSolutionCard(sc) {
      this.solutionCardEl.innerHTML = `
      <div class="sol-top">
        <span class="sol-label">${sc.solution.variableLabel}</span>
        <strong class="sol-value">${sc.solution.solvedValueText}</strong>
      </div>
      <div class="sol-eq">${sc.solution.equationExpanded}</div>
      <div class="sol-note">${sc.solution.decisionNote}</div>
    `;
    }
    // --- Pointer Drag & Drop ---
    startTokenDrag(e, tokenId, sourceSlotId, fromBriefInline) {
      if (this.verified || e.button !== 0) return;
      e.preventDefault();
      this.drag = {
        tokenId,
        sourceSlotId,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        dragging: false,
        ghostEl: null,
        hoveredSlotId: null
      };
      this.drag.fromBriefInline = fromBriefInline;
    }
    handlePointerMove = (e) => {
      if (!this.drag || e.pointerId !== this.drag.pointerId) return;
      const dx = e.clientX - this.drag.startX;
      const dy = e.clientY - this.drag.startY;
      const dist = Math.hypot(dx, dy);
      if (!this.drag.dragging && dist > 6) {
        this.drag.dragging = true;
        this.highlightedIds.add(this.drag.tokenId);
        this.callbacks.onPickup();
        this.spawnDragGhost(this.drag.tokenId, e.clientX, e.clientY);
        this.renderBrief();
        this.renderTray();
      }
      if (this.drag.dragging && this.drag.ghostEl) {
        this.drag.ghostEl.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%) rotate(-2deg)`;
        const hovered = this.findSlotUnderPoint(e.clientX, e.clientY);
        if (hovered !== this.drag.hoveredSlotId) {
          this.drag.hoveredSlotId = hovered;
          document.querySelectorAll(".eq-slot.is-drag-hover").forEach((el) => el.classList.remove("is-drag-hover"));
          if (hovered) {
            document.querySelector(`.eq-slot[data-slot-id="${hovered}"]`)?.classList.add("is-drag-hover");
          }
        }
      }
    };
    handlePointerUp = (e) => {
      if (!this.drag || e.pointerId !== this.drag.pointerId) return;
      const drag = this.drag;
      this.drag = null;
      document.querySelectorAll(".eq-slot.is-drag-hover").forEach((el) => el.classList.remove("is-drag-hover"));
      if (drag.ghostEl) {
        drag.ghostEl.remove();
      }
      if (!drag.dragging) {
        if (drag.sourceSlotId) {
          this.removeTokenFromSlot(drag.sourceSlotId);
        } else if (drag.fromBriefInline) {
          this.highlightToken(drag.tokenId);
        } else {
          this.selectedTokenId = this.selectedTokenId === drag.tokenId ? null : drag.tokenId;
          this.callbacks.onHighlight();
          this.renderTray();
          this.renderEquationFrame();
        }
        return;
      }
      const dropSlotId = this.findSlotUnderPoint(e.clientX, e.clientY);
      if (dropSlotId) {
        this.placeTokenInSlot(drag.tokenId, dropSlotId, drag.sourceSlotId);
      } else if (drag.sourceSlotId) {
        this.removeTokenFromSlot(drag.sourceSlotId);
      }
    };
    spawnDragGhost(tokenId, x, y) {
      const sc = this.getScenario();
      const token = sc.tokens.find((t) => t.id === tokenId);
      if (!token || !this.drag) return;
      const ghost = document.createElement("div");
      ghost.className = "drag-ghost";
      ghost.innerHTML = `
      <span class="token-val">${token.chipLabel}</span>
      <span class="token-unit">${token.unit}</span>
    `;
      ghost.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(-2deg)`;
      document.body.appendChild(ghost);
      this.drag.ghostEl = ghost;
    }
    findSlotUnderPoint(x, y) {
      const slots = document.querySelectorAll(".eq-slot");
      for (const el of slots) {
        const rect = el.getBoundingClientRect();
        if (x >= rect.left - 10 && x <= rect.right + 10 && y >= rect.top - 10 && y <= rect.bottom + 10) {
          return el.dataset.slotId ?? null;
        }
      }
      return null;
    }
    dispose() {
      this.clearVerifyTimers();
      window.removeEventListener("pointermove", this.handlePointerMove);
      window.removeEventListener("pointerup", this.handlePointerUp);
      window.removeEventListener("pointercancel", this.handlePointerUp);
    }
  };

  // src/main.ts
  var SAVE_KEY = "ledger-logic-desk-v1";
  var LedgerLogicApp = class {
    screen = "title";
    paused = false;
    rafId = 0;
    lastTimestamp = 0;
    deskCanvas;
    audio;
    ui;
    titleOverlayEl;
    workspaceEl;
    startBtnEl;
    constructor() {
      const canvas = document.getElementById("desk-canvas");
      if (!canvas) throw new Error("Missing #desk-canvas");
      this.titleOverlayEl = document.getElementById("title-overlay");
      this.workspaceEl = document.getElementById("workspace-shell");
      this.startBtnEl = document.getElementById("start-btn");
      this.deskCanvas = new DeskCanvas(canvas);
      this.audio = new DeskAudio(false);
      this.ui = new WorkspaceUI({
        onHighlight: () => this.audio.playHighlight(),
        onPickup: () => this.audio.playPickup(),
        onDrop: () => this.audio.playDrop(),
        onRemove: () => this.audio.playRemove(),
        onError: () => {
          this.audio.playError();
          navigator.vibrate?.(25);
        },
        onCheckStep: (idx) => this.audio.playCheck(idx),
        onApprove: () => {
          this.audio.playApprove();
          this.deskCanvas.triggerApprovalBurst(0.68, 0.52);
          navigator.vibrate?.([15, 40, 20]);
          void this.persist();
        },
        onScenarioChange: () => {
          this.syncHandleState();
        },
        onToggleRadio: () => {
          void this.handleToggleRadio();
        },
        onToggleMute: () => {
          this.audio.toggleMute();
          this.syncAudioUI();
          this.syncHandleState();
        },
        onRestartShift: () => {
          this.screen = "playing";
          void this.persist();
          this.syncHandleState();
        },
        onStateChanged: () => {
          if (!this.ui) return;
          if (this.ui.isSummaryOpen()) {
            this.screen = "summary";
          } else if (this.screen === "summary") {
            this.screen = "playing";
          }
          this.syncHandleState();
        }
      });
      this.startBtnEl.addEventListener("click", () => this.startGame());
      this.titleOverlayEl.addEventListener("click", (e) => {
        if (e.target === this.titleOverlayEl) {
          this.startGame();
        }
      });
      window.addEventListener("resize", () => this.deskCanvas.resize());
      window.addEventListener("keydown", this.handleKeyDown);
      this.exposeWindowHandle();
      this.syncAudioUI();
      void this.hydrate();
      this.startLoop();
    }
    async hydrate() {
      try {
        const saved = await loadState(SAVE_KEY, {
          solvedIds: [],
          bestScore: 0,
          radioMuted: false
        });
        if (saved && Array.isArray(saved.solvedIds)) {
          this.ui.hydrateProgress(saved.solvedIds, saved.bestScore || 0);
        }
      } catch {
      }
      this.syncHandleState();
    }
    async persist() {
      try {
        const payload = {
          solvedIds: this.ui.getSolvedIds(),
          bestScore: this.ui.getScore(),
          radioMuted: !this.audio.isRadioEnabled()
        };
        await saveState(SAVE_KEY, payload);
      } catch {
      }
    }
    startGame() {
      if (this.screen === "playing") return;
      this.screen = "playing";
      this.titleOverlayEl.classList.add("hidden");
      this.workspaceEl.classList.remove("hidden");
      void this.audio.initAndUnlock().then(() => {
        this.syncAudioUI();
        this.syncHandleState();
      });
      this.audio.playHighlight();
      this.syncHandleState();
    }
    async handleToggleRadio() {
      await this.audio.toggleRadio();
      this.syncAudioUI();
      void this.persist();
      this.syncHandleState();
    }
    syncAudioUI() {
      this.ui.setRadioVisual(this.audio.isRadioPlaying(), this.audio.isMuted());
    }
    handleKeyDown = (e) => {
      if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen === "playing") {
        if (e.key === "Enter" && !this.ui.isVerified()) {
          this.ui.runSimulation();
        } else if (e.key === "m" || e.key === "M") {
          void this.handleToggleRadio();
        }
      }
    };
    startLoop() {
      this.lastTimestamp = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0, (now - this.lastTimestamp) / 1e3));
        this.lastTimestamp = now;
        if (!this.paused) {
          this.deskCanvas.step(dt);
        }
        this.deskCanvas.render();
        this.rafId = window.requestAnimationFrame(tick);
      };
      this.rafId = window.requestAnimationFrame(tick);
    }
    buildSnapshot() {
      const sc = this.ui.getScenario();
      return {
        screen: this.screen,
        score: this.ui.getScore(),
        lives: 3,
        scenarioIndex: this.ui.getScenarioIndex(),
        scenarioId: sc.id,
        solvedCount: this.ui.getSolvedIds().length,
        totalScenarios: SCENARIOS.length,
        radioPlaying: this.audio.isRadioPlaying(),
        muted: this.audio.isMuted(),
        highlightedCount: this.ui.getHighlightedCount(),
        placedCount: this.ui.getPlacedCount(),
        verified: this.ui.isVerified(),
        player: {
          role: "Operations Analyst",
          casesApproved: this.ui.getSolvedIds().length,
          cleanApprovals: this.ui.getCleanApprovals()
        }
      };
    }
    syncHandleState() {
      if (window.game) {
        window.game.state = this.buildSnapshot();
      }
    }
    exposeWindowHandle() {
      const handle = {
        state: this.buildSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.deskCanvas.step(dt);
          }
          this.deskCanvas.render();
          this.syncHandleState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startGame: () => this.startGame(),
        selectScenario: (index) => this.ui.loadScenario(index),
        toggleRadio: () => {
          void this.handleToggleRadio();
        },
        autoSolveCurrentForTest: () => this.ui.autoSolveCurrentForTest()
      };
      window.game = handle;
    }
    dispose() {
      window.cancelAnimationFrame(this.rafId);
      this.ui.dispose();
      this.audio.dispose();
    }
  };
  document.addEventListener("DOMContentLoaded", () => {
    void document.fonts?.ready.finally(() => {
      new LedgerLogicApp();
    });
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvZGVza0NhbnZhcy50cyIsICIuLi9zcmMvc2NlbmFyaW9zLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3NvdW5kLnRzIiwgIi4uL3NyYy93b3Jrc3BhY2VVSS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW50ZXJmYWNlIFN0ZWFtUHVmZiB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgYWdlOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNwYXJrUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBhZ2U6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICByb3RhdGlvbjogbnVtYmVyO1xuICB2Um90OiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBEZXNrQ2FudmFzIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcblxuICBwcml2YXRlIGJnSW1nOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbXVnSW1nOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc3RhbXBJbWc6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHN0ZWFtUHVmZnM6IFN0ZWFtUHVmZltdID0gW107XG4gIHByaXZhdGUgc3RlYW1TcGF3bkFjY3VtID0gMDtcbiAgcHJpdmF0ZSBkdXN0TW90ZXM6IER1c3RNb3RlW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHN0YW1wUHVsc2UgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjb250ZXh0ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjb250ZXh0KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBhY3F1aXJlIDJEIGNvbnRleHQgZm9yIGRlc2sgY2FudmFzJyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY29udGV4dDtcblxuICAgIHRoaXMubG9hZEltYWdlKCdhc3NldHMvYmFja2dyb3VuZHMvZGVza19zdXJmYWNlLnBuZycpLnRoZW4oKGltZykgPT4ge1xuICAgICAgdGhpcy5iZ0ltZyA9IGltZztcbiAgICB9KTtcbiAgICB0aGlzLmxvYWRJbWFnZSgnYXNzZXRzL3Nwcml0ZXMvY29mZmVlX211Zy5wbmcnKS50aGVuKChpbWcpID0+IHtcbiAgICAgIHRoaXMubXVnSW1nID0gaW1nO1xuICAgIH0pO1xuICAgIHRoaXMubG9hZEltYWdlKCdhc3NldHMvc3ByaXRlcy9ydWJiZXJfc3RhbXAucG5nJykudGhlbigoaW1nKSA9PiB7XG4gICAgICB0aGlzLnN0YW1wSW1nID0gaW1nO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZXNpemUoKTtcbiAgICB0aGlzLnNlZWREdXN0TW90ZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEltYWdlKHNyYzogc3RyaW5nKTogUHJvbWlzZTxIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbD4ge1xuICAgIHJldHVybiBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4ge1xuICAgICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgICBpbWcub25sb2FkID0gKCkgPT4gcmVzb2x2ZShpbWcpO1xuICAgICAgaW1nLm9uZXJyb3IgPSAoKSA9PiByZXNvbHZlKG51bGwpO1xuICAgICAgaW1nLnNyYyA9IHNyYztcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2VlZER1c3RNb3RlcygpOiB2b2lkIHtcbiAgICB0aGlzLmR1c3RNb3RlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTg7IGkrKykge1xuICAgICAgdGhpcy5kdXN0TW90ZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiB0aGlzLndpZHRoLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogdGhpcy5oZWlnaHQsXG4gICAgICAgIHZ4OiA0ICsgTWF0aC5yYW5kb20oKSAqIDYsXG4gICAgICAgIHZ5OiAxLjUgKyBNYXRoLnJhbmRvbSgpICogMy41LFxuICAgICAgICByOiAxLjEgKyBNYXRoLnJhbmRvbSgpICogMS44LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMzIwLCBNYXRoLnJvdW5kKHJlY3Qud2lkdGggfHwgd2luZG93LmlubmVyV2lkdGgpKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDI0MCwgTWF0aC5yb3VuZChyZWN0LmhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQpKTtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gIH1cblxuICB0cmlnZ2VyQXBwcm92YWxCdXJzdChub3JtWCA9IDAuNjgsIG5vcm1ZID0gMC41Nik6IHZvaWQge1xuICAgIHRoaXMuc3RhbXBQdWxzZSA9IDE7XG4gICAgY29uc3QgY3ggPSB0aGlzLndpZHRoICogbm9ybVg7XG4gICAgY29uc3QgY3kgPSB0aGlzLmhlaWdodCAqIG5vcm1ZO1xuICAgIGNvbnN0IHBhbGV0dGUgPSBbJyMyZDdhNGYnLCAnIzNlYTM2YScsICcjZDhhNjQ4JywgJyNmMmU2Y2YnLCAnIzZiYmY4ZSddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjg7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDI4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4yNTtcbiAgICAgIGNvbnN0IHNwZWVkID0gNzUgKyBNYXRoLnJhbmRvbSgpICogMTY1O1xuICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgIHg6IGN4LFxuICAgICAgICB5OiBjeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAzNSxcbiAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiA0LjUsXG4gICAgICAgIGNvbG9yOiBwYWxldHRlW2kgJSBwYWxldHRlLmxlbmd0aF0sXG4gICAgICAgIGFnZTogMCxcbiAgICAgICAgbGlmZTogMC43NSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICByb3RhdGlvbjogTWF0aC5yYW5kb20oKSAqIE1hdGguUEksXG4gICAgICAgIHZSb3Q6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldE11Z1Bvc2l0aW9uKCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHNpemU6IG51bWJlciB9IHtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy53aWR0aCA8IDkyMCB8fCB0aGlzLmhlaWdodCA8IDUyMDtcbiAgICBjb25zdCBzaXplID0gY29tcGFjdCA/IDc0IDogMTEyO1xuICAgIHJldHVybiB7XG4gICAgICB4OiBjb21wYWN0ID8gNDQgOiA3NCxcbiAgICAgIHk6IHRoaXMuaGVpZ2h0IC0gKGNvbXBhY3QgPyA0MCA6IDY2KSxcbiAgICAgIHNpemUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U3RhbXBQb3NpdGlvbigpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBzaXplOiBudW1iZXIgfSB7XG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMud2lkdGggPCA5MjAgfHwgdGhpcy5oZWlnaHQgPCA1MjA7XG4gICAgY29uc3Qgc2l6ZSA9IGNvbXBhY3QgPyA3NCA6IDEwODtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy53aWR0aCAtIChjb21wYWN0ID8gNDggOiA3OCksXG4gICAgICB5OiB0aGlzLmhlaWdodCAtIChjb21wYWN0ID8gMzggOiA2NCksXG4gICAgICBzaXplLFxuICAgIH07XG4gIH1cblxuICBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5taW4oZHQsIDAuMDUpO1xuICAgIHRoaXMudGltZSArPSBjbGFtcGVkO1xuXG4gICAgaWYgKHRoaXMuc3RhbXBQdWxzZSA+IDApIHtcbiAgICAgIHRoaXMuc3RhbXBQdWxzZSA9IE1hdGgubWF4KDAsIHRoaXMuc3RhbXBQdWxzZSAtIGNsYW1wZWQgKiAyLjQpO1xuICAgIH1cblxuICAgIC8vIFNwYXduIHdhcm0gY29mZmVlIHN0ZWFtIHdpc3BzXG4gICAgdGhpcy5zdGVhbVNwYXduQWNjdW0gKz0gY2xhbXBlZDtcbiAgICBpZiAodGhpcy5zdGVhbVNwYXduQWNjdW0gPj0gMC4zNCkge1xuICAgICAgdGhpcy5zdGVhbVNwYXduQWNjdW0gPSAwO1xuICAgICAgY29uc3QgbXVnID0gdGhpcy5nZXRNdWdQb3NpdGlvbigpO1xuICAgICAgaWYgKHRoaXMuc3RlYW1QdWZmcy5sZW5ndGggPCAxNikge1xuICAgICAgICB0aGlzLnN0ZWFtUHVmZnMucHVzaCh7XG4gICAgICAgICAgeDogbXVnLnggLSA0ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTgsXG4gICAgICAgICAgeTogbXVnLnkgLSA2ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTAsXG4gICAgICAgICAgdng6IDQgKyBNYXRoLnJhbmRvbSgpICogNyxcbiAgICAgICAgICB2eTogLTE2IC0gTWF0aC5yYW5kb20oKSAqIDE0LFxuICAgICAgICAgIHJhZGl1czogOSArIE1hdGgucmFuZG9tKCkgKiA4LFxuICAgICAgICAgIGFscGhhOiAwLjIyICsgTWF0aC5yYW5kb20oKSAqIDAuMSxcbiAgICAgICAgICBhZ2U6IDAsXG4gICAgICAgICAgbGlmZTogMi4zICsgTWF0aC5yYW5kb20oKSAqIDEuMSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3RlYW1QdWZmcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuc3RlYW1QdWZmc1tpXTtcbiAgICAgIHAuYWdlICs9IGNsYW1wZWQ7XG4gICAgICBwLnggKz0gKHAudnggKyBNYXRoLnNpbih0aGlzLnRpbWUgKiAxLjggKyBwLmFnZSAqIDIuNSkgKiA2KSAqIGNsYW1wZWQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGNsYW1wZWQ7XG4gICAgICBwLnJhZGl1cyArPSBjbGFtcGVkICogNztcbiAgICAgIGlmIChwLmFnZSA+PSBwLmxpZmUpIHtcbiAgICAgICAgdGhpcy5zdGVhbVB1ZmZzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEcmlmdCB3YXJtIHN1bmxpdCBkdXN0IG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuZHVzdE1vdGVzKSB7XG4gICAgICBtLnggKz0gbS52eCAqIGNsYW1wZWQ7XG4gICAgICBtLnkgKz0gKG0udnkgKyBNYXRoLnNpbih0aGlzLnRpbWUgKiAwLjkgKyBtLnBoYXNlKSAqIDIpICogY2xhbXBlZDtcbiAgICAgIGlmIChtLnggPiB0aGlzLndpZHRoICsgMTIpIG0ueCA9IC0xMjtcbiAgICAgIGlmIChtLnkgPiB0aGlzLmhlaWdodCArIDEyKSBtLnkgPSAtMTI7XG4gICAgfVxuXG4gICAgLy8gQXBwcm92YWwgY2VsZWJyYXRpb24gc3BhcmtzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzLmFnZSArPSBjbGFtcGVkO1xuICAgICAgcy54ICs9IHMudnggKiBjbGFtcGVkO1xuICAgICAgcy55ICs9IHMudnkgKiBjbGFtcGVkO1xuICAgICAgcy52eSArPSAxOTAgKiBjbGFtcGVkO1xuICAgICAgcy52eCAqPSAwLjk4O1xuICAgICAgcy5yb3RhdGlvbiArPSBzLnZSb3QgKiBjbGFtcGVkO1xuICAgICAgaWYgKHMuYWdlID49IHMubGlmZSkge1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcblxuICAgIC8vIFdhcm0gd2FsbnV0IGZhbGxiYWNrIGZpbGxcbiAgICBjdHguZmlsbFN0eWxlID0gJyM1YzQwMmMnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIERyYXcgZnVsbC1ibGVlZCBkZXNrIHN1cmZhY2UgYmFja2dyb3VuZCAoY292ZXIpXG4gICAgaWYgKHRoaXMuYmdJbWcgJiYgdGhpcy5iZ0ltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjb25zdCBpdyA9IHRoaXMuYmdJbWcubmF0dXJhbFdpZHRoO1xuICAgICAgY29uc3QgaWggPSB0aGlzLmJnSW1nLm5hdHVyYWxIZWlnaHQ7XG4gICAgICBjb25zdCBzY2FsZSA9IE1hdGgubWF4KHcgLyBpdywgaCAvIGloKTtcbiAgICAgIGNvbnN0IGR3ID0gaXcgKiBzY2FsZTtcbiAgICAgIGNvbnN0IGRoID0gaWggKiBzY2FsZTtcbiAgICAgIGNvbnN0IGR4ID0gKHcgLSBkdykgKiAwLjU7XG4gICAgICBjb25zdCBkeSA9IChoIC0gZGgpICogMC41O1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJnSW1nLCBkeCwgZHksIGR3LCBkaCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHdhcm0gbW9ybmluZyBzdW5saWdodCB3YXNoIGZyb20gdXBwZXItbGVmdFxuICAgIGNvbnN0IHN1bkdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodyAqIDAuMDgsIGggKiAwLjA2LCAyMCwgdyAqIDAuMjUsIGggKiAwLjIyLCB3ICogMC43Mik7XG4gICAgc3VuR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyMzgsIDIwMiwgMC4xNiknKTtcbiAgICBzdW5HcmFkLmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDI1NSwgMjI0LCAxNzIsIDAuMDQpJyk7XG4gICAgc3VuR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjYsIDE3LCAxMCwgMC4xNCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc3VuR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBEcmF3IHdhcm0gY2VyYW1pYyBjb2ZmZWUgbXVnIG9uIGJvdHRvbS1sZWZ0IGNvcm5lciBvZiB0aGUgZGVza1xuICAgIGNvbnN0IG11ZyA9IHRoaXMuZ2V0TXVnUG9zaXRpb24oKTtcbiAgICBpZiAodGhpcy5tdWdJbWcgJiYgdGhpcy5tdWdJbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDE4LCAxMCwgNCwgMC4zOCknO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxNjtcbiAgICAgIGN0eC5zaGFkb3dPZmZzZXRYID0gNjtcbiAgICAgIGN0eC5zaGFkb3dPZmZzZXRZID0gODtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5tdWdJbWcsIG11Zy54IC0gbXVnLnNpemUgLyAyLCBtdWcueSAtIG11Zy5zaXplIC8gMiwgbXVnLnNpemUsIG11Zy5zaXplKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyByaXNpbmcgY29mZmVlIHN0ZWFtIHdpc3BzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuc3RlYW1QdWZmcykge1xuICAgICAgY29uc3QgdCA9IHAuYWdlIC8gcC5saWZlO1xuICAgICAgY29uc3QgYSA9IHAuYWxwaGEgKiBNYXRoLnNpbih0ICogTWF0aC5QSSk7XG4gICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHAueCwgcC55LCAxLCBwLngsIHAueSwgcC5yYWRpdXMpO1xuICAgICAgZy5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU1LCAyNDksIDIzOCwgJHthLnRvRml4ZWQoMyl9KWApO1xuICAgICAgZy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAyNDksIDIzOCwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgcC5yYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBydWJiZXIgc3RhbXAgKyBlbWVyYWxkIGluayBwYWQgb24gYm90dG9tLXJpZ2h0IGNvcm5lclxuICAgIGNvbnN0IHN0YW1wID0gdGhpcy5nZXRTdGFtcFBvc2l0aW9uKCk7XG4gICAgaWYgKHRoaXMuc3RhbXBJbWcgJiYgdGhpcy5zdGFtcEltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY29uc3QgYm91bmNlID0gMSArIE1hdGguc2luKHRoaXMuc3RhbXBQdWxzZSAqIE1hdGguUEkpICogMC4xMjtcbiAgICAgIGN0eC50cmFuc2xhdGUoc3RhbXAueCwgc3RhbXAueSk7XG4gICAgICBjdHguc2NhbGUoYm91bmNlLCBib3VuY2UpO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMTgsIDEwLCA0LCAwLjM1KSc7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDE0O1xuICAgICAgY3R4LnNoYWRvd09mZnNldFggPSA0O1xuICAgICAgY3R4LnNoYWRvd09mZnNldFkgPSA3O1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLnN0YW1wSW1nLCAtc3RhbXAuc2l6ZSAvIDIsIC1zdGFtcC5zaXplIC8gMiwgc3RhbXAuc2l6ZSwgc3RhbXAuc2l6ZSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFN1bmxpdCBkdXN0IG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuZHVzdE1vdGVzKSB7XG4gICAgICBjb25zdCBmbGlja2VyID0gMC4yNSArIDAuMiAqIE1hdGguc2luKHRoaXMudGltZSAqIDEuNCArIG0ucGhhc2UpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1NSwgMjQzLCAyMTQsICR7ZmxpY2tlci50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhtLngsIG0ueSwgbS5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIEFwcHJvdmFsIHNwYXJrc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwYXJrcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gcy5hZ2UgLyBzLmxpZmUpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LnRyYW5zbGF0ZShzLngsIHMueSk7XG4gICAgICBjdHgucm90YXRlKHMucm90YXRpb24pO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHMuY29sb3I7XG4gICAgICBjdHguZmlsbFJlY3QoLXMuc2l6ZSAvIDIsIC1zLnNpemUgLyAyLCBzLnNpemUsIHMuc2l6ZSAqIDAuNjUpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEJyaWVmVG9rZW4sIFNjZW5hcmlvRGVmIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIHZhbChcbiAgcGxhY2VtZW50czogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgbnVsbD4sXG4gIHRva2Vuc0J5SWQ6IFJlY29yZDxzdHJpbmcsIEJyaWVmVG9rZW4+LFxuICBzbG90SWQ6IHN0cmluZ1xuKTogQnJpZWZUb2tlbiB8IG51bGwge1xuICBjb25zdCB0aWQgPSBwbGFjZW1lbnRzW3Nsb3RJZF07XG4gIHJldHVybiB0aWQgPyB0b2tlbnNCeUlkW3RpZF0gPz8gbnVsbCA6IG51bGw7XG59XG5cbmV4cG9ydCBjb25zdCBTQ0VOQVJJT1M6IFNjZW5hcmlvRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ2NvZmZlZS1icmVha2V2ZW4nLFxuICAgIG51bWJlckxhYmVsOiAnQ0FTRSAwMScsXG4gICAgc2hvcnROYW1lOiAnMDEgQ29mZmVlJyxcbiAgICBkZXBhcnRtZW50OiAnUk9BU1RFUlkgUE9QLVVQIFx1MDBCNyBCUkVBSy1FVkVOJyxcbiAgICB0aXRsZTogJ0JyZWFrLUV2ZW4gQ29mZmVlIFNhbGVzJyxcbiAgICBjYXRlZ29yeTogJ3JhdGUnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdDb3N0ICYgUmV2ZW51ZSBNb2RlbCcsXG4gICAgb2JqZWN0aXZlOiAnQmFsYW5jZSBUb3RhbCBDb3N0IGFnYWluc3QgVG90YWwgUmV2ZW51ZSB0byBmaW5kIHRoZSBicmVhay1ldmVuIGN1cCB2b2x1bWUgKHgpLicsXG4gICAgc2VudGVuY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzEtczEnLFxuICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgIHsgdGV4dDogJ1J1bm5pbmcgdGhlIFNhdHVyZGF5IHNpZGV3YWxrIGVzcHJlc3NvIGNhcnQgcmVxdWlyZXMgJyB9LFxuICAgICAgICAgIHsgdG9rZW5JZDogJ2MxLWZpeGVkJyB9LFxuICAgICAgICAgIHsgdGV4dDogJyBmb3IgdGhlIG1hcmtldCBwZXJtaXQgYW5kIGdlbmVyYXRvciBmdWVsLicgfSxcbiAgICAgICAgXSxcbiAgICAgICAgdmVyaWZpY2F0aW9uUHJvb2Y6ICdGaXhlZCBvdmVyaGVhZCBjb25maXJtZWQ6ICQxMjAuMDAnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMS1zMicsXG4gICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgeyB0ZXh0OiAnRWFjaCBzcGVjaWFsdHkgbGF0dGUgdXNlcyAnIH0sXG4gICAgICAgICAgeyB0b2tlbklkOiAnYzEtdW5pdCcgfSxcbiAgICAgICAgICB7IHRleHQ6ICcgaW4gZXNwcmVzc28gYmVhbnMsIG9hdCBtaWxrLCBhbmQgY29tcG9zdGFibGUgY3Vwcy4nIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHZlcmlmaWNhdGlvblByb29mOiAnNDAgY3VwcyBcdTAwRDcgJDEuNTAvY3VwID0gJDYwLjAwIHZhcmlhYmxlIGNvc3QnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMS1zMycsXG4gICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgeyB0ZXh0OiAnQ3VzdG9tZXJzIHBheSAnIH0sXG4gICAgICAgICAgeyB0b2tlbklkOiAnYzEtcHJpY2UnIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnIGF0IHRoZSB3aW5kb3cuIFNvbHZlIGZvciAnIH0sXG4gICAgICAgICAgeyB0b2tlbklkOiAnYzEteCcgfSxcbiAgICAgICAgICB7IHRleHQ6ICcgd2hlcmUgdG90YWwgY29zdCBlcXVhbHMgdG90YWwgcmV2ZW51ZS4nIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHZlcmlmaWNhdGlvblByb29mOiAnNDAgY3VwcyBcdTAwRDcgJDQuNTAvY3VwID0gJDE4MC4wMCByZXZlbnVlICg9ICQxMjAgKyAkNjApJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB0b2tlbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMS1maXhlZCcsXG4gICAgICAgIGlubGluZVRleHQ6ICckMTIwIGZpeGVkJyxcbiAgICAgICAgY2hpcExhYmVsOiAnJDEyMCcsXG4gICAgICAgIHVuaXQ6ICdmaXhlZCAkJyxcbiAgICAgICAgbnVtZXJpY1ZhbHVlOiAxMjAsXG4gICAgICAgIHJvbGU6ICdmaXhlZCcsXG4gICAgICAgIHNlbnRlbmNlSWQ6ICdjMS1zMScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MxLXVuaXQnLFxuICAgICAgICBpbmxpbmVUZXh0OiAnJDEuNTAgLyBjdXAnLFxuICAgICAgICBjaGlwTGFiZWw6ICckMS41MCcsXG4gICAgICAgIHVuaXQ6ICckL2N1cCBjb3N0JyxcbiAgICAgICAgbnVtZXJpY1ZhbHVlOiAxLjUsXG4gICAgICAgIHJvbGU6ICd1bml0X3JhdGUnLFxuICAgICAgICBzZW50ZW5jZUlkOiAnYzEtczInLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMS1wcmljZScsXG4gICAgICAgIGlubGluZVRleHQ6ICckNC41MCAvIGN1cCcsXG4gICAgICAgIGNoaXBMYWJlbDogJyQ0LjUwJyxcbiAgICAgICAgdW5pdDogJyQvY3VwIHNhbGUnLFxuICAgICAgICBudW1lcmljVmFsdWU6IDQuNSxcbiAgICAgICAgcm9sZTogJ3NhbGVfcmF0ZScsXG4gICAgICAgIHNlbnRlbmNlSWQ6ICdjMS1zMycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MxLXgnLFxuICAgICAgICBpbmxpbmVUZXh0OiAneCBjdXBzJyxcbiAgICAgICAgY2hpcExhYmVsOiAneCcsXG4gICAgICAgIHVuaXQ6ICdjdXBzJyxcbiAgICAgICAgbnVtZXJpY1ZhbHVlOiBudWxsLFxuICAgICAgICBzeW1ib2w6ICd4JyxcbiAgICAgICAgcm9sZTogJ3Vua25vd24nLFxuICAgICAgICBzZW50ZW5jZUlkOiAnYzEtczMnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHNsb3RzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZml4ZWRfY29zdCcsXG4gICAgICAgIGxhYmVsOiAnRml4ZWQgQ29zdCcsXG4gICAgICAgIHVuaXRIaW50OiAnJCcsXG4gICAgICAgIGFjY2VwdGVkVG9rZW5JZHM6IFsnYzEtZml4ZWQnXSxcbiAgICAgICAgbWlzbWF0Y2hIaW50czoge1xuICAgICAgICAgICdjMS11bml0JzogJ0NoZWNrIHVuaXRzOiAkMS41MC9jdXAgaXMgYSBwZXItY3VwIHZhcmlhYmxlIHJhdGUsIG5vdCBhIG9uZS10aW1lIGZpeGVkIGNvc3QuJyxcbiAgICAgICAgICAnYzEtcHJpY2UnOiAnQ2hlY2sgdW5pdHM6ICQ0LjUwL2N1cCBpcyB0aGUgc2VsbGluZyBwcmljZSBwZXIgY3VwLCBub3QgYSBmaXhlZCBvdmVyaGVhZC4nLFxuICAgICAgICAgICdjMS14JzogJ0ZpeGVkIGNvc3QgbXVzdCBiZSBhIGRvbGxhciBhbW91bnQgKCQpLCBub3QgdGhlIHVua25vd24gY3VwIGNvdW50LicsXG4gICAgICAgIH0sXG4gICAgICAgIGRlZmF1bHRNaXNtYXRjaEhpbnQ6ICdQbGFjZSB0aGUgb25lLXRpbWUgZml4ZWQgZG9sbGFyIG92ZXJoZWFkIGluIHRoZSBGaXhlZCBDb3N0IHNsb3QuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndW5pdF9jb3N0JyxcbiAgICAgICAgbGFiZWw6ICdVbml0IENvc3QnLFxuICAgICAgICB1bml0SGludDogJyQvY3VwJyxcbiAgICAgICAgYWNjZXB0ZWRUb2tlbklkczogWydjMS11bml0J10sXG4gICAgICAgIG1pc21hdGNoSGludHM6IHtcbiAgICAgICAgICAnYzEtZml4ZWQnOiAnQ2hlY2sgdW5pdHM6IGZpeGVkIGNvc3QgKCQxMjApIHNob3VsZCBub3QgbXVsdGlwbHkgYnkgY3Vwcy4nLFxuICAgICAgICAgICdjMS1wcmljZSc6ICckNC41MC9jdXAgaXMgcmV2ZW51ZSBjb2xsZWN0ZWQgZnJvbSBjdXN0b21lcnNcdTIwMTRwdXQgdGhlIGluZ3JlZGllbnQgY29zdCBoZXJlLicsXG4gICAgICAgICAgJ2MxLXgnOiAnVW5pdCBjb3N0IHNob3VsZCBiZSBhIGRvbGxhciByYXRlIHBlciBjdXAgKCQvY3VwKSwgbm90IHRoZSBjdXAgY291bnQuJyxcbiAgICAgICAgfSxcbiAgICAgICAgZGVmYXVsdE1pc21hdGNoSGludDogJ1BsYWNlIHRoZSBpbmdyZWRpZW50IGNvc3QgcGVyIGN1cCAoJC9jdXApIGluIHRoZSBVbml0IENvc3Qgc2xvdC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzYWxlX3ByaWNlJyxcbiAgICAgICAgbGFiZWw6ICdTZWxsaW5nIFByaWNlJyxcbiAgICAgICAgdW5pdEhpbnQ6ICckL2N1cCcsXG4gICAgICAgIGFjY2VwdGVkVG9rZW5JZHM6IFsnYzEtcHJpY2UnXSxcbiAgICAgICAgbWlzbWF0Y2hIaW50czoge1xuICAgICAgICAgICdjMS1maXhlZCc6ICdSZXZlbnVlIHBlciBjdXAgbmVlZHMgYSAkL2N1cCByYXRlLCBub3QgdGhlIGZpeGVkIG1hcmtldCBwZXJtaXQuJyxcbiAgICAgICAgICAnYzEtdW5pdCc6ICckMS41MC9jdXAgaXMgeW91ciBicmV3aW5nIGV4cGVuc2VcdTIwMTRyZXZlbnVlIHVzZXMgdGhlIGN1c3RvbWVyIHByaWNlLicsXG4gICAgICAgICAgJ2MxLXgnOiAnUGxhY2UgdGhlIGN1c3RvbWVyIHByaWNlIHBlciBjdXAgKCQvY3VwKSBiZWZvcmUgdGhlIFx1MDBENyB2b2x1bWUgbXVsdGlwbGllci4nLFxuICAgICAgICB9LFxuICAgICAgICBkZWZhdWx0TWlzbWF0Y2hIaW50OiAnUGxhY2UgdGhlIGN1c3RvbWVyIHNlbGxpbmcgcHJpY2UgKCQvY3VwKSBvbiB0aGUgUmV2ZW51ZSBzaWRlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3ZvbHVtZV94JyxcbiAgICAgICAgbGFiZWw6ICdCcmVhay1FdmVuIFZvbCcsXG4gICAgICAgIHVuaXRIaW50OiAnY3VwcycsXG4gICAgICAgIGFjY2VwdGVkVG9rZW5JZHM6IFsnYzEteCddLFxuICAgICAgICBtaXNtYXRjaEhpbnRzOiB7XG4gICAgICAgICAgJ2MxLWZpeGVkJzogJ1RoZSBtdWx0aXBsaWVyIG9uIHRoZSByZXZlbnVlIHNpZGUgbXVzdCBiZSB0aGUgdW5rbm93biB2b2x1bWUgaW4gY3Vwcy4nLFxuICAgICAgICAgICdjMS11bml0JzogJ0NoZWNrIHVuaXRzOiBtdWx0aXBseWluZyAkL2N1cCBieSAkL2N1cCBkb2VzIG5vdCBwcm9kdWNlIGRvbGxhcnMuJyxcbiAgICAgICAgICAnYzEtcHJpY2UnOiAnWW91IGFscmVhZHkgaGF2ZSBhIHByaWNlIHJhdGVcdTIwMTRtdWx0aXBseSBieSB0aGUgdW5rbm93biB2b2x1bWUgKHggY3VwcykuJyxcbiAgICAgICAgfSxcbiAgICAgICAgZGVmYXVsdE1pc21hdGNoSGludDogJ011bHRpcGx5IFNlbGxpbmcgUHJpY2UgYnkgdGhlIHVua25vd24gY3VwIHZvbHVtZSAoeCBjdXBzKS4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGxoc1BhcnRzOiBbXG4gICAgICB7IGtpbmQ6ICdzbG90Jywgc2xvdElkOiAnZml4ZWRfY29zdCcgfSxcbiAgICAgIHsga2luZDogJ29wJywgdGV4dDogJysnIH0sXG4gICAgICB7IGtpbmQ6ICdzbG90Jywgc2xvdElkOiAndW5pdF9jb3N0JyB9LFxuICAgICAgeyBraW5kOiAnb3AnLCB0ZXh0OiAnXHUwMEQ3JyB9LFxuICAgICAgeyBraW5kOiAndmFyJywgdGV4dDogJ3gnIH0sXG4gICAgXSxcbiAgICByaHNQYXJ0czogW1xuICAgICAgeyBraW5kOiAnc2xvdCcsIHNsb3RJZDogJ3NhbGVfcHJpY2UnIH0sXG4gICAgICB7IGtpbmQ6ICdvcCcsIHRleHQ6ICdcdTAwRDcnIH0sXG4gICAgICB7IGtpbmQ6ICdzbG90Jywgc2xvdElkOiAndm9sdW1lX3gnIH0sXG4gICAgXSxcbiAgICBzb2x1dGlvbjoge1xuICAgICAgdmFyaWFibGVMYWJlbDogJ0JyZWFrLUV2ZW4gVm9sdW1lJyxcbiAgICAgIHNvbHZlZFZhbHVlVGV4dDogJ3ggPSA0MCBjdXBzJyxcbiAgICAgIGVxdWF0aW9uRXhwYW5kZWQ6ICckMTIwICsgJDEuNTAoNDApID0gJDQuNTAoNDApJyxcbiAgICAgIGxoc051bWVyaWNMYWJlbDogJyQxODAuMDAgQ29zdCcsXG4gICAgICByaHNOdW1lcmljTGFiZWw6ICckMTgwLjAwIFJldmVudWUnLFxuICAgICAgZGVjaXNpb25Ob3RlOiAnQ29tbWl0IGZ1bmRzOiBzZWxsaW5nIDQwIGxhdHRlcyBjb3ZlcnMgYWxsIHBlcm1pdCAmIGluZ3JlZGllbnQgY29zdHMuJyxcbiAgICB9LFxuICAgIGV2YWx1YXRlQmFsYW5jZTogKHBsYWNlbWVudHMsIHRva2Vuc0J5SWQpID0+IHtcbiAgICAgIGNvbnN0IGYgPSB2YWwocGxhY2VtZW50cywgdG9rZW5zQnlJZCwgJ2ZpeGVkX2Nvc3QnKTtcbiAgICAgIGNvbnN0IHUgPSB2YWwocGxhY2VtZW50cywgdG9rZW5zQnlJZCwgJ3VuaXRfY29zdCcpO1xuICAgICAgY29uc3QgcCA9IHZhbChwbGFjZW1lbnRzLCB0b2tlbnNCeUlkLCAnc2FsZV9wcmljZScpO1xuICAgICAgY29uc3QgdiA9IHZhbChwbGFjZW1lbnRzLCB0b2tlbnNCeUlkLCAndm9sdW1lX3gnKTtcbiAgICAgIGNvbnN0IGxoc1ZhbCA9IChmPy5udW1lcmljVmFsdWUgPz8gMCkgKyAodT8ubnVtZXJpY1ZhbHVlID8/IDApICogNDA7XG4gICAgICBjb25zdCByaHNWYWwgPSAocD8ubnVtZXJpY1ZhbHVlID8/IDApICogKHY/LnN5bWJvbCA9PT0gJ3gnID8gNDAgOiB2Py5udW1lcmljVmFsdWUgPz8gMCk7XG4gICAgICBjb25zdCBkaWZmID0gcmhzVmFsIC0gbGhzVmFsO1xuICAgICAgY29uc3QgdGlsdCA9IE1hdGgubWF4KC0xLCBNYXRoLm1pbigxLCBkaWZmIC8gMTgwKSk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBsaHNMYWJlbDogZiB8fCB1ID8gYCQke2xoc1ZhbC50b0ZpeGVkKDApfSBDb3N0YCA6ICdUb3RhbCBDb3N0JyxcbiAgICAgICAgcmhzTGFiZWw6IHAgfHwgdiA/IGAkJHtyaHNWYWwudG9GaXhlZCgwKX0gUmV2YCA6ICdUb3RhbCBSZXZlbnVlJyxcbiAgICAgICAgdGlsdCxcbiAgICAgIH07XG4gICAgfSxcbiAgfSxcblxuICB7XG4gICAgaWQ6ICdwaXBlLXdvcmstcmF0ZScsXG4gICAgbnVtYmVyTGFiZWw6ICdDQVNFIDAyJyxcbiAgICBzaG9ydE5hbWU6ICcwMiBQaXBlcycsXG4gICAgZGVwYXJ0bWVudDogJ0JSRVdFUlkgVEFOSyBST09NIFx1MDBCNyBXT1JLIFJBVEUnLFxuICAgIHRpdGxlOiAnQ29tYmluZWQgUGlwZS1GaWxsIFdvcmsgUmF0ZXMnLFxuICAgIGNhdGVnb3J5OiAnd29yaycsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0NvbWJpbmVkIFdvcmsgTW9kZWwnLFxuICAgIG9iamVjdGl2ZTogJ1N1bSBib3RoIGhvdXJseSBmaWxsIHJhdGVzIGFuZCBtdWx0aXBseSBieSB0aW1lICh0KSB0byBjb21wbGV0ZSAxIGZ1bGwgY29sZC1icmV3IHRhbmsuJyxcbiAgICBzZW50ZW5jZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMi1zMScsXG4gICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgeyB0ZXh0OiAnVGhlIG1haW4gYnJhc3MgaW5sZXQgZmlsbHMgdGhlIHJlc2VydmUgdGFuayBhbG9uZSBpbiA2IGhvdXJzLCBhIHJhdGUgb2YgJyB9LFxuICAgICAgICAgIHsgdG9rZW5JZDogJ2MyLXJhdGVBJyB9LFxuICAgICAgICAgIHsgdGV4dDogJy4nIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHZlcmlmaWNhdGlvblByb29mOiAnTWFpbiBpbmxldCBpbiAyIGhyczogMiBcdTAwRDcgKDEvNikgPSAxLzMgb2YgdGFuaycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MyLXMyJyxcbiAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICB7IHRleHQ6ICdBbiBhdXhpbGlhcnkgZmlsdGVyIGxpbmUgZmlsbHMgdGhlIHNhbWUgdGFuayBhbG9uZSBpbiAzIGhvdXJzLCBhZGRpbmcgJyB9LFxuICAgICAgICAgIHsgdG9rZW5JZDogJ2MyLXJhdGVCJyB9LFxuICAgICAgICAgIHsgdGV4dDogJy4nIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHZlcmlmaWNhdGlvblByb29mOiAnQXV4aWxpYXJ5IGxpbmUgaW4gMiBocnM6IDIgXHUwMEQ3ICgxLzMpID0gMi8zIG9mIHRhbmsnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMi1zMycsXG4gICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgeyB0ZXh0OiAnT3BlbmluZyBib3RoIHZhbHZlcyB0b2dldGhlciBmb3IgJyB9LFxuICAgICAgICAgIHsgdG9rZW5JZDogJ2MyLXRpbWUnIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnIGZpbGxzIGV4YWN0bHkgJyB9LFxuICAgICAgICAgIHsgdG9rZW5JZDogJ2MyLWpvYicgfSxcbiAgICAgICAgICB7IHRleHQ6ICcuJyB9LFxuICAgICAgICBdLFxuICAgICAgICB2ZXJpZmljYXRpb25Qcm9vZjogJ0NvbWJpbmVkIG91dHB1dDogMS8zICsgMi8zID0gMSBmdWxsIHRhbmsgaW4gMiBocnMnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHRva2VuczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2MyLXJhdGVBJyxcbiAgICAgICAgaW5saW5lVGV4dDogJzEvNiB0YW5rL2hyJyxcbiAgICAgICAgY2hpcExhYmVsOiAnMS82JyxcbiAgICAgICAgdW5pdDogJ3RhbmsvaHInLFxuICAgICAgICBudW1lcmljVmFsdWU6IDEgLyA2LFxuICAgICAgICByb2xlOiAnd29ya19yYXRlJyxcbiAgICAgICAgc2VudGVuY2VJZDogJ2MyLXMxJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzItcmF0ZUInLFxuICAgICAgICBpbmxpbmVUZXh0OiAnMS8zIHRhbmsvaHInLFxuICAgICAgICBjaGlwTGFiZWw6ICcxLzMnLFxuICAgICAgICB1bml0OiAndGFuay9ocicsXG4gICAgICAgIG51bWVyaWNWYWx1ZTogMSAvIDMsXG4gICAgICAgIHJvbGU6ICd3b3JrX3JhdGUnLFxuICAgICAgICBzZW50ZW5jZUlkOiAnYzItczInLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMi10aW1lJyxcbiAgICAgICAgaW5saW5lVGV4dDogJ3QgaHJzJyxcbiAgICAgICAgY2hpcExhYmVsOiAndCcsXG4gICAgICAgIHVuaXQ6ICdocnMnLFxuICAgICAgICBudW1lcmljVmFsdWU6IG51bGwsXG4gICAgICAgIHN5bWJvbDogJ3QnLFxuICAgICAgICByb2xlOiAndGltZScsXG4gICAgICAgIHNlbnRlbmNlSWQ6ICdjMi1zMycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MyLWpvYicsXG4gICAgICAgIGlubGluZVRleHQ6ICcxIGZ1bGwgdGFuaycsXG4gICAgICAgIGNoaXBMYWJlbDogJzEnLFxuICAgICAgICB1bml0OiAnZnVsbCB0YW5rJyxcbiAgICAgICAgbnVtZXJpY1ZhbHVlOiAxLFxuICAgICAgICByb2xlOiAnam9iJyxcbiAgICAgICAgc2VudGVuY2VJZDogJ2MyLXMzJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBzbG90czogW1xuICAgICAge1xuICAgICAgICBpZDogJ3JhdGVfYScsXG4gICAgICAgIGxhYmVsOiAnUGlwZSBBIFJhdGUnLFxuICAgICAgICB1bml0SGludDogJ3RhbmsvaHInLFxuICAgICAgICBhY2NlcHRlZFRva2VuSWRzOiBbJ2MyLXJhdGVBJywgJ2MyLXJhdGVCJ10sXG4gICAgICAgIGNvbW11dGF0aXZlR3JvdXA6ICdwaXBlLXJhdGVzJyxcbiAgICAgICAgbWlzbWF0Y2hIaW50czoge1xuICAgICAgICAgICdjMi10aW1lJzogJ0NoZWNrIHVuaXRzOiBob3VycyAodCkgbXVsdGlwbHkgdGhlIGNvbWJpbmVkIHJhdGUgcmF0aGVyIHRoYW4gYWRkaW5nIHRvIGl0LicsXG4gICAgICAgICAgJ2MyLWpvYic6ICcxIGZ1bGwgdGFuayBpcyB0aGUgdG90YWwgY29tcGxldGVkIGpvYiBvbiB0aGUgcmlnaHQgc2lkZSwgbm90IGFuIGhvdXJseSByYXRlLicsXG4gICAgICAgIH0sXG4gICAgICAgIGRlZmF1bHRNaXNtYXRjaEhpbnQ6ICdQbGFjZSBhbiBob3VybHkgZmlsbCByYXRlICh0YW5rL2hyKSBpbnNpZGUgdGhlIGNvbWJpbmVkIHJhdGUgc3VtLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3JhdGVfYicsXG4gICAgICAgIGxhYmVsOiAnUGlwZSBCIFJhdGUnLFxuICAgICAgICB1bml0SGludDogJ3RhbmsvaHInLFxuICAgICAgICBhY2NlcHRlZFRva2VuSWRzOiBbJ2MyLXJhdGVBJywgJ2MyLXJhdGVCJ10sXG4gICAgICAgIGNvbW11dGF0aXZlR3JvdXA6ICdwaXBlLXJhdGVzJyxcbiAgICAgICAgbWlzbWF0Y2hIaW50czoge1xuICAgICAgICAgICdjMi10aW1lJzogJ0NoZWNrIHVuaXRzOiBob3VycyAodCkgbXVsdGlwbHkgdGhlIGNvbWJpbmVkIHJhdGUgcmF0aGVyIHRoYW4gYWRkaW5nIHRvIGl0LicsXG4gICAgICAgICAgJ2MyLWpvYic6ICcxIGZ1bGwgdGFuayBpcyB0aGUgdGFyZ2V0IGpvYiB2b2x1bWUsIG5vdCBhbiBob3VybHkgcGlwZSByYXRlLicsXG4gICAgICAgIH0sXG4gICAgICAgIGRlZmF1bHRNaXNtYXRjaEhpbnQ6ICdQbGFjZSB0aGUgc2Vjb25kIHBpcGUgZmlsbCByYXRlICh0YW5rL2hyKSBoZXJlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NoYXJlZF90aW1lJyxcbiAgICAgICAgbGFiZWw6ICdFbGFwc2VkIFRpbWUnLFxuICAgICAgICB1bml0SGludDogJ2hycycsXG4gICAgICAgIGFjY2VwdGVkVG9rZW5JZHM6IFsnYzItdGltZSddLFxuICAgICAgICBtaXNtYXRjaEhpbnRzOiB7XG4gICAgICAgICAgJ2MyLXJhdGVBJzogJ1lvdSBuZWVkIHRpbWUgaW4gaG91cnMgKHQgaHJzKSB0byBjYW5jZWwgL2hyIGludG8gdG90YWwgdGFua3MgZmlsbGVkLicsXG4gICAgICAgICAgJ2MyLXJhdGVCJzogJ1lvdSBuZWVkIHRpbWUgaW4gaG91cnMgKHQgaHJzKSB0byBjYW5jZWwgL2hyIGludG8gdG90YWwgdGFua3MgZmlsbGVkLicsXG4gICAgICAgICAgJ2MyLWpvYic6ICcxIGZ1bGwgdGFuayBpcyB0aGUgZmluaXNoZWQgdGFyZ2V0LCBub3QgdGhlIHVua25vd24gZmlsbCB0aW1lLicsXG4gICAgICAgIH0sXG4gICAgICAgIGRlZmF1bHRNaXNtYXRjaEhpbnQ6ICdNdWx0aXBseSB0aGUgY29tYmluZWQgcmF0ZSBieSB0aGUgc2hhcmVkIGVsYXBzZWQgdGltZSAodCBocnMpLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3RvdGFsX2pvYicsXG4gICAgICAgIGxhYmVsOiAnVGFyZ2V0IEpvYicsXG4gICAgICAgIHVuaXRIaW50OiAndGFua3MnLFxuICAgICAgICBhY2NlcHRlZFRva2VuSWRzOiBbJ2MyLWpvYiddLFxuICAgICAgICBtaXNtYXRjaEhpbnRzOiB7XG4gICAgICAgICAgJ2MyLXJhdGVBJzogJ1RoZSByaWdodCBzaWRlIHJlcHJlc2VudHMgdGhlIGNvbXBsZXRlZCBqb2IgKDEgZnVsbCB0YW5rKSwgbm90IGFuIGhvdXJseSByYXRlLicsXG4gICAgICAgICAgJ2MyLXJhdGVCJzogJ1RoZSByaWdodCBzaWRlIHJlcHJlc2VudHMgdGhlIGNvbXBsZXRlZCBqb2IgKDEgZnVsbCB0YW5rKSwgbm90IGFuIGhvdXJseSByYXRlLicsXG4gICAgICAgICAgJ2MyLXRpbWUnOiAnVGltZSAodCBocnMpIGJlbG9uZ3Mgb24gdGhlIGxlZnQgbXVsdGlwbHlpbmcgdGhlIGNvbWJpbmVkIGZpbGwgcmF0ZS4nLFxuICAgICAgICB9LFxuICAgICAgICBkZWZhdWx0TWlzbWF0Y2hIaW50OiAnU2V0IHRoZSByaWdodCBzaWRlIGVxdWFsIHRvIHRoZSBjb21wbGV0ZWQgam9iICgxIGZ1bGwgdGFuaykuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBsaHNQYXJ0czogW1xuICAgICAgeyBraW5kOiAnb3AnLCB0ZXh0OiAnKCcgfSxcbiAgICAgIHsga2luZDogJ3Nsb3QnLCBzbG90SWQ6ICdyYXRlX2EnIH0sXG4gICAgICB7IGtpbmQ6ICdvcCcsIHRleHQ6ICcrJyB9LFxuICAgICAgeyBraW5kOiAnc2xvdCcsIHNsb3RJZDogJ3JhdGVfYicgfSxcbiAgICAgIHsga2luZDogJ29wJywgdGV4dDogJyknIH0sXG4gICAgICB7IGtpbmQ6ICdvcCcsIHRleHQ6ICdcdTAwRDcnIH0sXG4gICAgICB7IGtpbmQ6ICdzbG90Jywgc2xvdElkOiAnc2hhcmVkX3RpbWUnIH0sXG4gICAgXSxcbiAgICByaHNQYXJ0czogW3sga2luZDogJ3Nsb3QnLCBzbG90SWQ6ICd0b3RhbF9qb2InIH1dLFxuICAgIHNvbHV0aW9uOiB7XG4gICAgICB2YXJpYWJsZUxhYmVsOiAnQ29tYmluZWQgRmlsbCBUaW1lJyxcbiAgICAgIHNvbHZlZFZhbHVlVGV4dDogJ3QgPSAyIGhvdXJzJyxcbiAgICAgIGVxdWF0aW9uRXhwYW5kZWQ6ICcoMS82ICsgMS8zKSBcdTAwRDcgMiA9IDEgdGFuaycsXG4gICAgICBsaHNOdW1lcmljTGFiZWw6ICcxLjAwIFRhbmsgRmlsbGVkJyxcbiAgICAgIHJoc051bWVyaWNMYWJlbDogJzEuMDAgVGFyZ2V0IFRhbmsnLFxuICAgICAgZGVjaXNpb25Ob3RlOiAnU2NoZWR1bGUgc2hpZnQ6IHJlc2VydmUgdGFuayBmaWxscyBjb21wbGV0ZWx5IGluIDIuMCBob3VycyB3aXRoIGJvdGggdmFsdmVzIG9wZW4uJyxcbiAgICB9LFxuICAgIGV2YWx1YXRlQmFsYW5jZTogKHBsYWNlbWVudHMsIHRva2Vuc0J5SWQpID0+IHtcbiAgICAgIGNvbnN0IGEgPSB2YWwocGxhY2VtZW50cywgdG9rZW5zQnlJZCwgJ3JhdGVfYScpO1xuICAgICAgY29uc3QgYiA9IHZhbChwbGFjZW1lbnRzLCB0b2tlbnNCeUlkLCAncmF0ZV9iJyk7XG4gICAgICBjb25zdCB0ID0gdmFsKHBsYWNlbWVudHMsIHRva2Vuc0J5SWQsICdzaGFyZWRfdGltZScpO1xuICAgICAgY29uc3QgaiA9IHZhbChwbGFjZW1lbnRzLCB0b2tlbnNCeUlkLCAndG90YWxfam9iJyk7XG4gICAgICBjb25zdCBsaHNWYWwgPSAoKGE/Lm51bWVyaWNWYWx1ZSA/PyAwKSArIChiPy5udW1lcmljVmFsdWUgPz8gMCkpICogKHQ/LnN5bWJvbCA9PT0gJ3QnID8gMiA6IHQ/Lm51bWVyaWNWYWx1ZSA/PyAwKTtcbiAgICAgIGNvbnN0IHJoc1ZhbCA9IGo/Lm51bWVyaWNWYWx1ZSA/PyAwO1xuICAgICAgY29uc3QgZGlmZiA9IHJoc1ZhbCAtIGxoc1ZhbDtcbiAgICAgIGNvbnN0IHRpbHQgPSBNYXRoLm1heCgtMSwgTWF0aC5taW4oMSwgZGlmZikpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgbGhzTGFiZWw6IGEgfHwgYiB8fCB0ID8gYCR7bGhzVmFsLnRvRml4ZWQoMil9IFRhbmtgIDogJ1dvcmsgRG9uZScsXG4gICAgICAgIHJoc0xhYmVsOiBqID8gYCR7cmhzVmFsLnRvRml4ZWQoMil9IFRhcmdldGAgOiAnVGFyZ2V0IEpvYicsXG4gICAgICAgIHRpbHQsXG4gICAgICB9O1xuICAgIH0sXG4gIH0sXG5cbiAge1xuICAgIGlkOiAnc29sdXRpb24tbWl4dHVyZScsXG4gICAgbnVtYmVyTGFiZWw6ICdDQVNFIDAzJyxcbiAgICBzaG9ydE5hbWU6ICcwMyBNaXh0dXJlJyxcbiAgICBkZXBhcnRtZW50OiAnQk9UQU5JQ0FMIExBQiBcdTAwQjcgU09MVVRJT04gTUlYVFVSRScsXG4gICAgdGl0bGU6ICdCb3RhbmljYWwgQ29uY2VudHJhdGUgQmxlbmQnLFxuICAgIGNhdGVnb3J5OiAnbWl4dHVyZScsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0NvbmNlbnRyYXRpb24gTW9kZWwnLFxuICAgIG9iamVjdGl2ZTogJ0JhbGFuY2UgcHVyZSBleHRyYWN0IGxpdGVycyBmcm9tIHRoZSBiYXNlIGFuZCBib29zdGVyIGFnYWluc3QgdGhlIGZpbmFsIDMwJSBiYXRjaC4nLFxuICAgIHNlbnRlbmNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2MzLXMxJyxcbiAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICB7IHRleHQ6ICdUaGUgYmxlbmRpbmcgdmF0IHN0YXJ0cyB3aXRoICcgfSxcbiAgICAgICAgICB7IHRva2VuSWQ6ICdjMy12b2xBJyB9LFxuICAgICAgICAgIHsgdGV4dDogJyBvZiBhIG1pbGQgJyB9LFxuICAgICAgICAgIHsgdG9rZW5JZDogJ2MzLWNvbmNBJyB9LFxuICAgICAgICAgIHsgdGV4dDogJyBib3RhbmljYWwgYmFzZS4nIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHZlcmlmaWNhdGlvblByb29mOiAnQmFzZSBleHRyYWN0OiAxMCBMIFx1MDBENyAyMCUgPSAyLjAgTCBwdXJlIGJvdGFuaWNhbCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MzLXMyJyxcbiAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICB7IHRleHQ6ICdUaGUgY2hlbWlzdCBwb3VycyBpbiB4IEwgb2YgYSBzdHJvbmdlciAnIH0sXG4gICAgICAgICAgeyB0b2tlbklkOiAnYzMtY29uY0InIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnIGNvbmNlbnRyYXRlIGJvb3N0ZXIuJyB9LFxuICAgICAgICBdLFxuICAgICAgICB2ZXJpZmljYXRpb25Qcm9vZjogJ0Jvb3N0ZXIgZXh0cmFjdDogNSBMIFx1MDBENyA1MCUgPSAyLjUgTCBwdXJlIGJvdGFuaWNhbCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MzLXMzJyxcbiAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICB7IHRleHQ6ICdUaGUgZmluaXNoZWQgKDEwICsgeCkgTCBiYXRjaCBtdXN0IHRlc3QgYXQgZXhhY3RseSAnIH0sXG4gICAgICAgICAgeyB0b2tlbklkOiAnYzMtdGFyZ2V0JyB9LFxuICAgICAgICAgIHsgdGV4dDogJyBiZWZvcmUgYm90dGxpbmcuJyB9LFxuICAgICAgICBdLFxuICAgICAgICB2ZXJpZmljYXRpb25Qcm9vZjogJ0ZpbmFsIGJhdGNoOiAxNSBMIFx1MDBENyAzMCUgPSA0LjUgTCAoPSAyLjAgTCArIDIuNSBMKScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdG9rZW5zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzMtdm9sQScsXG4gICAgICAgIGlubGluZVRleHQ6ICcxMCBMJyxcbiAgICAgICAgY2hpcExhYmVsOiAnMTAgTCcsXG4gICAgICAgIHVuaXQ6ICdiYXNlIHZvbCcsXG4gICAgICAgIG51bWVyaWNWYWx1ZTogMTAsXG4gICAgICAgIHJvbGU6ICd2b2x1bWUnLFxuICAgICAgICBzZW50ZW5jZUlkOiAnYzMtczEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMy1jb25jQScsXG4gICAgICAgIGlubGluZVRleHQ6ICcyMCUgYmFzZScsXG4gICAgICAgIGNoaXBMYWJlbDogJzAuMjAnLFxuICAgICAgICB1bml0OiAnMjAlIGNvbmMnLFxuICAgICAgICBudW1lcmljVmFsdWU6IDAuMixcbiAgICAgICAgcm9sZTogJ2NvbmNlbnRyYXRpb24nLFxuICAgICAgICBzZW50ZW5jZUlkOiAnYzMtczEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMy1jb25jQicsXG4gICAgICAgIGlubGluZVRleHQ6ICc1MCUgYm9vc3RlcicsXG4gICAgICAgIGNoaXBMYWJlbDogJzAuNTAnLFxuICAgICAgICB1bml0OiAnNTAlIGNvbmMnLFxuICAgICAgICBudW1lcmljVmFsdWU6IDAuNSxcbiAgICAgICAgcm9sZTogJ2NvbmNlbnRyYXRpb24nLFxuICAgICAgICBzZW50ZW5jZUlkOiAnYzMtczInLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMy10YXJnZXQnLFxuICAgICAgICBpbmxpbmVUZXh0OiAnMzAlIHRhcmdldCcsXG4gICAgICAgIGNoaXBMYWJlbDogJzAuMzAnLFxuICAgICAgICB1bml0OiAnMzAlIGZpbmFsJyxcbiAgICAgICAgbnVtZXJpY1ZhbHVlOiAwLjMsXG4gICAgICAgIHJvbGU6ICdjb25jZW50cmF0aW9uJyxcbiAgICAgICAgc2VudGVuY2VJZDogJ2MzLXMzJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBzbG90czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2Jhc2Vfdm9sJyxcbiAgICAgICAgbGFiZWw6ICdCYXNlIFZvbHVtZScsXG4gICAgICAgIHVuaXRIaW50OiAnTCcsXG4gICAgICAgIGFjY2VwdGVkVG9rZW5JZHM6IFsnYzMtdm9sQSddLFxuICAgICAgICBtaXNtYXRjaEhpbnRzOiB7XG4gICAgICAgICAgJ2MzLWNvbmNBJzogJ0NoZWNrIHVuaXRzOiBwbGFjZSB0aGUgc3RhcnRpbmcgbGl0ZXIgdm9sdW1lICgxMCBMKSBiZWZvcmUgdGhlIGJhc2UgJS4nLFxuICAgICAgICAgICdjMy1jb25jQic6ICdDaGVjayB1bml0czogYSBjb25jZW50cmF0aW9uICUgY2Fubm90IHJlcGxhY2UgdGhlIGJhc2Ugdm9sdW1lIGluIGxpdGVycy4nLFxuICAgICAgICAgICdjMy10YXJnZXQnOiAnQ2hlY2sgdW5pdHM6IDMwJSBpcyB0aGUgZmluYWwgYmF0Y2ggY29uY2VudHJhdGlvbiwgbm90IGEgbGl0ZXIgdm9sdW1lLicsXG4gICAgICAgIH0sXG4gICAgICAgIGRlZmF1bHRNaXNtYXRjaEhpbnQ6ICdQbGFjZSB0aGUgc3RhcnRpbmcgYmFzZSB2b2x1bWUgKDEwIEwpIGhlcmUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYmFzZV9jb25jJyxcbiAgICAgICAgbGFiZWw6ICdCYXNlIENvbmMuJyxcbiAgICAgICAgdW5pdEhpbnQ6ICclJyxcbiAgICAgICAgYWNjZXB0ZWRUb2tlbklkczogWydjMy1jb25jQSddLFxuICAgICAgICBtaXNtYXRjaEhpbnRzOiB7XG4gICAgICAgICAgJ2MzLXZvbEEnOiAnMTAgTCBpcyB0aGUgdm9sdW1lXHUyMDE0bXVsdGlwbHkgaXQgYnkgdGhlIDIwJSBiYXNlIGNvbmNlbnRyYXRpb24uJyxcbiAgICAgICAgICAnYzMtY29uY0InOiAnNTAlIGJlbG9uZ3MgdG8gdGhlIGJvb3N0ZXIgKHggTCksIG5vdCB0aGUgMTAgTCBiYXNlIGJhdGNoLicsXG4gICAgICAgICAgJ2MzLXRhcmdldCc6ICczMCUgaXMgdGhlIHRhcmdldCBjb25jZW50cmF0aW9uIG9mIHRoZSBjb21iaW5lZCAoMTAgKyB4KSBMIGJhdGNoLicsXG4gICAgICAgIH0sXG4gICAgICAgIGRlZmF1bHRNaXNtYXRjaEhpbnQ6ICdQYWlyIHRoZSAxMCBMIGJhc2Ugd2l0aCBpdHMgMjAlIGNvbmNlbnRyYXRpb24uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYm9vc3RfY29uYycsXG4gICAgICAgIGxhYmVsOiAnQm9vc3RlciBDb25jLicsXG4gICAgICAgIHVuaXRIaW50OiAnJScsXG4gICAgICAgIGFjY2VwdGVkVG9rZW5JZHM6IFsnYzMtY29uY0InXSxcbiAgICAgICAgbWlzbWF0Y2hIaW50czoge1xuICAgICAgICAgICdjMy12b2xBJzogJ0NoZWNrIHVuaXRzOiB4IEwgaXMgYWxyZWFkeSBhIHZvbHVtZVx1MjAxNG11bHRpcGx5IGJ5IHRoZSBib29zdGVyICUuJyxcbiAgICAgICAgICAnYzMtY29uY0EnOiAnMjAlIGlzIHRoZSBiYXNlIGNvbmNlbnRyYXRpb247IHggTCBpcyB0aGUgNTAlIGJvb3N0ZXIuJyxcbiAgICAgICAgICAnYzMtdGFyZ2V0JzogJzMwJSBpcyB0aGUgZmluYWwgdGFyZ2V0IGNvbmNlbnRyYXRpb24sIG5vdCB0aGUgaW5jb21pbmcgYm9vc3Rlci4nLFxuICAgICAgICB9LFxuICAgICAgICBkZWZhdWx0TWlzbWF0Y2hIaW50OiAnTXVsdGlwbHkgdGhlIGFkZGVkIGJvb3N0ZXIgdm9sdW1lICh4IEwpIGJ5IDUwJS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0YXJnZXRfY29uYycsXG4gICAgICAgIGxhYmVsOiAnVGFyZ2V0IENvbmMuJyxcbiAgICAgICAgdW5pdEhpbnQ6ICclJyxcbiAgICAgICAgYWNjZXB0ZWRUb2tlbklkczogWydjMy10YXJnZXQnXSxcbiAgICAgICAgbWlzbWF0Y2hIaW50czoge1xuICAgICAgICAgICdjMy12b2xBJzogJ0NoZWNrIHVuaXRzOiAoMTAgKyB4KSBMIGlzIGFscmVhZHkgdG90YWwgdm9sdW1lXHUyMDE0bXVsdGlwbHkgYnkgdGhlIHRhcmdldCAlLicsXG4gICAgICAgICAgJ2MzLWNvbmNBJzogJzIwJSBpcyB0aGUgc3RhcnRpbmcgYmFzZTsgdGhlIGZpbmlzaGVkIGJhdGNoIG11c3QgaGl0IDMwJS4nLFxuICAgICAgICAgICdjMy1jb25jQic6ICc1MCUgaXMgdGhlIHJhdyBib29zdGVyOyB0aGUgZmluaXNoZWQgYmxlbmQgdGFyZ2V0cyAzMCUuJyxcbiAgICAgICAgfSxcbiAgICAgICAgZGVmYXVsdE1pc21hdGNoSGludDogJ011bHRpcGx5IHRvdGFsIGJhdGNoIHZvbHVtZSAoMTAgKyB4KSBieSB0aGUgMzAlIHRhcmdldCBjb25jZW50cmF0aW9uLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgbGhzUGFydHM6IFtcbiAgICAgIHsga2luZDogJ3Nsb3QnLCBzbG90SWQ6ICdiYXNlX3ZvbCcgfSxcbiAgICAgIHsga2luZDogJ29wJywgdGV4dDogJ1x1MDBENycgfSxcbiAgICAgIHsga2luZDogJ3Nsb3QnLCBzbG90SWQ6ICdiYXNlX2NvbmMnIH0sXG4gICAgICB7IGtpbmQ6ICdvcCcsIHRleHQ6ICcrJyB9LFxuICAgICAgeyBraW5kOiAndmFyJywgdGV4dDogJ3gnIH0sXG4gICAgICB7IGtpbmQ6ICdvcCcsIHRleHQ6ICdcdTAwRDcnIH0sXG4gICAgICB7IGtpbmQ6ICdzbG90Jywgc2xvdElkOiAnYm9vc3RfY29uYycgfSxcbiAgICBdLFxuICAgIHJoc1BhcnRzOiBbXG4gICAgICB7IGtpbmQ6ICd2YXInLCB0ZXh0OiAnKDEwICsgeCknIH0sXG4gICAgICB7IGtpbmQ6ICdvcCcsIHRleHQ6ICdcdTAwRDcnIH0sXG4gICAgICB7IGtpbmQ6ICdzbG90Jywgc2xvdElkOiAndGFyZ2V0X2NvbmMnIH0sXG4gICAgXSxcbiAgICBzb2x1dGlvbjoge1xuICAgICAgdmFyaWFibGVMYWJlbDogJ0Jvb3N0ZXIgUmVxdWlyZWQnLFxuICAgICAgc29sdmVkVmFsdWVUZXh0OiAneCA9IDUgTCBib29zdGVyJyxcbiAgICAgIGVxdWF0aW9uRXhwYW5kZWQ6ICcxMCgwLjIwKSArIDUoMC41MCkgPSAxNSgwLjMwKScsXG4gICAgICBsaHNOdW1lcmljTGFiZWw6ICc0LjUwIEwgUHVyZScsXG4gICAgICByaHNOdW1lcmljTGFiZWw6ICc0LjUwIEwgUHVyZScsXG4gICAgICBkZWNpc2lvbk5vdGU6ICdBcHByb3ZlIGJhdGNoOiBhZGQgNSBMIG9mIDUwJSBib29zdGVyIHRvIHByb2R1Y2UgMTUgTCBhdCBleGFjdGx5IDMwJS4nLFxuICAgIH0sXG4gICAgZXZhbHVhdGVCYWxhbmNlOiAocGxhY2VtZW50cywgdG9rZW5zQnlJZCkgPT4ge1xuICAgICAgY29uc3QgdkEgPSB2YWwocGxhY2VtZW50cywgdG9rZW5zQnlJZCwgJ2Jhc2Vfdm9sJyk7XG4gICAgICBjb25zdCBjQSA9IHZhbChwbGFjZW1lbnRzLCB0b2tlbnNCeUlkLCAnYmFzZV9jb25jJyk7XG4gICAgICBjb25zdCBjQiA9IHZhbChwbGFjZW1lbnRzLCB0b2tlbnNCeUlkLCAnYm9vc3RfY29uYycpO1xuICAgICAgY29uc3QgY1QgPSB2YWwocGxhY2VtZW50cywgdG9rZW5zQnlJZCwgJ3RhcmdldF9jb25jJyk7XG4gICAgICBjb25zdCBsaHNWYWwgPSAodkE/Lm51bWVyaWNWYWx1ZSA/PyAwKSAqIChjQT8ubnVtZXJpY1ZhbHVlID8/IDApICsgNSAqIChjQj8ubnVtZXJpY1ZhbHVlID8/IDApO1xuICAgICAgY29uc3QgcmhzVmFsID0gMTUgKiAoY1Q/Lm51bWVyaWNWYWx1ZSA/PyAwKTtcbiAgICAgIGNvbnN0IGRpZmYgPSByaHNWYWwgLSBsaHNWYWw7XG4gICAgICBjb25zdCB0aWx0ID0gTWF0aC5tYXgoLTEsIE1hdGgubWluKDEsIGRpZmYgLyA0LjUpKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGxoc0xhYmVsOiB2QSB8fCBjQSB8fCBjQiA/IGAke2xoc1ZhbC50b0ZpeGVkKDEpfSBMIFB1cmVgIDogJ0lucHV0IEV4dHJhY3QnLFxuICAgICAgICByaHNMYWJlbDogY1QgPyBgJHtyaHNWYWwudG9GaXhlZCgxKX0gTCBQdXJlYCA6ICdGaW5hbCBFeHRyYWN0JyxcbiAgICAgICAgdGlsdCxcbiAgICAgIH07XG4gICAgfSxcbiAgfSxcblxuICB7XG4gICAgaWQ6ICdmbGVldC1idWRnZXQnLFxuICAgIG51bWJlckxhYmVsOiAnQ0FTRSAwNCcsXG4gICAgc2hvcnROYW1lOiAnMDQgRmxlZXQnLFxuICAgIGRlcGFydG1lbnQ6ICdCQUtFUlkgTE9HSVNUSUNTIFx1MDBCNyBCVURHRVQgQ0FQJyxcbiAgICB0aXRsZTogJ0RlbGl2ZXJ5IFJvdXRlIEJ1ZGdldCBDYXAnLFxuICAgIGNhdGVnb3J5OiAnYnVkZ2V0JyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnTGluZWFyIEJ1ZGdldCBNb2RlbCcsXG4gICAgb2JqZWN0aXZlOiAnTW9kZWwgZml4ZWQgZGVwb3QgY29zdHMgcGx1cyBwZXItbWlsZSBmdWVsIGFnYWluc3QgdGhlIHdlZWtseSBidWRnZXQgY2FwIHRvIGZpbmQgbWF4IG1pbGVzIChtKS4nLFxuICAgIHNlbnRlbmNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2M0LXMxJyxcbiAgICAgICAgc2VnbWVudHM6IFtcbiAgICAgICAgICB7IHRleHQ6ICdXZWVrbHkgZGVsaXZlcnkgb3BlcmF0aW9ucyBhcmUgc3RyaWN0bHkgY2FwcGVkIGF0ICcgfSxcbiAgICAgICAgICB7IHRva2VuSWQ6ICdjNC1jYXAnIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnIGFjcm9zcyBhbGwgY2l0eSByb3V0ZXMuJyB9LFxuICAgICAgICBdLFxuICAgICAgICB2ZXJpZmljYXRpb25Qcm9vZjogJ1RvdGFsIHdlZWtseSBzcGVuZCBlcXVhbHMgdGhlICQ0NjAuMDAgY2FwJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzQtczInLFxuICAgICAgICBzZWdtZW50czogW1xuICAgICAgICAgIHsgdGV4dDogJ1ZhbiBpbnN1cmFuY2UgYW5kIGRlcG90IHBhcmtpbmcgcmVxdWlyZSAnIH0sXG4gICAgICAgICAgeyB0b2tlbklkOiAnYzQtZml4ZWQnIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnIGV2ZXJ5IHdlZWsgYmVmb3JlIGEgc2luZ2xlIG1pbGUgaXMgZHJpdmVuLicgfSxcbiAgICAgICAgXSxcbiAgICAgICAgdmVyaWZpY2F0aW9uUHJvb2Y6ICdGaXhlZCBkZXBvdCBvdmVyaGVhZCBjb25maXJtZWQ6ICQxNjAuMDAnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNC1zMycsXG4gICAgICAgIHNlZ21lbnRzOiBbXG4gICAgICAgICAgeyB0ZXh0OiAnRnVlbCBhbmQgd2VhciBhdmVyYWdlICcgfSxcbiAgICAgICAgICB7IHRva2VuSWQ6ICdjNC1yYXRlJyB9LFxuICAgICAgICAgIHsgdGV4dDogJyBvdmVyICcgfSxcbiAgICAgICAgICB7IHRva2VuSWQ6ICdjNC1taWxlcycgfSxcbiAgICAgICAgICB7IHRleHQ6ICcgb2YgYnJlYWQgZGVsaXZlcmllcy4nIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHZlcmlmaWNhdGlvblByb29mOiAnNDAwIG1pbGVzIFx1MDBENyAkMC43NS9taSA9ICQzMDAuMDAgKCQxNjAgKyAkMzAwID0gJDQ2MCknLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHRva2VuczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2M0LWNhcCcsXG4gICAgICAgIGlubGluZVRleHQ6ICckNDYwIGNhcCcsXG4gICAgICAgIGNoaXBMYWJlbDogJyQ0NjAnLFxuICAgICAgICB1bml0OiAnd2Vla2x5IGNhcCcsXG4gICAgICAgIG51bWVyaWNWYWx1ZTogNDYwLFxuICAgICAgICByb2xlOiAnY2FwJyxcbiAgICAgICAgc2VudGVuY2VJZDogJ2M0LXMxJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzQtZml4ZWQnLFxuICAgICAgICBpbmxpbmVUZXh0OiAnJDE2MCBmaXhlZCcsXG4gICAgICAgIGNoaXBMYWJlbDogJyQxNjAnLFxuICAgICAgICB1bml0OiAnZGVwb3QgJCcsXG4gICAgICAgIG51bWVyaWNWYWx1ZTogMTYwLFxuICAgICAgICByb2xlOiAnZml4ZWQnLFxuICAgICAgICBzZW50ZW5jZUlkOiAnYzQtczInLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNC1yYXRlJyxcbiAgICAgICAgaW5saW5lVGV4dDogJyQwLjc1IC8gbWknLFxuICAgICAgICBjaGlwTGFiZWw6ICckMC43NScsXG4gICAgICAgIHVuaXQ6ICckL21pbGUnLFxuICAgICAgICBudW1lcmljVmFsdWU6IDAuNzUsXG4gICAgICAgIHJvbGU6ICd1bml0X3JhdGUnLFxuICAgICAgICBzZW50ZW5jZUlkOiAnYzQtczMnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNC1taWxlcycsXG4gICAgICAgIGlubGluZVRleHQ6ICdtIG1pbGVzJyxcbiAgICAgICAgY2hpcExhYmVsOiAnbScsXG4gICAgICAgIHVuaXQ6ICdtaWxlcycsXG4gICAgICAgIG51bWVyaWNWYWx1ZTogbnVsbCxcbiAgICAgICAgc3ltYm9sOiAnbScsXG4gICAgICAgIHJvbGU6ICd1bmtub3duJyxcbiAgICAgICAgc2VudGVuY2VJZDogJ2M0LXMzJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBzbG90czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2RlcG90X2ZpeGVkJyxcbiAgICAgICAgbGFiZWw6ICdGaXhlZCBEZXBvdCcsXG4gICAgICAgIHVuaXRIaW50OiAnJCcsXG4gICAgICAgIGFjY2VwdGVkVG9rZW5JZHM6IFsnYzQtZml4ZWQnXSxcbiAgICAgICAgbWlzbWF0Y2hIaW50czoge1xuICAgICAgICAgICdjNC1jYXAnOiAnJDQ2MCBpcyB0aGUgdG90YWwgd2Vla2x5IGNlaWxpbmcgb24gdGhlIHJpZ2h0IHNpZGUsIG5vdCB0aGUgZGVwb3QgZmVlLicsXG4gICAgICAgICAgJ2M0LXJhdGUnOiAnQ2hlY2sgdW5pdHM6ICQwLjc1L21pbGUgdmFyaWVzIHdpdGggZGlzdGFuY2UsIHNvIGl0IG11bHRpcGxpZXMgYnkgbWlsZXMuJyxcbiAgICAgICAgICAnYzQtbWlsZXMnOiAnRml4ZWQgZGVwb3Qgb3ZlcmhlYWQgbXVzdCBiZSBhIGZsYXQgZG9sbGFyIGNvc3QgKCQxNjApLicsXG4gICAgICAgIH0sXG4gICAgICAgIGRlZmF1bHRNaXNtYXRjaEhpbnQ6ICdQbGFjZSB0aGUgZmxhdCB3ZWVrbHkgZGVwb3QgJiBpbnN1cmFuY2UgZmVlICgkMTYwKSBoZXJlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ21pbGVfcmF0ZScsXG4gICAgICAgIGxhYmVsOiAnQ29zdCAvIE1pbGUnLFxuICAgICAgICB1bml0SGludDogJyQvbWknLFxuICAgICAgICBhY2NlcHRlZFRva2VuSWRzOiBbJ2M0LXJhdGUnXSxcbiAgICAgICAgbWlzbWF0Y2hIaW50czoge1xuICAgICAgICAgICdjNC1maXhlZCc6ICdDaGVjayB1bml0czogZml4ZWQgZGVwb3QgY29zdCAoJDE2MCkgZG9lcyBub3QgbXVsdGlwbHkgYnkgbWlsZXMuJyxcbiAgICAgICAgICAnYzQtY2FwJzogJ0NoZWNrIHVuaXRzOiB0aGUgJDQ2MCBidWRnZXQgY2FwIGJlbG9uZ3Mgb24gdGhlIHJpZ2h0IHNpZGUuJyxcbiAgICAgICAgICAnYzQtbWlsZXMnOiAnUGxhY2UgdGhlIHBlci1taWxlIGZ1ZWwgcmF0ZSAoJDAuNzUvbWkpIGJlZm9yZSB0aGUgZGlzdGFuY2UgbXVsdGlwbGllci4nLFxuICAgICAgICB9LFxuICAgICAgICBkZWZhdWx0TWlzbWF0Y2hIaW50OiAnUGxhY2UgdGhlIHBlci1taWxlIGZ1ZWwgJiBtYWludGVuYW5jZSByYXRlICgkMC43NS9taSkgaGVyZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyb3V0ZV9taWxlcycsXG4gICAgICAgIGxhYmVsOiAnRGlzdGFuY2UnLFxuICAgICAgICB1bml0SGludDogJ21pbGVzJyxcbiAgICAgICAgYWNjZXB0ZWRUb2tlbklkczogWydjNC1taWxlcyddLFxuICAgICAgICBtaXNtYXRjaEhpbnRzOiB7XG4gICAgICAgICAgJ2M0LWZpeGVkJzogJ0NoZWNrIHVuaXRzOiBtdWx0aXBseSAkL21pIGJ5IG1pbGVzIChtKSBzbyB1bml0cyBjYW5jZWwgdG8gZG9sbGFycy4nLFxuICAgICAgICAgICdjNC1yYXRlJzogJ1lvdSBhbHJlYWR5IHBsYWNlZCBhICQvbWkgcmF0ZVx1MjAxNG11bHRpcGx5IGJ5IHVua25vd24gZGlzdGFuY2UgKG0gbWlsZXMpLicsXG4gICAgICAgICAgJ2M0LWNhcCc6ICckNDYwIGlzIHRoZSB0b3RhbCBidWRnZXQgY2FwLCBub3QgYSBkaXN0YW5jZSBpbiBtaWxlcy4nLFxuICAgICAgICB9LFxuICAgICAgICBkZWZhdWx0TWlzbWF0Y2hIaW50OiAnTXVsdGlwbHkgdGhlIHBlci1taWxlIHJhdGUgYnkgdGhlIHJvdXRlIGRpc3RhbmNlIChtIG1pbGVzKS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd3ZWVrbHlfY2FwJyxcbiAgICAgICAgbGFiZWw6ICdXZWVrbHkgQ2FwJyxcbiAgICAgICAgdW5pdEhpbnQ6ICckIHRvdGFsJyxcbiAgICAgICAgYWNjZXB0ZWRUb2tlbklkczogWydjNC1jYXAnXSxcbiAgICAgICAgbWlzbWF0Y2hIaW50czoge1xuICAgICAgICAgICdjNC1maXhlZCc6ICckMTYwIGlzIG9ubHkgdGhlIGZpeGVkIGRlcG90IHNoYXJlOyB0b3RhbCBzcGVuZCBiYWxhbmNlcyBhZ2FpbnN0ICQ0NjAuJyxcbiAgICAgICAgICAnYzQtcmF0ZSc6ICdUaGUgcmlnaHQgc2lkZSBpcyB0aGUgdG90YWwgZG9sbGFyIGJ1ZGdldCAoJDQ2MCksIG5vdCBhIHBlci1taWxlIHJhdGUuJyxcbiAgICAgICAgICAnYzQtbWlsZXMnOiAnRGlzdGFuY2UgKG0gbWlsZXMpIGJlbG9uZ3Mgb24gdGhlIGxlZnQgc2lkZSBtdWx0aXBseWluZyAkMC43NS9taS4nLFxuICAgICAgICB9LFxuICAgICAgICBkZWZhdWx0TWlzbWF0Y2hIaW50OiAnU2V0IHRoZSBlcXVhdGlvbiBlcXVhbCB0byB0aGUgJDQ2MCB3ZWVrbHkgYnVkZ2V0IGNhcC4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGxoc1BhcnRzOiBbXG4gICAgICB7IGtpbmQ6ICdzbG90Jywgc2xvdElkOiAnZGVwb3RfZml4ZWQnIH0sXG4gICAgICB7IGtpbmQ6ICdvcCcsIHRleHQ6ICcrJyB9LFxuICAgICAgeyBraW5kOiAnc2xvdCcsIHNsb3RJZDogJ21pbGVfcmF0ZScgfSxcbiAgICAgIHsga2luZDogJ29wJywgdGV4dDogJ1x1MDBENycgfSxcbiAgICAgIHsga2luZDogJ3Nsb3QnLCBzbG90SWQ6ICdyb3V0ZV9taWxlcycgfSxcbiAgICBdLFxuICAgIHJoc1BhcnRzOiBbeyBraW5kOiAnc2xvdCcsIHNsb3RJZDogJ3dlZWtseV9jYXAnIH1dLFxuICAgIHNvbHV0aW9uOiB7XG4gICAgICB2YXJpYWJsZUxhYmVsOiAnTWF4IFJvdXRlIEFsbG93YW5jZScsXG4gICAgICBzb2x2ZWRWYWx1ZVRleHQ6ICdtID0gNDAwIG1pbGVzJyxcbiAgICAgIGVxdWF0aW9uRXhwYW5kZWQ6ICckMTYwICsgJDAuNzUoNDAwKSA9ICQ0NjAnLFxuICAgICAgbGhzTnVtZXJpY0xhYmVsOiAnJDQ2MC4wMCBTcGVuZCcsXG4gICAgICByaHNOdW1lcmljTGFiZWw6ICckNDYwLjAwIENhcCcsXG4gICAgICBkZWNpc2lvbk5vdGU6ICdBcHByb3ZlIGRpc3BhdGNoOiBmbGVldCBjYW4gc2FmZWx5IHJ1biB1cCB0byA0MDAgZGVsaXZlcnkgbWlsZXMgdGhpcyB3ZWVrLicsXG4gICAgfSxcbiAgICBldmFsdWF0ZUJhbGFuY2U6IChwbGFjZW1lbnRzLCB0b2tlbnNCeUlkKSA9PiB7XG4gICAgICBjb25zdCBmID0gdmFsKHBsYWNlbWVudHMsIHRva2Vuc0J5SWQsICdkZXBvdF9maXhlZCcpO1xuICAgICAgY29uc3QgciA9IHZhbChwbGFjZW1lbnRzLCB0b2tlbnNCeUlkLCAnbWlsZV9yYXRlJyk7XG4gICAgICBjb25zdCBtID0gdmFsKHBsYWNlbWVudHMsIHRva2Vuc0J5SWQsICdyb3V0ZV9taWxlcycpO1xuICAgICAgY29uc3QgYyA9IHZhbChwbGFjZW1lbnRzLCB0b2tlbnNCeUlkLCAnd2Vla2x5X2NhcCcpO1xuICAgICAgY29uc3QgbGhzVmFsID0gKGY/Lm51bWVyaWNWYWx1ZSA/PyAwKSArIChyPy5udW1lcmljVmFsdWUgPz8gMCkgKiAobT8uc3ltYm9sID09PSAnbScgPyA0MDAgOiBtPy5udW1lcmljVmFsdWUgPz8gMCk7XG4gICAgICBjb25zdCByaHNWYWwgPSBjPy5udW1lcmljVmFsdWUgPz8gMDtcbiAgICAgIGNvbnN0IGRpZmYgPSByaHNWYWwgLSBsaHNWYWw7XG4gICAgICBjb25zdCB0aWx0ID0gTWF0aC5tYXgoLTEsIE1hdGgubWluKDEsIGRpZmYgLyA0NjApKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGxoc0xhYmVsOiBmIHx8IHIgfHwgbSA/IGAkJHtsaHNWYWwudG9GaXhlZCgwKX0gU3BlbmRgIDogJ1dlZWtseSBTcGVuZCcsXG4gICAgICAgIHJoc0xhYmVsOiBjID8gYCQke3Joc1ZhbC50b0ZpeGVkKDApfSBDYXBgIDogJ0J1ZGdldCBDYXAnLFxuICAgICAgICB0aWx0LFxuICAgICAgfTtcbiAgICB9LFxuICB9LFxuXTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBEZXNrQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgcmFkaW9FbmFibGVkID0gdHJ1ZTtcbiAgcHJpdmF0ZSByYWRpb1BsYXlpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxSYWRpb011dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdsZWRnZXItbG9naWMtZGVzay1tdXRlJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzAsXG4gICAgfSk7XG4gICAgdGhpcy5yYWRpb0VuYWJsZWQgPSAhaW5pdGlhbFJhZGlvTXV0ZWQ7XG4gIH1cblxuICBhc3luYyBpbml0QW5kVW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICAgIHJhZGlvOiAnYXNzZXRzL2F1ZGlvL2Rlc2tfcmFkaW9fYmdtLm1wMycsXG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLmJnbUxvYWRlZCA9IHJlcy5sb2FkZWQuaW5jbHVkZXMoJ3JhZGlvJyk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMucmFkaW9FbmFibGVkICYmICF0aGlzLnJhZGlvUGxheWluZyAmJiB0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdyYWRpbycsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICAgIHRoaXMucmFkaW9QbGF5aW5nID0gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICBpc1JhZGlvUGxheWluZygpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5yYWRpb0VuYWJsZWQgJiYgdGhpcy5yYWRpb1BsYXlpbmcgJiYgIXRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgaXNSYWRpb0VuYWJsZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMucmFkaW9FbmFibGVkO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGFzeW5jIHRvZ2dsZVJhZGlvKCk6IFByb21pc2U8Ym9vbGVhbj4ge1xuICAgIGF3YWl0IHRoaXMuaW5pdEFuZFVubG9jaygpO1xuICAgIHRoaXMucGxheVJhZGlvQ2xpY2soKTtcbiAgICB0aGlzLnJhZGlvRW5hYmxlZCA9ICF0aGlzLnJhZGlvRW5hYmxlZDtcbiAgICBpZiAodGhpcy5yYWRpb0VuYWJsZWQpIHtcbiAgICAgIGlmICh0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ3JhZGlvJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNDAwIH0pO1xuICAgICAgICB0aGlzLnJhZGlvUGxheWluZyA9IHRydWU7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8uc3RvcEJnbSgzNTApO1xuICAgICAgdGhpcy5yYWRpb1BsYXlpbmcgPSBmYWxzZTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMucmFkaW9FbmFibGVkO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdHhBbmRPdXQoKTogeyBjdHg6IEF1ZGlvQ29udGV4dDsgb3V0OiBHYWluTm9kZSB9IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB2b2lkIGN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIHJldHVybiB7IGN0eCwgb3V0IH07XG4gIH1cblxuICAvKiogQ3Jpc3AgZmVsdC10aXAgaGlnaGxpZ2h0ZXIgc3dpcGUgJiBjbGljayAqL1xuICBwbGF5SGlnaGxpZ2h0KCk6IHZvaWQge1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghcGFpcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHBhaXI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1MjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDc2MCwgbm93ICsgMC4wNik7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCBub3cgKyAwLjAxMik7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDg1KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA5KTtcbiAgfVxuXG4gIC8qKiBUYWN0aWxlIGNhcmRzdG9jayB0b2tlbiBsaWZ0ICovXG4gIHBsYXlQaWNrdXAoKTogdm9pZCB7XG4gICAgY29uc3QgcGFpciA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFwYWlyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcGFpcjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICB0aGlzLnBsYXlQYXBlck5vaXNlKGN0eCwgb3V0LCBub3csIDAuMDU1LCAxOTAwLCAwLjA5KTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgzNDAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDQ4MCwgbm93ICsgMC4wNSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDgsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDYpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDY1KTtcbiAgfVxuXG4gIC8qKiBXYXJtIHdvb2RlbiBzbmFwIHdoZW4gcGxhY2luZyB0b2tlbiBpbnRvIGFuIGVxdWF0aW9uIHNsb3QgKi9cbiAgcGxheURyb3AoKTogdm9pZCB7XG4gICAgY29uc3QgcGFpciA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFwYWlyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcGFpcjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICB0aGlzLnBsYXlQYXBlck5vaXNlKGN0eCwgb3V0LCBub3csIDAuMDQ1LCAxMTAwLCAwLjA4KTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNDIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyNDAsIG5vdyArIDAuMDc1KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wOSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wOTUpO1xuICB9XG5cbiAgLyoqIFNvZnQgcGFwZXIgZmxpY2sgd2hlbiByZW1vdmluZyBhIHRva2VuICovXG4gIHBsYXlSZW1vdmUoKTogdm9pZCB7XG4gICAgY29uc3QgcGFpciA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFwYWlyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcGFpcjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMzYwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyMjAsIG5vdyArIDAuMDYpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA5LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA2NSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNyk7XG4gIH1cblxuICAvKiogTWVjaGFuaWNhbCBicmFzcyB0b2dnbGUgc3dpdGNoIG9uIHdvb2RlbiBkZXNrIHJhZGlvICovXG4gIHBsYXlSYWRpb0NsaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghcGFpcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHBhaXI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzcXVhcmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoOTgwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyNjAsIG5vdyArIDAuMDI1KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjAzMik7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wMzUpO1xuICB9XG5cbiAgLyoqIFN1YnRsZSB3YXJtIGxvdyBkb3VibGUtYnV6eiBmb3IgbWlzbWF0Y2hlZCB1bml0cyBvciBlbXB0eSBzbG90cyAqL1xuICBwbGF5RXJyb3IoKTogdm9pZCB7XG4gICAgY29uc3QgcGFpciA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFwYWlyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcGFpcjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBbMCwgMC4xMV0uZm9yRWFjaCgob2Zmc2V0LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoaWR4ID09PSAwID8gMTg1IDogMTU1LCBub3cgKyBvZmZzZXQpO1xuICAgICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDQyMCwgbm93ICsgb2Zmc2V0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgb2Zmc2V0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCBub3cgKyBvZmZzZXQgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgb2Zmc2V0ICsgMC4xKTtcbiAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyArIG9mZnNldCk7XG4gICAgICBvc2Muc3RvcChub3cgKyBvZmZzZXQgKyAwLjExKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBBc2NlbmRpbmcgdmVyaWZpY2F0aW9uIHBpbmcgcGVyIHNlbnRlbmNlIGNoZWNrbWFyayAqL1xuICBwbGF5Q2hlY2soc3RlcEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwYWlyID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIXBhaXIpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBwYWlyO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBmcmVxcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdO1xuICAgIGNvbnN0IGZyZXEgPSBmcmVxc1tNYXRoLm1pbihzdGVwSW5kZXgsIGZyZXFzLmxlbmd0aCAtIDEpXTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMiwgbm93ICsgMC4wMSk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTgpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMik7XG4gIH1cblxuICAvKiogUnViYmVyIHN0YW1wIHRodWQgKyBiYWxhbmNlZCB3YXJtIG1ham9yLTl0aCBlZGl0b3JpYWwgY2hpbWUgKi9cbiAgcGxheUFwcHJvdmUoKTogdm9pZCB7XG4gICAgY29uc3QgcGFpciA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFwYWlyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcGFpcjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyAxLiBUYWN0aWxlIHdvb2RlbiBydWJiZXItc3RhbXAgdGh1ZFxuICAgIGNvbnN0IHRodWQgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IHRodWRHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICB0aHVkLnR5cGUgPSAnc2luZSc7XG4gICAgdGh1ZC5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTQ1LCBub3cpO1xuICAgIHRodWQuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDgsIG5vdyArIDAuMTEpO1xuICAgIHRodWRHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4zMiwgbm93KTtcbiAgICB0aHVkR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTMpO1xuICAgIHRodWQuY29ubmVjdCh0aHVkR2Fpbik7XG4gICAgdGh1ZEdhaW4uY29ubmVjdChvdXQpO1xuICAgIHRodWQuc3RhcnQobm93KTtcbiAgICB0aHVkLnN0b3Aobm93ICsgMC4xNCk7XG5cbiAgICB0aGlzLnBsYXlQYXBlck5vaXNlKGN0eCwgb3V0LCBub3csIDAuMDYsIDg1MCwgMC4xNCk7XG5cbiAgICAvLyAyLiBCYWxhbmNlZCB3YXJtIGJlbGwgY2hpbWUgY2hvcmQgKEM1LCBFNSwgRzUsIEQ2KVxuICAgIGNvbnN0IGNob3JkID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDExNzQuNjZdO1xuICAgIGNob3JkLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gbm93ICsgMC4wOCArIGkgKiAwLjA1NTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgc3RhcnQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMywgc3RhcnQgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCArIDAuNzIpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydChzdGFydCk7XG4gICAgICBvc2Muc3RvcChzdGFydCArIDAuNzUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5UGFwZXJOb2lzZShcbiAgICBjdHg6IEF1ZGlvQ29udGV4dCxcbiAgICBvdXQ6IEdhaW5Ob2RlLFxuICAgIHN0YXJ0VGltZTogbnVtYmVyLFxuICAgIGR1cmF0aW9uOiBudW1iZXIsXG4gICAgY2VudGVyRnJlcTogbnVtYmVyLFxuICAgIHZvbHVtZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGxlbmd0aCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiBkdXJhdGlvbikpO1xuICAgIGNvbnN0IGJ1ZmZlciA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgbGVuZ3RoLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiAoMSAtIGkgLyBsZW5ndGgpO1xuICAgIH1cbiAgICBjb25zdCBzcmMgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgc3JjLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoY2VudGVyRnJlcSwgc3RhcnRUaW1lKTtcbiAgICBmaWx0ZXIuUS5zZXRWYWx1ZUF0VGltZSgxLjQsIHN0YXJ0VGltZSk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHZvbHVtZSwgc3RhcnRUaW1lKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnRUaW1lICsgZHVyYXRpb24pO1xuICAgIHNyYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgc3JjLnN0YXJ0KHN0YXJ0VGltZSk7XG4gICAgc3JjLnN0b3Aoc3RhcnRUaW1lICsgZHVyYXRpb24gKyAwLjAxKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTQ0VOQVJJT1MgfSBmcm9tICcuL3NjZW5hcmlvcyc7XG5pbXBvcnQgdHlwZSB7IEJyaWVmVG9rZW4sIEVxdWF0aW9uUGFydCwgRXF1YXRpb25TbG90RGVmLCBTY2VuYXJpb0RlZiwgVmFsaWRhdGlvblJlc3VsdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFdvcmtzcGFjZUNhbGxiYWNrcyB7XG4gIG9uSGlnaGxpZ2h0OiAoKSA9PiB2b2lkO1xuICBvblBpY2t1cDogKCkgPT4gdm9pZDtcbiAgb25Ecm9wOiAoKSA9PiB2b2lkO1xuICBvblJlbW92ZTogKCkgPT4gdm9pZDtcbiAgb25FcnJvcjogKCkgPT4gdm9pZDtcbiAgb25DaGVja1N0ZXA6IChzdGVwSW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgb25BcHByb3ZlOiAoc2NlbmFyaW9JZDogc3RyaW5nLCBjbGVhbkZpcnN0VHJ5OiBib29sZWFuKSA9PiB2b2lkO1xuICBvblNjZW5hcmlvQ2hhbmdlOiAoaW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgb25Ub2dnbGVSYWRpbzogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnRTaGlmdDogKCkgPT4gdm9pZDtcbiAgb25TdGF0ZUNoYW5nZWQ6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBEcmFnU3RhdGUge1xuICB0b2tlbklkOiBzdHJpbmc7XG4gIHNvdXJjZVNsb3RJZDogc3RyaW5nIHwgbnVsbDtcbiAgcG9pbnRlcklkOiBudW1iZXI7XG4gIHN0YXJ0WDogbnVtYmVyO1xuICBzdGFydFk6IG51bWJlcjtcbiAgZHJhZ2dpbmc6IGJvb2xlYW47XG4gIGdob3N0RWw6IEhUTUxEaXZFbGVtZW50IHwgbnVsbDtcbiAgaG92ZXJlZFNsb3RJZDogc3RyaW5nIHwgbnVsbDtcbn1cblxuZXhwb3J0IGNsYXNzIFdvcmtzcGFjZVVJIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFdvcmtzcGFjZUNhbGxiYWNrcztcblxuICBwcml2YXRlIHNjZW5hcmlvSW5kZXggPSAwO1xuICBwcml2YXRlIGhpZ2hsaWdodGVkSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgc2VsZWN0ZWRUb2tlbklkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwbGFjZW1lbnRzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBudWxsPiA9IHt9O1xuICBwcml2YXRlIHdyb25nU2xvdElkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIGVtcHR5U2xvdElkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIGZsYWdnZWRTZW50ZW5jZUlkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHZlcmlmaWVkU2VudGVuY2VDb3VudCA9IDA7XG4gIHByaXZhdGUgdmVyaWZpZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhdHRlbXB0c09uQ3VycmVudCA9IDA7XG4gIHByaXZhdGUgc29sdmVkSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgY2xlYW5BcHByb3ZhbHMgPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSB2ZXJpZnlUaW1lcnM6IG51bWJlcltdID0gW107XG5cbiAgcHJpdmF0ZSBkcmFnOiBEcmFnU3RhdGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpc0NvYXJzZVBvaW50ZXIgPSBmYWxzZTtcblxuICAvLyBET00gcmVmc1xuICBwcml2YXRlIGNhc2VUYWJzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjb3JlVmFsdWVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcHJvZ3Jlc3NWYWx1ZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByYWRpb0J0bkVsOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByYWRpb1N0YXR1c0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuRWw6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYnJpZWZEZXB0RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJyaWVmVGl0bGVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnJpZWZCYWRnZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBicmllZlNlbnRlbmNlc0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b2tlblRyYXlFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHJheUhpbnRFbDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlcUNhdGVnb3J5RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVxT2JqZWN0aXZlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVxRnJhbWVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFsYW5jZUJlYW1Hcm91cEVsOiBTVkdHRWxlbWVudDtcbiAgcHJpdmF0ZSBiYWxhbmNlTGhzVGV4dEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYWxhbmNlUmhzVGV4dEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYWxhbmNlU3RhdGVUZXh0RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrQmFubmVyRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNvbHV0aW9uQ2FyZEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBhcHByb3ZlZFN0YW1wRWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcnVuQnRuRWw6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlc2V0QnRuRWw6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG5leHRCdG5FbDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzdW1tYXJ5TW9kYWxFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtbWFyeVNjb3JlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bW1hcnlDbGVhbkVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5TGlzdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXBsYXlCdG5FbDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBXb3Jrc3BhY2VDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmlzQ29hcnNlUG9pbnRlciA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcblxuICAgIHRoaXMuY2FzZVRhYnNFbCA9IHRoaXMubXVzdEdldCgnY2FzZS10YWJzJyk7XG4gICAgdGhpcy5zY29yZVZhbHVlRWwgPSB0aGlzLm11c3RHZXQoJ3Njb3JlLXZhbHVlJyk7XG4gICAgdGhpcy5wcm9ncmVzc1ZhbHVlRWwgPSB0aGlzLm11c3RHZXQoJ3Byb2dyZXNzLXZhbHVlJyk7XG4gICAgdGhpcy5yYWRpb0J0bkVsID0gdGhpcy5tdXN0R2V0KCdyYWRpby10b2dnbGUtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5yYWRpb1N0YXR1c0VsID0gdGhpcy5tdXN0R2V0KCdyYWRpby1zdGF0dXMtdGV4dCcpO1xuICAgIHRoaXMubXV0ZUJ0bkVsID0gdGhpcy5tdXN0R2V0KCdtdXRlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5icmllZkRlcHRFbCA9IHRoaXMubXVzdEdldCgnYnJpZWYtZGVwdCcpO1xuICAgIHRoaXMuYnJpZWZUaXRsZUVsID0gdGhpcy5tdXN0R2V0KCdicmllZi10aXRsZScpO1xuICAgIHRoaXMuYnJpZWZCYWRnZUVsID0gdGhpcy5tdXN0R2V0KCdicmllZi1iYWRnZScpO1xuICAgIHRoaXMuYnJpZWZTZW50ZW5jZXNFbCA9IHRoaXMubXVzdEdldCgnYnJpZWYtc2VudGVuY2VzJyk7XG4gICAgdGhpcy50b2tlblRyYXlFbCA9IHRoaXMubXVzdEdldCgndG9rZW4tdHJheScpO1xuICAgIHRoaXMudHJheUhpbnRFbCA9IHRoaXMubXVzdEdldCgndHJheS1oaW50Jyk7XG5cbiAgICB0aGlzLmVxQ2F0ZWdvcnlFbCA9IHRoaXMubXVzdEdldCgnZXEtY2F0ZWdvcnknKTtcbiAgICB0aGlzLmVxT2JqZWN0aXZlRWwgPSB0aGlzLm11c3RHZXQoJ2VxLW9iamVjdGl2ZScpO1xuICAgIHRoaXMuZXFGcmFtZUVsID0gdGhpcy5tdXN0R2V0KCdlcS1mcmFtZScpO1xuICAgIHRoaXMuYmFsYW5jZUJlYW1Hcm91cEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JhbGFuY2UtYmVhbS1ncm91cCcpIGFzIHVua25vd24gYXMgU1ZHR0VsZW1lbnQ7XG4gICAgdGhpcy5iYWxhbmNlTGhzVGV4dEVsID0gdGhpcy5tdXN0R2V0KCdiYWxhbmNlLWxocy1sYWJlbCcpO1xuICAgIHRoaXMuYmFsYW5jZVJoc1RleHRFbCA9IHRoaXMubXVzdEdldCgnYmFsYW5jZS1yaHMtbGFiZWwnKTtcbiAgICB0aGlzLmJhbGFuY2VTdGF0ZVRleHRFbCA9IHRoaXMubXVzdEdldCgnYmFsYW5jZS1zdGF0dXMtbGFiZWwnKTtcbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyRWwgPSB0aGlzLm11c3RHZXQoJ2ZlZWRiYWNrLWJhbm5lcicpO1xuICAgIHRoaXMuc29sdXRpb25DYXJkRWwgPSB0aGlzLm11c3RHZXQoJ3NvbHV0aW9uLWNhcmQnKTtcbiAgICB0aGlzLmFwcHJvdmVkU3RhbXBFbCA9IHRoaXMubXVzdEdldCgnYXBwcm92ZWQtc3RhbXAnKTtcblxuICAgIHRoaXMucnVuQnRuRWwgPSB0aGlzLm11c3RHZXQoJ3J1bi1zaW0tYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5yZXNldEJ0bkVsID0gdGhpcy5tdXN0R2V0KCdyZXNldC1zbG90cy1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLm5leHRCdG5FbCA9IHRoaXMubXVzdEdldCgnbmV4dC1jYXNlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5zdW1tYXJ5TW9kYWxFbCA9IHRoaXMubXVzdEdldCgnc3VtbWFyeS1tb2RhbCcpO1xuICAgIHRoaXMuc3VtbWFyeVNjb3JlRWwgPSB0aGlzLm11c3RHZXQoJ3N1bW1hcnktc2NvcmUnKTtcbiAgICB0aGlzLnN1bW1hcnlDbGVhbkVsID0gdGhpcy5tdXN0R2V0KCdzdW1tYXJ5LWNsZWFuJyk7XG4gICAgdGhpcy5zdW1tYXJ5TGlzdEVsID0gdGhpcy5tdXN0R2V0KCdzdW1tYXJ5LWNhc2VzLWxpc3QnKTtcbiAgICB0aGlzLnJlcGxheUJ0bkVsID0gdGhpcy5tdXN0R2V0KCdyZXBsYXktc2hpZnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmJpbmRTdGF0aWNFdmVudHMoKTtcbiAgICB0aGlzLmxvYWRTY2VuYXJpbygwKTtcbiAgfVxuXG4gIHByaXZhdGUgbXVzdEdldChpZDogc3RyaW5nKTogSFRNTEVsZW1lbnQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICAgIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyBET00gZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gZWw7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTdGF0aWNFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5yYWRpb0J0bkVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVSYWRpbygpKTtcbiAgICB0aGlzLm11dGVCdG5FbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpKTtcblxuICAgIHRoaXMucnVuQnRuRWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnJ1blNpbXVsYXRpb24oKSk7XG4gICAgdGhpcy5yZXNldEJ0bkVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5yZXNldEN1cnJlbnRTbG90cygpKTtcbiAgICB0aGlzLm5leHRCdG5FbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWR2YW5jZVNjZW5hcmlvKCkpO1xuICAgIHRoaXMucmVwbGF5QnRuRWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnN1bW1hcnlNb2RhbEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5yZXNldEFsbFByb2dyZXNzKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlc3RhcnRTaGlmdCgpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgdGhpcy5oYW5kbGVQb2ludGVyTW92ZSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIHRoaXMuaGFuZGxlUG9pbnRlclVwKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIHRoaXMuaGFuZGxlUG9pbnRlclVwKTtcbiAgfVxuXG4gIGh5ZHJhdGVQcm9ncmVzcyhzb2x2ZWRJZHM6IHN0cmluZ1tdLCBiZXN0U2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc29sdmVkSWRzID0gbmV3IFNldChzb2x2ZWRJZHMuZmlsdGVyKChpZCkgPT4gU0NFTkFSSU9TLnNvbWUoKHMpID0+IHMuaWQgPT09IGlkKSkpO1xuICAgIHRoaXMuc2NvcmUgPSBNYXRoLm1heCh0aGlzLnNjb3JlLCBiZXN0U2NvcmUpO1xuICAgIHRoaXMucmVuZGVySGVhZGVyKCk7XG4gIH1cblxuICBnZXRTY2VuYXJpbygpOiBTY2VuYXJpb0RlZiB7XG4gICAgcmV0dXJuIFNDRU5BUklPU1t0aGlzLnNjZW5hcmlvSW5kZXhdO1xuICB9XG5cbiAgZ2V0U2NlbmFyaW9JbmRleCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnNjZW5hcmlvSW5kZXg7XG4gIH1cblxuICBnZXRTY29yZSgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnNjb3JlO1xuICB9XG5cbiAgZ2V0U29sdmVkSWRzKCk6IHN0cmluZ1tdIHtcbiAgICByZXR1cm4gQXJyYXkuZnJvbSh0aGlzLnNvbHZlZElkcyk7XG4gIH1cblxuICBnZXRDbGVhbkFwcHJvdmFscygpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmNsZWFuQXBwcm92YWxzO1xuICB9XG5cbiAgZ2V0SGlnaGxpZ2h0ZWRDb3VudCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmhpZ2hsaWdodGVkSWRzLnNpemU7XG4gIH1cblxuICBnZXRQbGFjZWRDb3VudCgpOiBudW1iZXIge1xuICAgIHJldHVybiBPYmplY3QudmFsdWVzKHRoaXMucGxhY2VtZW50cykuZmlsdGVyKEJvb2xlYW4pLmxlbmd0aDtcbiAgfVxuXG4gIGlzVmVyaWZpZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMudmVyaWZpZWQ7XG4gIH1cblxuICBzZXRSYWRpb1Zpc3VhbChwbGF5aW5nOiBib29sZWFuLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucmFkaW9CdG5FbC5jbGFzc0xpc3QudG9nZ2xlKCdpcy1wbGF5aW5nJywgcGxheWluZyk7XG4gICAgdGhpcy5yYWRpb0J0bkVsLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgU3RyaW5nKHBsYXlpbmcpKTtcbiAgICB0aGlzLnJhZGlvU3RhdHVzRWwudGV4dENvbnRlbnQgPSBwbGF5aW5nID8gJ0xPLUZJIE9OJyA6ICdSQURJTyBPRkYnO1xuICAgIHRoaXMubXV0ZUJ0bkVsLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ1NGWCBPbic7XG4gICAgdGhpcy5tdXRlQnRuRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaXMtbXV0ZWQnLCBtdXRlZCk7XG4gIH1cblxuICByZXNldEFsbFByb2dyZXNzKCk6IHZvaWQge1xuICAgIHRoaXMuc29sdmVkSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5jbGVhbkFwcHJvdmFscyA9IDA7XG4gICAgdGhpcy5sb2FkU2NlbmFyaW8oMCk7XG4gIH1cblxuICBsb2FkU2NlbmFyaW8oaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJWZXJpZnlUaW1lcnMoKTtcbiAgICB0aGlzLnNjZW5hcmlvSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihTQ0VOQVJJT1MubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICBjb25zdCBzYyA9IHRoaXMuZ2V0U2NlbmFyaW8oKTtcblxuICAgIHRoaXMuaGlnaGxpZ2h0ZWRJZHMuY2xlYXIoKTtcbiAgICB0aGlzLnNlbGVjdGVkVG9rZW5JZCA9IG51bGw7XG4gICAgdGhpcy5wbGFjZW1lbnRzID0ge307XG4gICAgZm9yIChjb25zdCBzbG90IG9mIHNjLnNsb3RzKSB7XG4gICAgICB0aGlzLnBsYWNlbWVudHNbc2xvdC5pZF0gPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLndyb25nU2xvdElkcy5jbGVhcigpO1xuICAgIHRoaXMuZW1wdHlTbG90SWRzLmNsZWFyKCk7XG4gICAgdGhpcy5mbGFnZ2VkU2VudGVuY2VJZHMuY2xlYXIoKTtcbiAgICB0aGlzLnZlcmlmaWVkU2VudGVuY2VDb3VudCA9IDA7XG4gICAgdGhpcy52ZXJpZmllZCA9IGZhbHNlO1xuICAgIHRoaXMuYXR0ZW1wdHNPbkN1cnJlbnQgPSAwO1xuXG4gICAgdGhpcy5zdW1tYXJ5TW9kYWxFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmFwcHJvdmVkU3RhbXBFbC5jbGFzc0xpc3QucmVtb3ZlKCdpcy1zdGFtcGVkJyk7XG4gICAgdGhpcy5zb2x1dGlvbkNhcmRFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm5leHRCdG5FbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJ1bkJ0bkVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVzZXRCdG5FbC5kaXNhYmxlZCA9IGZhbHNlO1xuXG4gICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgICduZXV0cmFsJyxcbiAgICAgIHRoaXMuaXNDb2Fyc2VQb2ludGVyXG4gICAgICAgID8gJ1RhcCBoaWdobGlnaHRlZCBxdWFudGl0aWVzIGluIHRoZSBicmllZiwgdGhlbiBkcmFnIG9yIHRhcCBzbG90cyB0byBhc3NlbWJsZSB0aGUgZXF1YXRpb24uJ1xuICAgICAgICA6ICdDbGljayBxdWFudGl0aWVzIGluIHRoZSBicmllZiB0byBoaWdobGlnaHQgdGhlbSwgdGhlbiBkcmFnIChvciBjbGljaykgaW50byB0aGUgZXF1YXRpb24gZnJhbWUuJ1xuICAgICk7XG5cbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU2NlbmFyaW9DaGFuZ2UodGhpcy5zY2VuYXJpb0luZGV4KTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclZlcmlmeVRpbWVycygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIHRoaXMudmVyaWZ5VGltZXJzKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KGlkKTtcbiAgICB9XG4gICAgdGhpcy52ZXJpZnlUaW1lcnMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRDdXJyZW50U2xvdHMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudmVyaWZpZWQpIHJldHVybjtcbiAgICBjb25zdCBzYyA9IHRoaXMuZ2V0U2NlbmFyaW8oKTtcbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2Ygc2Muc2xvdHMpIHtcbiAgICAgIHRoaXMucGxhY2VtZW50c1tzbG90LmlkXSA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMud3JvbmdTbG90SWRzLmNsZWFyKCk7XG4gICAgdGhpcy5lbXB0eVNsb3RJZHMuY2xlYXIoKTtcbiAgICB0aGlzLmZsYWdnZWRTZW50ZW5jZUlkcy5jbGVhcigpO1xuICAgIHRoaXMuc2VsZWN0ZWRUb2tlbklkID0gbnVsbDtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblJlbW92ZSgpO1xuICAgIHRoaXMuc2V0RmVlZGJhY2soJ25ldXRyYWwnLCAnU2xvdHMgY2xlYXJlZC4gRHJhZyBvciBzZWxlY3QgdG9rZW5zIHRvIHJlYnVpbGQgdGhlIGVxdWF0aW9uLicpO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0VG9rZW5zTWFwKHNjOiBTY2VuYXJpb0RlZik6IFJlY29yZDxzdHJpbmcsIEJyaWVmVG9rZW4+IHtcbiAgICBjb25zdCBtYXA6IFJlY29yZDxzdHJpbmcsIEJyaWVmVG9rZW4+ID0ge307XG4gICAgZm9yIChjb25zdCB0IG9mIHNjLnRva2Vucykge1xuICAgICAgbWFwW3QuaWRdID0gdDtcbiAgICB9XG4gICAgcmV0dXJuIG1hcDtcbiAgfVxuXG4gIHByaXZhdGUgZmluZFNsb3RIb2xkaW5nVG9rZW4odG9rZW5JZDogc3RyaW5nKTogc3RyaW5nIHwgbnVsbCB7XG4gICAgZm9yIChjb25zdCBbc2xvdElkLCB0aWRdIG9mIE9iamVjdC5lbnRyaWVzKHRoaXMucGxhY2VtZW50cykpIHtcbiAgICAgIGlmICh0aWQgPT09IHRva2VuSWQpIHJldHVybiBzbG90SWQ7XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBoaWdobGlnaHRUb2tlbih0b2tlbklkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy52ZXJpZmllZCkgcmV0dXJuO1xuICAgIGNvbnN0IHdhc0hpZ2hsaWdodGVkID0gdGhpcy5oaWdobGlnaHRlZElkcy5oYXModG9rZW5JZCk7XG4gICAgdGhpcy5oaWdobGlnaHRlZElkcy5hZGQodG9rZW5JZCk7XG4gICAgaWYgKCF0aGlzLmZpbmRTbG90SG9sZGluZ1Rva2VuKHRva2VuSWQpKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkVG9rZW5JZCA9IHRoaXMuc2VsZWN0ZWRUb2tlbklkID09PSB0b2tlbklkICYmIHdhc0hpZ2hsaWdodGVkID8gbnVsbCA6IHRva2VuSWQ7XG4gICAgfVxuICAgIHRoaXMuY2FsbGJhY2tzLm9uSGlnaGxpZ2h0KCk7XG4gICAgdGhpcy5yZW5kZXJCcmllZigpO1xuICAgIHRoaXMucmVuZGVyVHJheSgpO1xuICAgIHRoaXMucmVuZGVyRXF1YXRpb25GcmFtZSgpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2VkKCk7XG4gIH1cblxuICBwcml2YXRlIHBsYWNlVG9rZW5JblNsb3QodG9rZW5JZDogc3RyaW5nLCB0YXJnZXRTbG90SWQ6IHN0cmluZywgZnJvbVNsb3RJZDogc3RyaW5nIHwgbnVsbCA9IG51bGwpOiB2b2lkIHtcbiAgICBpZiAodGhpcy52ZXJpZmllZCkgcmV0dXJuO1xuICAgIHRoaXMuaGlnaGxpZ2h0ZWRJZHMuYWRkKHRva2VuSWQpO1xuXG4gICAgY29uc3QgZXhpc3RpbmdJblRhcmdldCA9IHRoaXMucGxhY2VtZW50c1t0YXJnZXRTbG90SWRdO1xuICAgIGNvbnN0IGN1cnJlbnRIb2xkZXIgPSBmcm9tU2xvdElkID8/IHRoaXMuZmluZFNsb3RIb2xkaW5nVG9rZW4odG9rZW5JZCk7XG5cbiAgICBpZiAoY3VycmVudEhvbGRlciAmJiBjdXJyZW50SG9sZGVyICE9PSB0YXJnZXRTbG90SWQpIHtcbiAgICAgIC8vIFN3YXAgaWYgdGFyZ2V0IGhhZCBhIHRva2VuXG4gICAgICB0aGlzLnBsYWNlbWVudHNbY3VycmVudEhvbGRlcl0gPSBleGlzdGluZ0luVGFyZ2V0ID8/IG51bGw7XG4gICAgfVxuICAgIHRoaXMucGxhY2VtZW50c1t0YXJnZXRTbG90SWRdID0gdG9rZW5JZDtcblxuICAgIHRoaXMuc2VsZWN0ZWRUb2tlbklkID0gbnVsbDtcbiAgICB0aGlzLndyb25nU2xvdElkcy5kZWxldGUodGFyZ2V0U2xvdElkKTtcbiAgICB0aGlzLmVtcHR5U2xvdElkcy5kZWxldGUodGFyZ2V0U2xvdElkKTtcbiAgICB0aGlzLmZsYWdnZWRTZW50ZW5jZUlkcy5jbGVhcigpO1xuXG4gICAgdGhpcy5jYWxsYmFja3Mub25Ecm9wKCk7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW1vdmVUb2tlbkZyb21TbG90KHNsb3RJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudmVyaWZpZWQpIHJldHVybjtcbiAgICBjb25zdCB0b2tlbklkID0gdGhpcy5wbGFjZW1lbnRzW3Nsb3RJZF07XG4gICAgaWYgKCF0b2tlbklkKSByZXR1cm47XG4gICAgdGhpcy5wbGFjZW1lbnRzW3Nsb3RJZF0gPSBudWxsO1xuICAgIHRoaXMud3JvbmdTbG90SWRzLmRlbGV0ZShzbG90SWQpO1xuICAgIHRoaXMuZmxhZ2dlZFNlbnRlbmNlSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25SZW1vdmUoKTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2VkKCk7XG4gIH1cblxuICAvKiogVmFsaWRhdGUgY3VycmVudCBwbGFjZW1lbnRzIGFnYWluc3QgdGhlIHNjZW5hcmlvJ3MgZXF1YXRpb24gc3RydWN0dXJlICovXG4gIHZhbGlkYXRlQ3VycmVudCgpOiBWYWxpZGF0aW9uUmVzdWx0IHtcbiAgICBjb25zdCBzYyA9IHRoaXMuZ2V0U2NlbmFyaW8oKTtcbiAgICBjb25zdCB0b2tlbnNCeUlkID0gdGhpcy5nZXRUb2tlbnNNYXAoc2MpO1xuICAgIGNvbnN0IGVtcHR5U2xvdElkczogc3RyaW5nW10gPSBbXTtcbiAgICBjb25zdCB3cm9uZ1Nsb3RJZHM6IHN0cmluZ1tdID0gW107XG4gICAgY29uc3QgZmxhZ2dlZFNlbnRlbmNlSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgY29uc3QgaGludHM6IHN0cmluZ1tdID0gW107XG5cbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2Ygc2Muc2xvdHMpIHtcbiAgICAgIGlmICghdGhpcy5wbGFjZW1lbnRzW3Nsb3QuaWRdKSB7XG4gICAgICAgIGVtcHR5U2xvdElkcy5wdXNoKHNsb3QuaWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChlbXB0eVNsb3RJZHMubGVuZ3RoID4gMCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgb2s6IGZhbHNlLFxuICAgICAgICBlbXB0eVNsb3RJZHMsXG4gICAgICAgIHdyb25nU2xvdElkczogW10sXG4gICAgICAgIGZsYWdnZWRTZW50ZW5jZUlkczogW10sXG4gICAgICAgIGhpbnQ6IGBGaWxsIGFsbCAke3NjLnNsb3RzLmxlbmd0aH0gZXF1YXRpb24gc2xvdHMgYmVmb3JlIHJ1bm5pbmcgdGhlIHNpbXVsYXRpb24uYCxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgY29uc3QgdXNlZEluQ29tbXV0YXRpdmVHcm91cDogUmVjb3JkPHN0cmluZywgU2V0PHN0cmluZz4+ID0ge307XG5cbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2Ygc2Muc2xvdHMpIHtcbiAgICAgIGNvbnN0IHBsYWNlZElkID0gdGhpcy5wbGFjZW1lbnRzW3Nsb3QuaWRdITtcbiAgICAgIGxldCB2YWxpZCA9IHNsb3QuYWNjZXB0ZWRUb2tlbklkcy5pbmNsdWRlcyhwbGFjZWRJZCk7XG5cbiAgICAgIGlmICh2YWxpZCAmJiBzbG90LmNvbW11dGF0aXZlR3JvdXApIHtcbiAgICAgICAgdXNlZEluQ29tbXV0YXRpdmVHcm91cFtzbG90LmNvbW11dGF0aXZlR3JvdXBdID8/PSBuZXcgU2V0KCk7XG4gICAgICAgIGlmICh1c2VkSW5Db21tdXRhdGl2ZUdyb3VwW3Nsb3QuY29tbXV0YXRpdmVHcm91cF0uaGFzKHBsYWNlZElkKSkge1xuICAgICAgICAgIHZhbGlkID0gZmFsc2U7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdXNlZEluQ29tbXV0YXRpdmVHcm91cFtzbG90LmNvbW11dGF0aXZlR3JvdXBdLmFkZChwbGFjZWRJZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCF2YWxpZCkge1xuICAgICAgICB3cm9uZ1Nsb3RJZHMucHVzaChzbG90LmlkKTtcbiAgICAgICAgY29uc3QgcGxhY2VkVG9rZW4gPSB0b2tlbnNCeUlkW3BsYWNlZElkXTtcbiAgICAgICAgaWYgKHBsYWNlZFRva2VuKSB7XG4gICAgICAgICAgZmxhZ2dlZFNlbnRlbmNlSWRzLmFkZChwbGFjZWRUb2tlbi5zZW50ZW5jZUlkKTtcbiAgICAgICAgfVxuICAgICAgICAvLyBBbHNvIGZsYWcgc2VudGVuY2Ugb2YgdGhlIGV4cGVjdGVkIHRva2VuXG4gICAgICAgIGNvbnN0IGV4cGVjdGVkVG9rZW4gPSB0b2tlbnNCeUlkW3Nsb3QuYWNjZXB0ZWRUb2tlbklkc1swXV07XG4gICAgICAgIGlmIChleHBlY3RlZFRva2VuKSB7XG4gICAgICAgICAgZmxhZ2dlZFNlbnRlbmNlSWRzLmFkZChleHBlY3RlZFRva2VuLnNlbnRlbmNlSWQpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IHNwZWNpZmljSGludCA9IHNsb3QubWlzbWF0Y2hIaW50c1twbGFjZWRJZF0gPz8gc2xvdC5kZWZhdWx0TWlzbWF0Y2hIaW50O1xuICAgICAgICBpZiAoIWhpbnRzLmluY2x1ZGVzKHNwZWNpZmljSGludCkpIHtcbiAgICAgICAgICBoaW50cy5wdXNoKHNwZWNpZmljSGludCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAod3JvbmdTbG90SWRzLmxlbmd0aCA+IDApIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIG9rOiBmYWxzZSxcbiAgICAgICAgZW1wdHlTbG90SWRzOiBbXSxcbiAgICAgICAgd3JvbmdTbG90SWRzLFxuICAgICAgICBmbGFnZ2VkU2VudGVuY2VJZHM6IEFycmF5LmZyb20oZmxhZ2dlZFNlbnRlbmNlSWRzKSxcbiAgICAgICAgaGludDogaGludHNbMF0gPz8gJ0NoZWNrIHRoZSBoaWdobGlnaHRlZCB1bml0cyBhbmQgdHJ5IGFnYWluLicsXG4gICAgICB9O1xuICAgIH1cblxuICAgIHJldHVybiB7XG4gICAgICBvazogdHJ1ZSxcbiAgICAgIGVtcHR5U2xvdElkczogW10sXG4gICAgICB3cm9uZ1Nsb3RJZHM6IFtdLFxuICAgICAgZmxhZ2dlZFNlbnRlbmNlSWRzOiBbXSxcbiAgICAgIGhpbnQ6ICdBbGwgcXVhbnRpdGllcyBhbmQgdW5pdHMgdmVyaWZpZWQhIEVxdWF0aW9uIGJhbGFuY2VkLicsXG4gICAgfTtcbiAgfVxuXG4gIHJ1blNpbXVsYXRpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudmVyaWZpZWQpIHJldHVybjtcbiAgICB0aGlzLmF0dGVtcHRzT25DdXJyZW50ICs9IDE7XG4gICAgY29uc3QgcmVzdWx0ID0gdGhpcy52YWxpZGF0ZUN1cnJlbnQoKTtcblxuICAgIHRoaXMuZW1wdHlTbG90SWRzID0gbmV3IFNldChyZXN1bHQuZW1wdHlTbG90SWRzKTtcbiAgICB0aGlzLndyb25nU2xvdElkcyA9IG5ldyBTZXQocmVzdWx0Lndyb25nU2xvdElkcyk7XG4gICAgdGhpcy5mbGFnZ2VkU2VudGVuY2VJZHMgPSBuZXcgU2V0KHJlc3VsdC5mbGFnZ2VkU2VudGVuY2VJZHMpO1xuXG4gICAgaWYgKCFyZXN1bHQub2spIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRXJyb3IoKTtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soJ2Vycm9yJywgcmVzdWx0LmhpbnQpO1xuICAgICAgdGhpcy5yZW5kZXJCcmllZigpO1xuICAgICAgdGhpcy5yZW5kZXJFcXVhdGlvbkZyYW1lKCk7XG4gICAgICB0aGlzLnJlbmRlckJhbGFuY2VTY2FsZSgpO1xuICAgICAgdGhpcy5lcUZyYW1lRWwuY2xhc3NMaXN0LnJlbW92ZSgnc2hha2UnKTtcbiAgICAgIHZvaWQgdGhpcy5lcUZyYW1lRWwub2Zmc2V0V2lkdGg7XG4gICAgICB0aGlzLmVxRnJhbWVFbC5jbGFzc0xpc3QuYWRkKCdzaGFrZScpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZWQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTdWNjZXNzIVxuICAgIHRoaXMudmVyaWZpZWQgPSB0cnVlO1xuICAgIGNvbnN0IHNjID0gdGhpcy5nZXRTY2VuYXJpbygpO1xuICAgIGNvbnN0IGlzTmV3U29sdmUgPSAhdGhpcy5zb2x2ZWRJZHMuaGFzKHNjLmlkKTtcbiAgICBjb25zdCBjbGVhbkZpcnN0VHJ5ID0gdGhpcy5hdHRlbXB0c09uQ3VycmVudCA9PT0gMTtcblxuICAgIGlmIChpc05ld1NvbHZlKSB7XG4gICAgICB0aGlzLnNvbHZlZElkcy5hZGQoc2MuaWQpO1xuICAgICAgY29uc3QgZWFybmVkID0gY2xlYW5GaXJzdFRyeSA/IDI1MCA6IDE3NTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gZWFybmVkO1xuICAgICAgaWYgKGNsZWFuRmlyc3RUcnkpIHtcbiAgICAgICAgdGhpcy5jbGVhbkFwcHJvdmFscyArPSAxO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucnVuQnRuRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZXNldEJ0bkVsLmRpc2FibGVkID0gdHJ1ZTtcbiAgICB0aGlzLnNldEZlZWRiYWNrKCdzdWNjZXNzJywgYEJhbGFuY2VkISAke3NjLnNvbHV0aW9uLnNvbHZlZFZhbHVlVGV4dH0gXHUyMDE0IHZlcmlmeWluZyBldmVyeSBzZW50ZW5jZSBpbiBicmllZi4uLmApO1xuICAgIHRoaXMucmVuZGVySGVhZGVyKCk7XG4gICAgdGhpcy5yZW5kZXJFcXVhdGlvbkZyYW1lKCk7XG4gICAgdGhpcy5yZW5kZXJCYWxhbmNlU2NhbGUoKTtcblxuICAgIC8vIFNlcXVlbnRpYWwgc2VudGVuY2UgdmVyaWZpY2F0aW9uIGNoZWNrbWFya3NcbiAgICB0aGlzLnZlcmlmaWVkU2VudGVuY2VDb3VudCA9IDA7XG4gICAgc2Muc2VudGVuY2VzLmZvckVhY2goKF8sIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdGlkID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICB0aGlzLnZlcmlmaWVkU2VudGVuY2VDb3VudCA9IGlkeCArIDE7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2hlY2tTdGVwKGlkeCk7XG4gICAgICAgIHRoaXMucmVuZGVyQnJpZWYoKTtcbiAgICAgIH0sIDE4MCArIGlkeCAqIDI0MCk7XG4gICAgICB0aGlzLnZlcmlmeVRpbWVycy5wdXNoKHRpZCk7XG4gICAgfSk7XG5cbiAgICAvLyBTdGFtcCBBUFBST1ZFRCArIHNob3cgc29sdXRpb24gY2FyZCArIE5leHQgYnV0dG9uXG4gICAgY29uc3Qgc3RhbXBEZWxheSA9IDI2MCArIHNjLnNlbnRlbmNlcy5sZW5ndGggKiAyNDA7XG4gICAgY29uc3Qgc3RhbXBUaWQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmFwcHJvdmVkU3RhbXBFbC5jbGFzc0xpc3QuYWRkKCdpcy1zdGFtcGVkJyk7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgICAnc3VjY2VzcycsXG4gICAgICAgIGBWZXJpZmllZCEgQWxsICR7c2Muc2VudGVuY2VzLmxlbmd0aH0gc2VudGVuY2VzIGNvbmZpcm1lZCBcdTIwMTQgbGVkZ2VyIHN0YW1wZWQgQVBQUk9WRUQuYFxuICAgICAgKTtcbiAgICAgIHRoaXMucmVuZGVyU29sdXRpb25DYXJkKHNjKTtcbiAgICAgIHRoaXMuc29sdXRpb25DYXJkRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICAgIGNvbnN0IGFsbFNvbHZlZCA9IHRoaXMuc29sdmVkSWRzLnNpemUgPj0gU0NFTkFSSU9TLmxlbmd0aDtcbiAgICAgIGNvbnN0IGlzTGFzdCA9IHRoaXMuc2NlbmFyaW9JbmRleCA+PSBTQ0VOQVJJT1MubGVuZ3RoIC0gMTtcbiAgICAgIHRoaXMubmV4dEJ0bkVsLnRleHRDb250ZW50ID0gYWxsU29sdmVkICYmIGlzTGFzdCA/ICdWaWV3IFNoaWZ0IFN1bW1hcnkgXHUyMTkyJyA6IGlzTGFzdCA/ICdSZXZpZXcgTmV4dCBVbnNvbHZlZCBcdTIxOTInIDogJ05leHQgQnJpZWYgXHUyMTkyJztcbiAgICAgIHRoaXMubmV4dEJ0bkVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkFwcHJvdmUoc2MuaWQsIGNsZWFuRmlyc3RUcnkpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZWQoKTtcbiAgICB9LCBzdGFtcERlbGF5KTtcbiAgICB0aGlzLnZlcmlmeVRpbWVycy5wdXNoKHN0YW1wVGlkKTtcbiAgfVxuXG4gIC8qKiBJbnN0YW50IGRldGVybWluaXN0aWMgc29sdmUgaGVscGVyIGV4cG9zZWQgZm9yIGF1dG9tYXRlZCBwbGF5dGVzdGluZyAqL1xuICBhdXRvU29sdmVDdXJyZW50Rm9yVGVzdCgpOiB2b2lkIHtcbiAgICBjb25zdCBzYyA9IHRoaXMuZ2V0U2NlbmFyaW8oKTtcbiAgICBjb25zdCB1c2VkID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgZm9yIChjb25zdCBzbG90IG9mIHNjLnNsb3RzKSB7XG4gICAgICBjb25zdCB0b2tlbklkID0gc2xvdC5hY2NlcHRlZFRva2VuSWRzLmZpbmQoKGlkKSA9PiAhdXNlZC5oYXMoaWQpKSA/PyBzbG90LmFjY2VwdGVkVG9rZW5JZHNbMF07XG4gICAgICB1c2VkLmFkZCh0b2tlbklkKTtcbiAgICAgIHRoaXMuaGlnaGxpZ2h0ZWRJZHMuYWRkKHRva2VuSWQpO1xuICAgICAgdGhpcy5wbGFjZW1lbnRzW3Nsb3QuaWRdID0gdG9rZW5JZDtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICB0aGlzLnJ1blNpbXVsYXRpb24oKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVNjZW5hcmlvKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNvbHZlZElkcy5zaXplID49IFNDRU5BUklPUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMub3BlblN1bW1hcnlNb2RhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBuZXh0VW5zb2x2ZWQgPSBTQ0VOQVJJT1MuZmluZEluZGV4KChzLCBpKSA9PiBpID4gdGhpcy5zY2VuYXJpb0luZGV4ICYmICF0aGlzLnNvbHZlZElkcy5oYXMocy5pZCkpO1xuICAgIGlmIChuZXh0VW5zb2x2ZWQgIT09IC0xKSB7XG4gICAgICB0aGlzLmxvYWRTY2VuYXJpbyhuZXh0VW5zb2x2ZWQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBmaXJzdFVuc29sdmVkID0gU0NFTkFSSU9TLmZpbmRJbmRleCgocykgPT4gIXRoaXMuc29sdmVkSWRzLmhhcyhzLmlkKSk7XG4gICAgaWYgKGZpcnN0VW5zb2x2ZWQgIT09IC0xKSB7XG4gICAgICB0aGlzLmxvYWRTY2VuYXJpbyhmaXJzdFVuc29sdmVkKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vcGVuU3VtbWFyeU1vZGFsKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvcGVuU3VtbWFyeU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuc3VtbWFyeVNjb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgdGhpcy5zdW1tYXJ5Q2xlYW5FbC50ZXh0Q29udGVudCA9IGAke3RoaXMuY2xlYW5BcHByb3ZhbHN9IC8gJHtTQ0VOQVJJT1MubGVuZ3RofWA7XG4gICAgdGhpcy5zdW1tYXJ5TGlzdEVsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3Qgc2Mgb2YgU0NFTkFSSU9TKSB7XG4gICAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJvdy5jbGFzc05hbWUgPSAnc3VtbWFyeS1jYXNlLXJvdyc7XG4gICAgICByb3cuaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cInN1bW1hcnktY2hlY2tcIj5cdTI3MTM8L3NwYW4+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LWNhc2UtaW5mb1wiPlxuICAgICAgICAgIDxzdHJvbmc+JHtzYy50aXRsZX08L3N0cm9uZz5cbiAgICAgICAgICA8c3Bhbj4ke3NjLnNvbHV0aW9uLmVxdWF0aW9uRXhwYW5kZWR9IFx1MjE5MiA8ZW0+JHtzYy5zb2x1dGlvbi5zb2x2ZWRWYWx1ZVRleHR9PC9lbT48L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMuc3VtbWFyeUxpc3RFbC5hcHBlbmRDaGlsZChyb3cpO1xuICAgIH1cbiAgICB0aGlzLnN1bW1hcnlNb2RhbEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2VkKCk7XG4gIH1cblxuICBpc1N1bW1hcnlPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAhdGhpcy5zdW1tYXJ5TW9kYWxFbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRGZWVkYmFjayhraW5kOiAnbmV1dHJhbCcgfCAnZXJyb3InIHwgJ3N1Y2Nlc3MnLCB0ZXh0OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyRWwuY2xhc3NOYW1lID0gYGZlZWRiYWNrLWJhbm5lciBpcy0ke2tpbmR9YDtcbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyRWwudGV4dENvbnRlbnQgPSB0ZXh0O1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJBbGwoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJIZWFkZXIoKTtcbiAgICB0aGlzLnJlbmRlckJyaWVmKCk7XG4gICAgdGhpcy5yZW5kZXJUcmF5KCk7XG4gICAgdGhpcy5yZW5kZXJFcXVhdGlvbkZyYW1lKCk7XG4gICAgdGhpcy5yZW5kZXJCYWxhbmNlU2NhbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySGVhZGVyKCk6IHZvaWQge1xuICAgIHRoaXMuc2NvcmVWYWx1ZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIHRoaXMucHJvZ3Jlc3NWYWx1ZUVsLnRleHRDb250ZW50ID0gYCR7dGhpcy5zb2x2ZWRJZHMuc2l6ZX0vJHtTQ0VOQVJJT1MubGVuZ3RofWA7XG5cbiAgICB0aGlzLmNhc2VUYWJzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgU0NFTkFSSU9TLmZvckVhY2goKHNjLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnY2FzZS10YWInO1xuICAgICAgaWYgKGlkeCA9PT0gdGhpcy5zY2VuYXJpb0luZGV4KSBidG4uY2xhc3NMaXN0LmFkZCgnaXMtYWN0aXZlJyk7XG4gICAgICBpZiAodGhpcy5zb2x2ZWRJZHMuaGFzKHNjLmlkKSkgYnRuLmNsYXNzTGlzdC5hZGQoJ2lzLXNvbHZlZCcpO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGAke3RoaXMuc29sdmVkSWRzLmhhcyhzYy5pZCkgPyAnPHNwYW4gY2xhc3M9XCJ0YWItY2hlY2tcIj5cdTI3MTM8L3NwYW4+JyA6ICcnfSR7c2Muc2hvcnROYW1lfWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmIChpZHggIT09IHRoaXMuc2NlbmFyaW9JbmRleCkge1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uSGlnaGxpZ2h0KCk7XG4gICAgICAgICAgdGhpcy5sb2FkU2NlbmFyaW8oaWR4KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLmNhc2VUYWJzRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQnJpZWYoKTogdm9pZCB7XG4gICAgY29uc3Qgc2MgPSB0aGlzLmdldFNjZW5hcmlvKCk7XG4gICAgY29uc3QgdG9rZW5zQnlJZCA9IHRoaXMuZ2V0VG9rZW5zTWFwKHNjKTtcbiAgICB0aGlzLmJyaWVmRGVwdEVsLnRleHRDb250ZW50ID0gYCR7c2MubnVtYmVyTGFiZWx9IFx1MDBCNyAke3NjLmRlcGFydG1lbnR9YDtcbiAgICB0aGlzLmJyaWVmVGl0bGVFbC50ZXh0Q29udGVudCA9IHNjLnRpdGxlO1xuICAgIHRoaXMuYnJpZWZCYWRnZUVsLnRleHRDb250ZW50ID0gdGhpcy5zb2x2ZWRJZHMuaGFzKHNjLmlkKSA/ICdBUFBST1ZFRCcgOiAnUEVORElORyBSRVZJRVcnO1xuICAgIHRoaXMuYnJpZWZCYWRnZUVsLmNsYXNzTGlzdC50b2dnbGUoJ2lzLWFwcHJvdmVkJywgdGhpcy5zb2x2ZWRJZHMuaGFzKHNjLmlkKSk7XG5cbiAgICB0aGlzLmJyaWVmU2VudGVuY2VzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgc2Muc2VudGVuY2VzLmZvckVhY2goKHNlbnRlbmNlLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9ICdicmllZi1zZW50ZW5jZSc7XG4gICAgICBpZiAodGhpcy5mbGFnZ2VkU2VudGVuY2VJZHMuaGFzKHNlbnRlbmNlLmlkKSkge1xuICAgICAgICByb3cuY2xhc3NMaXN0LmFkZCgnaXMtZmxhZ2dlZCcpO1xuICAgICAgfVxuICAgICAgY29uc3QgaXNTZW50ZW5jZVZlcmlmaWVkID0gdGhpcy52ZXJpZmllZCAmJiBpZHggPCB0aGlzLnZlcmlmaWVkU2VudGVuY2VDb3VudDtcbiAgICAgIGlmIChpc1NlbnRlbmNlVmVyaWZpZWQpIHtcbiAgICAgICAgcm93LmNsYXNzTGlzdC5hZGQoJ2lzLXZlcmlmaWVkJyk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdwJyk7XG4gICAgICBwLmNsYXNzTmFtZSA9ICdzZW50ZW5jZS1jb3B5JztcbiAgICAgIGZvciAoY29uc3Qgc2VnIG9mIHNlbnRlbmNlLnNlZ21lbnRzKSB7XG4gICAgICAgIGlmIChzZWcudGV4dCkge1xuICAgICAgICAgIHAuYXBwZW5kQ2hpbGQoZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUoc2VnLnRleHQpKTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWcudG9rZW5JZCkge1xuICAgICAgICAgIGNvbnN0IHRva2VuID0gdG9rZW5zQnlJZFtzZWcudG9rZW5JZF07XG4gICAgICAgICAgaWYgKHRva2VuKSB7XG4gICAgICAgICAgICBjb25zdCBjaGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgICAgICBjaGlwLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgICAgIGNoaXAuY2xhc3NOYW1lID0gJ2lubGluZS10b2tlbic7XG4gICAgICAgICAgICBjaGlwLmRhdGFzZXQudG9rZW5JZCA9IHRva2VuLmlkO1xuICAgICAgICAgICAgY2hpcC50ZXh0Q29udGVudCA9IHRva2VuLmlubGluZVRleHQ7XG5cbiAgICAgICAgICAgIGNvbnN0IGlzSGlnaGxpZ2h0ZWQgPSB0aGlzLmhpZ2hsaWdodGVkSWRzLmhhcyh0b2tlbi5pZCk7XG4gICAgICAgICAgICBjb25zdCBpc1BsYWNlZCA9IEJvb2xlYW4odGhpcy5maW5kU2xvdEhvbGRpbmdUb2tlbih0b2tlbi5pZCkpO1xuICAgICAgICAgICAgaWYgKGlzSGlnaGxpZ2h0ZWQpIGNoaXAuY2xhc3NMaXN0LmFkZCgnaXMtaGlnaGxpZ2h0ZWQnKTtcbiAgICAgICAgICAgIGlmIChpc1BsYWNlZCkgY2hpcC5jbGFzc0xpc3QuYWRkKCdpcy1wbGFjZWQnKTtcbiAgICAgICAgICAgIGlmICh0aGlzLnNlbGVjdGVkVG9rZW5JZCA9PT0gdG9rZW4uaWQpIGNoaXAuY2xhc3NMaXN0LmFkZCgnaXMtc2VsZWN0ZWQnKTtcblxuICAgICAgICAgICAgY2hpcC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB0aGlzLnN0YXJ0VG9rZW5EcmFnKGUsIHRva2VuLmlkLCBudWxsLCB0cnVlKSk7XG4gICAgICAgICAgICBwLmFwcGVuZENoaWxkKGNoaXApO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcm93LmFwcGVuZENoaWxkKHApO1xuXG4gICAgICBpZiAoaXNTZW50ZW5jZVZlcmlmaWVkKSB7XG4gICAgICAgIGNvbnN0IHByb29mID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIHByb29mLmNsYXNzTmFtZSA9ICdzZW50ZW5jZS1wcm9vZic7XG4gICAgICAgIHByb29mLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cInByb29mLWNoZWNrXCI+XHUyNzEzPC9zcGFuPiAke3NlbnRlbmNlLnZlcmlmaWNhdGlvblByb29mfWA7XG4gICAgICAgIHJvdy5hcHBlbmRDaGlsZChwcm9vZik7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuYnJpZWZTZW50ZW5jZXNFbC5hcHBlbmRDaGlsZChyb3cpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUcmF5KCk6IHZvaWQge1xuICAgIGNvbnN0IHNjID0gdGhpcy5nZXRTY2VuYXJpbygpO1xuICAgIGNvbnN0IGhpZ2hsaWdodGVkVG9rZW5zID0gc2MudG9rZW5zLmZpbHRlcigodCkgPT4gdGhpcy5oaWdobGlnaHRlZElkcy5oYXModC5pZCkpO1xuXG4gICAgaWYgKGhpZ2hsaWdodGVkVG9rZW5zLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy50cmF5SGludEVsLnRleHRDb250ZW50ID0gYEhpZ2hsaWdodCBxdWFudGl0aWVzIGluIHRoZSBicmllZiBhYm92ZSAoMC8ke3NjLnRva2Vucy5sZW5ndGh9IGV4dHJhY3RlZClgO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCByZW1haW5pbmcgPSBoaWdobGlnaHRlZFRva2Vucy5maWx0ZXIoKHQpID0+ICF0aGlzLmZpbmRTbG90SG9sZGluZ1Rva2VuKHQuaWQpKS5sZW5ndGg7XG4gICAgICB0aGlzLnRyYXlIaW50RWwudGV4dENvbnRlbnQgPVxuICAgICAgICByZW1haW5pbmcgPiAwXG4gICAgICAgICAgPyBgRXh0cmFjdGVkIHRva2VucyAoJHtoaWdobGlnaHRlZFRva2Vucy5sZW5ndGh9LyR7c2MudG9rZW5zLmxlbmd0aH0pIFx1MjAxNCBkcmFnIG9yIHRhcCBhIHNsb3Q6YFxuICAgICAgICAgIDogYEFsbCBoaWdobGlnaHRlZCB0b2tlbnMgcGxhY2VkICgke2hpZ2hsaWdodGVkVG9rZW5zLmxlbmd0aH0vJHtzYy50b2tlbnMubGVuZ3RofSlgO1xuICAgIH1cblxuICAgIHRoaXMudG9rZW5UcmF5RWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCB0b2tlbiBvZiBzYy50b2tlbnMpIHtcbiAgICAgIGNvbnN0IGlzSGlnaGxpZ2h0ZWQgPSB0aGlzLmhpZ2hsaWdodGVkSWRzLmhhcyh0b2tlbi5pZCk7XG4gICAgICBjb25zdCBpc1BsYWNlZCA9IEJvb2xlYW4odGhpcy5maW5kU2xvdEhvbGRpbmdUb2tlbih0b2tlbi5pZCkpO1xuICAgICAgaWYgKCFpc0hpZ2hsaWdodGVkKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY2FyZC50eXBlID0gJ2J1dHRvbic7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICd0cmF5LXRva2VuJztcbiAgICAgIGNhcmQuZGF0YXNldC50b2tlbklkID0gdG9rZW4uaWQ7XG4gICAgICBpZiAoaXNQbGFjZWQpIGNhcmQuY2xhc3NMaXN0LmFkZCgnaXMtdXNlZCcpO1xuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRUb2tlbklkID09PSB0b2tlbi5pZCkgY2FyZC5jbGFzc0xpc3QuYWRkKCdpcy1zZWxlY3RlZCcpO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwidG9rZW4tdmFsXCI+JHt0b2tlbi5jaGlwTGFiZWx9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cInRva2VuLXVuaXRcIj4ke3Rva2VuLnVuaXR9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgICBpZiAoaXNQbGFjZWQgfHwgdGhpcy52ZXJpZmllZCkgcmV0dXJuO1xuICAgICAgICB0aGlzLnN0YXJ0VG9rZW5EcmFnKGUsIHRva2VuLmlkLCBudWxsLCBmYWxzZSk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMudG9rZW5UcmF5RWwuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFcXVhdGlvbkZyYW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjID0gdGhpcy5nZXRTY2VuYXJpbygpO1xuICAgIGNvbnN0IHRva2Vuc0J5SWQgPSB0aGlzLmdldFRva2Vuc01hcChzYyk7XG4gICAgY29uc3Qgc2xvdHNCeUlkOiBSZWNvcmQ8c3RyaW5nLCBFcXVhdGlvblNsb3REZWY+ID0ge307XG4gICAgZm9yIChjb25zdCBzIG9mIHNjLnNsb3RzKSBzbG90c0J5SWRbcy5pZF0gPSBzO1xuXG4gICAgdGhpcy5lcUNhdGVnb3J5RWwudGV4dENvbnRlbnQgPSBzYy5jYXRlZ29yeUxhYmVsO1xuICAgIHRoaXMuZXFPYmplY3RpdmVFbC50ZXh0Q29udGVudCA9IHNjLm9iamVjdGl2ZTtcblxuICAgIHRoaXMuZXFGcmFtZUVsLmlubmVySFRNTCA9ICcnO1xuXG4gICAgY29uc3QgbGhzV3JhcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGxoc1dyYXAuY2xhc3NOYW1lID0gJ2VxLXNpZGUgZXEtbGhzJztcbiAgICB0aGlzLmFwcGVuZEVxdWF0aW9uUGFydHMobGhzV3JhcCwgc2MubGhzUGFydHMsIHNsb3RzQnlJZCwgdG9rZW5zQnlJZCk7XG5cbiAgICBjb25zdCBlcUJhZGdlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZXFCYWRnZS5jbGFzc05hbWUgPSAnZXEtZXF1YWxzJztcbiAgICBlcUJhZGdlLnRleHRDb250ZW50ID0gJz0nO1xuXG4gICAgY29uc3QgcmhzV3JhcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHJoc1dyYXAuY2xhc3NOYW1lID0gJ2VxLXNpZGUgZXEtcmhzJztcbiAgICB0aGlzLmFwcGVuZEVxdWF0aW9uUGFydHMocmhzV3JhcCwgc2MucmhzUGFydHMsIHNsb3RzQnlJZCwgdG9rZW5zQnlJZCk7XG5cbiAgICB0aGlzLmVxRnJhbWVFbC5hcHBlbmRDaGlsZChsaHNXcmFwKTtcbiAgICB0aGlzLmVxRnJhbWVFbC5hcHBlbmRDaGlsZChlcUJhZGdlKTtcbiAgICB0aGlzLmVxRnJhbWVFbC5hcHBlbmRDaGlsZChyaHNXcmFwKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwZW5kRXF1YXRpb25QYXJ0cyhcbiAgICBjb250YWluZXI6IEhUTUxFbGVtZW50LFxuICAgIHBhcnRzOiBFcXVhdGlvblBhcnRbXSxcbiAgICBzbG90c0J5SWQ6IFJlY29yZDxzdHJpbmcsIEVxdWF0aW9uU2xvdERlZj4sXG4gICAgdG9rZW5zQnlJZDogUmVjb3JkPHN0cmluZywgQnJpZWZUb2tlbj5cbiAgKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBwYXJ0IG9mIHBhcnRzKSB7XG4gICAgICBpZiAocGFydC5raW5kID09PSAnb3AnKSB7XG4gICAgICAgIGNvbnN0IG9wID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBvcC5jbGFzc05hbWUgPSAnZXEtb3AnO1xuICAgICAgICBvcC50ZXh0Q29udGVudCA9IHBhcnQudGV4dDtcbiAgICAgICAgY29udGFpbmVyLmFwcGVuZENoaWxkKG9wKTtcbiAgICAgIH0gZWxzZSBpZiAocGFydC5raW5kID09PSAndmFyJykge1xuICAgICAgICBjb25zdCB2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICB2LmNsYXNzTmFtZSA9ICdlcS1maXhlZC12YXInO1xuICAgICAgICB2LnRleHRDb250ZW50ID0gcGFydC50ZXh0O1xuICAgICAgICBjb250YWluZXIuYXBwZW5kQ2hpbGQodik7XG4gICAgICB9IGVsc2UgaWYgKHBhcnQua2luZCA9PT0gJ3Nsb3QnKSB7XG4gICAgICAgIGNvbnN0IHNsb3QgPSBzbG90c0J5SWRbcGFydC5zbG90SWRdO1xuICAgICAgICBpZiAoIXNsb3QpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBwbGFjZWRJZCA9IHRoaXMucGxhY2VtZW50c1tzbG90LmlkXTtcbiAgICAgICAgY29uc3QgcGxhY2VkVG9rZW4gPSBwbGFjZWRJZCA/IHRva2Vuc0J5SWRbcGxhY2VkSWRdIDogbnVsbDtcblxuICAgICAgICBjb25zdCBzbG90RWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgc2xvdEVsLmNsYXNzTmFtZSA9ICdlcS1zbG90JztcbiAgICAgICAgc2xvdEVsLmRhdGFzZXQuc2xvdElkID0gc2xvdC5pZDtcbiAgICAgICAgaWYgKHBsYWNlZFRva2VuKSBzbG90RWwuY2xhc3NMaXN0LmFkZCgnaXMtZmlsbGVkJyk7XG4gICAgICAgIGlmICh0aGlzLndyb25nU2xvdElkcy5oYXMoc2xvdC5pZCkpIHNsb3RFbC5jbGFzc0xpc3QuYWRkKCdpcy1lcnJvcicpO1xuICAgICAgICBpZiAodGhpcy5lbXB0eVNsb3RJZHMuaGFzKHNsb3QuaWQpKSBzbG90RWwuY2xhc3NMaXN0LmFkZCgnaXMtZW1wdHktZXJyb3InKTtcbiAgICAgICAgaWYgKHRoaXMudmVyaWZpZWQpIHNsb3RFbC5jbGFzc0xpc3QuYWRkKCdpcy12ZXJpZmllZCcpO1xuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZFRva2VuSWQgJiYgIXBsYWNlZFRva2VuICYmICF0aGlzLnZlcmlmaWVkKSB7XG4gICAgICAgICAgc2xvdEVsLmNsYXNzTGlzdC5hZGQoJ2lzLXRhcmdldC1yZWFkeScpO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgaGVhZGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBoZWFkZXIuY2xhc3NOYW1lID0gJ3Nsb3QtbGFiZWwnO1xuICAgICAgICBoZWFkZXIudGV4dENvbnRlbnQgPSBzbG90LmxhYmVsO1xuICAgICAgICBzbG90RWwuYXBwZW5kQ2hpbGQoaGVhZGVyKTtcblxuICAgICAgICBpZiAocGxhY2VkVG9rZW4pIHtcbiAgICAgICAgICBjb25zdCBwbGFjZWRDaGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgICAgcGxhY2VkQ2hpcC5jbGFzc05hbWUgPSAnc2xvdC1wbGFjZWQtY2hpcCc7XG4gICAgICAgICAgcGxhY2VkQ2hpcC5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInRva2VuLXZhbFwiPiR7cGxhY2VkVG9rZW4uY2hpcExhYmVsfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidG9rZW4tdW5pdFwiPiR7cGxhY2VkVG9rZW4udW5pdH08L3NwYW4+XG4gICAgICAgICAgYDtcbiAgICAgICAgICBpZiAoIXRoaXMudmVyaWZpZWQpIHtcbiAgICAgICAgICAgIHBsYWNlZENoaXAuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICAgICAgICB0aGlzLnN0YXJ0VG9rZW5EcmFnKGUsIHBsYWNlZFRva2VuLmlkLCBzbG90LmlkLCBmYWxzZSk7XG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgc2xvdEVsLmFwcGVuZENoaWxkKHBsYWNlZENoaXApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IHVuaXRFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgICB1bml0RWwuY2xhc3NOYW1lID0gJ3Nsb3QtcGxhY2Vob2xkZXInO1xuICAgICAgICAgIHVuaXRFbC50ZXh0Q29udGVudCA9IHNsb3QudW5pdEhpbnQ7XG4gICAgICAgICAgc2xvdEVsLmFwcGVuZENoaWxkKHVuaXRFbCk7XG4gICAgICAgIH1cblxuICAgICAgICBzbG90RWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKHRoaXMudmVyaWZpZWQpIHJldHVybjtcbiAgICAgICAgICBpZiAodGhpcy5zZWxlY3RlZFRva2VuSWQpIHtcbiAgICAgICAgICAgIHRoaXMucGxhY2VUb2tlbkluU2xvdCh0aGlzLnNlbGVjdGVkVG9rZW5JZCwgc2xvdC5pZCk7XG4gICAgICAgICAgfSBlbHNlIGlmIChwbGFjZWRUb2tlbikge1xuICAgICAgICAgICAgdGhpcy5yZW1vdmVUb2tlbkZyb21TbG90KHNsb3QuaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgY29udGFpbmVyLmFwcGVuZENoaWxkKHNsb3RFbCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJCYWxhbmNlU2NhbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2MgPSB0aGlzLmdldFNjZW5hcmlvKCk7XG4gICAgY29uc3QgdG9rZW5zQnlJZCA9IHRoaXMuZ2V0VG9rZW5zTWFwKHNjKTtcbiAgICBjb25zdCBldmFsUmVzID0gc2MuZXZhbHVhdGVCYWxhbmNlKHRoaXMucGxhY2VtZW50cywgdG9rZW5zQnlJZCk7XG5cbiAgICBjb25zdCBkZWcgPSB0aGlzLnZlcmlmaWVkID8gMCA6IE1hdGgucm91bmQoZXZhbFJlcy50aWx0ICogMTEpO1xuICAgIGlmICh0aGlzLmJhbGFuY2VCZWFtR3JvdXBFbCkge1xuICAgICAgdGhpcy5iYWxhbmNlQmVhbUdyb3VwRWwuc2V0QXR0cmlidXRlKCd0cmFuc2Zvcm0nLCBgcm90YXRlKCR7ZGVnfSAxNTAgMjgpYCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudmVyaWZpZWQpIHtcbiAgICAgIHRoaXMuYmFsYW5jZUxoc1RleHRFbC50ZXh0Q29udGVudCA9IHNjLnNvbHV0aW9uLmxoc051bWVyaWNMYWJlbDtcbiAgICAgIHRoaXMuYmFsYW5jZVJoc1RleHRFbC50ZXh0Q29udGVudCA9IHNjLnNvbHV0aW9uLnJoc051bWVyaWNMYWJlbDtcbiAgICAgIHRoaXMuYmFsYW5jZVN0YXRlVGV4dEVsLnRleHRDb250ZW50ID0gJ0JBTEFOQ0VEIFx1MDBCNyBWRVJJRklFRCc7XG4gICAgICB0aGlzLmJhbGFuY2VTdGF0ZVRleHRFbC5jbGFzc05hbWUgPSAnYmFsYW5jZS1zdGF0dXMgaXMtYmFsYW5jZWQnO1xuICAgIH0gZWxzZSBpZiAodGhpcy53cm9uZ1Nsb3RJZHMuc2l6ZSA+IDApIHtcbiAgICAgIHRoaXMuYmFsYW5jZUxoc1RleHRFbC50ZXh0Q29udGVudCA9IGV2YWxSZXMubGhzTGFiZWw7XG4gICAgICB0aGlzLmJhbGFuY2VSaHNUZXh0RWwudGV4dENvbnRlbnQgPSBldmFsUmVzLnJoc0xhYmVsO1xuICAgICAgdGhpcy5iYWxhbmNlU3RhdGVUZXh0RWwudGV4dENvbnRlbnQgPSAnVU5CQUxBTkNFRCBcdTAwQjcgQ0hFQ0sgVU5JVFMnO1xuICAgICAgdGhpcy5iYWxhbmNlU3RhdGVUZXh0RWwuY2xhc3NOYW1lID0gJ2JhbGFuY2Utc3RhdHVzIGlzLWVycm9yJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5iYWxhbmNlTGhzVGV4dEVsLnRleHRDb250ZW50ID0gZXZhbFJlcy5saHNMYWJlbDtcbiAgICAgIHRoaXMuYmFsYW5jZVJoc1RleHRFbC50ZXh0Q29udGVudCA9IGV2YWxSZXMucmhzTGFiZWw7XG4gICAgICB0aGlzLmJhbGFuY2VTdGF0ZVRleHRFbC50ZXh0Q29udGVudCA9ICdNT0RFTElORyBMRURHRVInO1xuICAgICAgdGhpcy5iYWxhbmNlU3RhdGVUZXh0RWwuY2xhc3NOYW1lID0gJ2JhbGFuY2Utc3RhdHVzJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNvbHV0aW9uQ2FyZChzYzogU2NlbmFyaW9EZWYpOiB2b2lkIHtcbiAgICB0aGlzLnNvbHV0aW9uQ2FyZEVsLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJzb2wtdG9wXCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwic29sLWxhYmVsXCI+JHtzYy5zb2x1dGlvbi52YXJpYWJsZUxhYmVsfTwvc3Bhbj5cbiAgICAgICAgPHN0cm9uZyBjbGFzcz1cInNvbC12YWx1ZVwiPiR7c2Muc29sdXRpb24uc29sdmVkVmFsdWVUZXh0fTwvc3Ryb25nPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic29sLWVxXCI+JHtzYy5zb2x1dGlvbi5lcXVhdGlvbkV4cGFuZGVkfTwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInNvbC1ub3RlXCI+JHtzYy5zb2x1dGlvbi5kZWNpc2lvbk5vdGV9PC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIC8vIC0tLSBQb2ludGVyIERyYWcgJiBEcm9wIC0tLVxuICBwcml2YXRlIHN0YXJ0VG9rZW5EcmFnKFxuICAgIGU6IFBvaW50ZXJFdmVudCxcbiAgICB0b2tlbklkOiBzdHJpbmcsXG4gICAgc291cmNlU2xvdElkOiBzdHJpbmcgfCBudWxsLFxuICAgIGZyb21CcmllZklubGluZTogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBpZiAodGhpcy52ZXJpZmllZCB8fCBlLmJ1dHRvbiAhPT0gMCkgcmV0dXJuO1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcblxuICAgIHRoaXMuZHJhZyA9IHtcbiAgICAgIHRva2VuSWQsXG4gICAgICBzb3VyY2VTbG90SWQsXG4gICAgICBwb2ludGVySWQ6IGUucG9pbnRlcklkLFxuICAgICAgc3RhcnRYOiBlLmNsaWVudFgsXG4gICAgICBzdGFydFk6IGUuY2xpZW50WSxcbiAgICAgIGRyYWdnaW5nOiBmYWxzZSxcbiAgICAgIGdob3N0RWw6IG51bGwsXG4gICAgICBob3ZlcmVkU2xvdElkOiBudWxsLFxuICAgIH07XG5cbiAgICAvLyBSZW1lbWJlciB3aGV0aGVyIHRoaXMgY2FtZSBmcm9tIGJyaWVmIGlubGluZSBzbyBhIHNpbXBsZSBjbGljayBoaWdobGlnaHRzL3NlbGVjdHNcbiAgICAodGhpcy5kcmFnIGFzIERyYWdTdGF0ZSAmIHsgZnJvbUJyaWVmSW5saW5lPzogYm9vbGVhbiB9KS5mcm9tQnJpZWZJbmxpbmUgPSBmcm9tQnJpZWZJbmxpbmU7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJNb3ZlID0gKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQgPT4ge1xuICAgIGlmICghdGhpcy5kcmFnIHx8IGUucG9pbnRlcklkICE9PSB0aGlzLmRyYWcucG9pbnRlcklkKSByZXR1cm47XG5cbiAgICBjb25zdCBkeCA9IGUuY2xpZW50WCAtIHRoaXMuZHJhZy5zdGFydFg7XG4gICAgY29uc3QgZHkgPSBlLmNsaWVudFkgLSB0aGlzLmRyYWcuc3RhcnRZO1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG5cbiAgICBpZiAoIXRoaXMuZHJhZy5kcmFnZ2luZyAmJiBkaXN0ID4gNikge1xuICAgICAgdGhpcy5kcmFnLmRyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuaGlnaGxpZ2h0ZWRJZHMuYWRkKHRoaXMuZHJhZy50b2tlbklkKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGlja3VwKCk7XG4gICAgICB0aGlzLnNwYXduRHJhZ0dob3N0KHRoaXMuZHJhZy50b2tlbklkLCBlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICB0aGlzLnJlbmRlckJyaWVmKCk7XG4gICAgICB0aGlzLnJlbmRlclRyYXkoKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5kcmFnLmRyYWdnaW5nICYmIHRoaXMuZHJhZy5naG9zdEVsKSB7XG4gICAgICB0aGlzLmRyYWcuZ2hvc3RFbC5zdHlsZS50cmFuc2Zvcm0gPSBgdHJhbnNsYXRlM2QoJHtlLmNsaWVudFh9cHgsICR7ZS5jbGllbnRZfXB4LCAwKSB0cmFuc2xhdGUoLTUwJSwgLTUwJSkgcm90YXRlKC0yZGVnKWA7XG4gICAgICBjb25zdCBob3ZlcmVkID0gdGhpcy5maW5kU2xvdFVuZGVyUG9pbnQoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgaWYgKGhvdmVyZWQgIT09IHRoaXMuZHJhZy5ob3ZlcmVkU2xvdElkKSB7XG4gICAgICAgIHRoaXMuZHJhZy5ob3ZlcmVkU2xvdElkID0gaG92ZXJlZDtcbiAgICAgICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLmVxLXNsb3QuaXMtZHJhZy1ob3ZlcicpLmZvckVhY2goKGVsKSA9PiBlbC5jbGFzc0xpc3QucmVtb3ZlKCdpcy1kcmFnLWhvdmVyJykpO1xuICAgICAgICBpZiAoaG92ZXJlZCkge1xuICAgICAgICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoYC5lcS1zbG90W2RhdGEtc2xvdC1pZD1cIiR7aG92ZXJlZH1cIl1gKT8uY2xhc3NMaXN0LmFkZCgnaXMtZHJhZy1ob3ZlcicpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlclVwID0gKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQgPT4ge1xuICAgIGlmICghdGhpcy5kcmFnIHx8IGUucG9pbnRlcklkICE9PSB0aGlzLmRyYWcucG9pbnRlcklkKSByZXR1cm47XG4gICAgY29uc3QgZHJhZyA9IHRoaXMuZHJhZyBhcyBEcmFnU3RhdGUgJiB7IGZyb21CcmllZklubGluZT86IGJvb2xlYW4gfTtcbiAgICB0aGlzLmRyYWcgPSBudWxsO1xuXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLmVxLXNsb3QuaXMtZHJhZy1ob3ZlcicpLmZvckVhY2goKGVsKSA9PiBlbC5jbGFzc0xpc3QucmVtb3ZlKCdpcy1kcmFnLWhvdmVyJykpO1xuICAgIGlmIChkcmFnLmdob3N0RWwpIHtcbiAgICAgIGRyYWcuZ2hvc3RFbC5yZW1vdmUoKTtcbiAgICB9XG5cbiAgICBpZiAoIWRyYWcuZHJhZ2dpbmcpIHtcbiAgICAgIC8vIFRyZWF0IGFzIGNyaXNwIGNsaWNrL3RhcFxuICAgICAgaWYgKGRyYWcuc291cmNlU2xvdElkKSB7XG4gICAgICAgIHRoaXMucmVtb3ZlVG9rZW5Gcm9tU2xvdChkcmFnLnNvdXJjZVNsb3RJZCk7XG4gICAgICB9IGVsc2UgaWYgKGRyYWcuZnJvbUJyaWVmSW5saW5lKSB7XG4gICAgICAgIHRoaXMuaGlnaGxpZ2h0VG9rZW4oZHJhZy50b2tlbklkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFRyYXkgdG9rZW4gY2xpY2sgdG9nZ2xlcyBzZWxlY3Rpb25cbiAgICAgICAgdGhpcy5zZWxlY3RlZFRva2VuSWQgPSB0aGlzLnNlbGVjdGVkVG9rZW5JZCA9PT0gZHJhZy50b2tlbklkID8gbnVsbCA6IGRyYWcudG9rZW5JZDtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25IaWdobGlnaHQoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJUcmF5KCk7XG4gICAgICAgIHRoaXMucmVuZGVyRXF1YXRpb25GcmFtZSgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGRyb3BTbG90SWQgPSB0aGlzLmZpbmRTbG90VW5kZXJQb2ludChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgaWYgKGRyb3BTbG90SWQpIHtcbiAgICAgIHRoaXMucGxhY2VUb2tlbkluU2xvdChkcmFnLnRva2VuSWQsIGRyb3BTbG90SWQsIGRyYWcuc291cmNlU2xvdElkKTtcbiAgICB9IGVsc2UgaWYgKGRyYWcuc291cmNlU2xvdElkKSB7XG4gICAgICB0aGlzLnJlbW92ZVRva2VuRnJvbVNsb3QoZHJhZy5zb3VyY2VTbG90SWQpO1xuICAgIH1cbiAgfTtcblxuICBwcml2YXRlIHNwYXduRHJhZ0dob3N0KHRva2VuSWQ6IHN0cmluZywgeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzYyA9IHRoaXMuZ2V0U2NlbmFyaW8oKTtcbiAgICBjb25zdCB0b2tlbiA9IHNjLnRva2Vucy5maW5kKCh0KSA9PiB0LmlkID09PSB0b2tlbklkKTtcbiAgICBpZiAoIXRva2VuIHx8ICF0aGlzLmRyYWcpIHJldHVybjtcblxuICAgIGNvbnN0IGdob3N0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZ2hvc3QuY2xhc3NOYW1lID0gJ2RyYWctZ2hvc3QnO1xuICAgIGdob3N0LmlubmVySFRNTCA9IGBcbiAgICAgIDxzcGFuIGNsYXNzPVwidG9rZW4tdmFsXCI+JHt0b2tlbi5jaGlwTGFiZWx9PC9zcGFuPlxuICAgICAgPHNwYW4gY2xhc3M9XCJ0b2tlbi11bml0XCI+JHt0b2tlbi51bml0fTwvc3Bhbj5cbiAgICBgO1xuICAgIGdob3N0LnN0eWxlLnRyYW5zZm9ybSA9IGB0cmFuc2xhdGUzZCgke3h9cHgsICR7eX1weCwgMCkgdHJhbnNsYXRlKC01MCUsIC01MCUpIHJvdGF0ZSgtMmRlZylgO1xuICAgIGRvY3VtZW50LmJvZHkuYXBwZW5kQ2hpbGQoZ2hvc3QpO1xuICAgIHRoaXMuZHJhZy5naG9zdEVsID0gZ2hvc3Q7XG4gIH1cblxuICBwcml2YXRlIGZpbmRTbG90VW5kZXJQb2ludCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHN0cmluZyB8IG51bGwge1xuICAgIGNvbnN0IHNsb3RzID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5lcS1zbG90Jyk7XG4gICAgZm9yIChjb25zdCBlbCBvZiBzbG90cykge1xuICAgICAgY29uc3QgcmVjdCA9IGVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgLy8gR2VuZXJvdXMgMTBweCBwYWRkaW5nIGZvciBlZmZvcnRsZXNzIGRyb3AgZmVlbFxuICAgICAgaWYgKHggPj0gcmVjdC5sZWZ0IC0gMTAgJiYgeCA8PSByZWN0LnJpZ2h0ICsgMTAgJiYgeSA+PSByZWN0LnRvcCAtIDEwICYmIHkgPD0gcmVjdC5ib3R0b20gKyAxMCkge1xuICAgICAgICByZXR1cm4gZWwuZGF0YXNldC5zbG90SWQgPz8gbnVsbDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJWZXJpZnlUaW1lcnMoKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCB0aGlzLmhhbmRsZVBvaW50ZXJNb3ZlKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgdGhpcy5oYW5kbGVQb2ludGVyVXApO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgdGhpcy5oYW5kbGVQb2ludGVyVXApO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IERlc2tDYW52YXMgfSBmcm9tICcuL2Rlc2tDYW52YXMnO1xuaW1wb3J0IHsgU0NFTkFSSU9TIH0gZnJvbSAnLi9zY2VuYXJpb3MnO1xuaW1wb3J0IHsgRGVza0F1ZGlvIH0gZnJvbSAnLi9zb3VuZCc7XG5pbXBvcnQgdHlwZSB7IEdhbWVIYW5kbGUsIEdhbWVTY3JlZW4sIEdhbWVTdGF0ZVNuYXBzaG90LCBQZXJzaXN0ZWRQcm9ncmVzcyB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgV29ya3NwYWNlVUkgfSBmcm9tICcuL3dvcmtzcGFjZVVJJztcblxuY29uc3QgU0FWRV9LRVkgPSAnbGVkZ2VyLWxvZ2ljLWRlc2stdjEnO1xuXG5jbGFzcyBMZWRnZXJMb2dpY0FwcCB7XG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRpbWVzdGFtcCA9IDA7XG5cbiAgcHJpdmF0ZSBkZXNrQ2FudmFzOiBEZXNrQ2FudmFzO1xuICBwcml2YXRlIGF1ZGlvOiBEZXNrQXVkaW87XG4gIHByaXZhdGUgdWk6IFdvcmtzcGFjZVVJO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHdvcmtzcGFjZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFydEJ0bkVsOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVzay1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gICAgaWYgKCFjYW52YXMpIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjZGVzay1jYW52YXMnKTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLndvcmtzcGFjZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dvcmtzcGFjZS1zaGVsbCcpITtcbiAgICB0aGlzLnN0YXJ0QnRuRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmRlc2tDYW52YXMgPSBuZXcgRGVza0NhbnZhcyhjYW52YXMpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgRGVza0F1ZGlvKGZhbHNlKTtcblxuICAgIHRoaXMudWkgPSBuZXcgV29ya3NwYWNlVUkoe1xuICAgICAgb25IaWdobGlnaHQ6ICgpID0+IHRoaXMuYXVkaW8ucGxheUhpZ2hsaWdodCgpLFxuICAgICAgb25QaWNrdXA6ICgpID0+IHRoaXMuYXVkaW8ucGxheVBpY2t1cCgpLFxuICAgICAgb25Ecm9wOiAoKSA9PiB0aGlzLmF1ZGlvLnBsYXlEcm9wKCksXG4gICAgICBvblJlbW92ZTogKCkgPT4gdGhpcy5hdWRpby5wbGF5UmVtb3ZlKCksXG4gICAgICBvbkVycm9yOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUVycm9yKCk7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjUpO1xuICAgICAgfSxcbiAgICAgIG9uQ2hlY2tTdGVwOiAoaWR4KSA9PiB0aGlzLmF1ZGlvLnBsYXlDaGVjayhpZHgpLFxuICAgICAgb25BcHByb3ZlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUFwcHJvdmUoKTtcbiAgICAgICAgdGhpcy5kZXNrQ2FudmFzLnRyaWdnZXJBcHByb3ZhbEJ1cnN0KDAuNjgsIDAuNTIpO1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKFsxNSwgNDAsIDIwXSk7XG4gICAgICAgIHZvaWQgdGhpcy5wZXJzaXN0KCk7XG4gICAgICB9LFxuICAgICAgb25TY2VuYXJpb0NoYW5nZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIG9uVG9nZ2xlUmFkaW86ICgpID0+IHtcbiAgICAgICAgdm9pZCB0aGlzLmhhbmRsZVRvZ2dsZVJhZGlvKCk7XG4gICAgICB9LFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnN5bmNBdWRpb1VJKCk7XG4gICAgICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgICB9LFxuICAgICAgb25SZXN0YXJ0U2hpZnQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAgIHZvaWQgdGhpcy5wZXJzaXN0KCk7XG4gICAgICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgICB9LFxuICAgICAgb25TdGF0ZUNoYW5nZWQ6ICgpID0+IHtcbiAgICAgICAgaWYgKCF0aGlzLnVpKSByZXR1cm47XG4gICAgICAgIGlmICh0aGlzLnVpLmlzU3VtbWFyeU9wZW4oKSkge1xuICAgICAgICAgIHRoaXMuc2NyZWVuID0gJ3N1bW1hcnknO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnc3VtbWFyeScpIHtcbiAgICAgICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIHRoaXMuc3RhcnRCdG5FbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5RWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheUVsKSB7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4gdGhpcy5kZXNrQ2FudmFzLnJlc2l6ZSgpKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMuaGFuZGxlS2V5RG93bik7XG5cbiAgICB0aGlzLmV4cG9zZVdpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuc3luY0F1ZGlvVUkoKTtcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZSgpO1xuICAgIHRoaXMuc3RhcnRMb29wKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFBlcnNpc3RlZFByb2dyZXNzPihTQVZFX0tFWSwge1xuICAgICAgICBzb2x2ZWRJZHM6IFtdLFxuICAgICAgICBiZXN0U2NvcmU6IDAsXG4gICAgICAgIHJhZGlvTXV0ZWQ6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgICBpZiAoc2F2ZWQgJiYgQXJyYXkuaXNBcnJheShzYXZlZC5zb2x2ZWRJZHMpKSB7XG4gICAgICAgIHRoaXMudWkuaHlkcmF0ZVByb2dyZXNzKHNhdmVkLnNvbHZlZElkcywgc2F2ZWQuYmVzdFNjb3JlIHx8IDApO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIHN0b3JhZ2UgZXJyb3JzXG4gICAgfVxuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIHBlcnNpc3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHBheWxvYWQ6IFBlcnNpc3RlZFByb2dyZXNzID0ge1xuICAgICAgICBzb2x2ZWRJZHM6IHRoaXMudWkuZ2V0U29sdmVkSWRzKCksXG4gICAgICAgIGJlc3RTY29yZTogdGhpcy51aS5nZXRTY29yZSgpLFxuICAgICAgICByYWRpb011dGVkOiAhdGhpcy5hdWRpby5pc1JhZGlvRW5hYmxlZCgpLFxuICAgICAgfTtcbiAgICAgIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgcGF5bG9hZCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgc3RvcmFnZSBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheUVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMud29ya3NwYWNlRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKS50aGVuKCgpID0+IHtcbiAgICAgIHRoaXMuc3luY0F1ZGlvVUkoKTtcbiAgICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgfSk7XG4gICAgdGhpcy5hdWRpby5wbGF5SGlnaGxpZ2h0KCk7XG4gICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaGFuZGxlVG9nZ2xlUmFkaW8oKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgdGhpcy5hdWRpby50b2dnbGVSYWRpbygpO1xuICAgIHRoaXMuc3luY0F1ZGlvVUkoKTtcbiAgICB2b2lkIHRoaXMucGVyc2lzdCgpO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNBdWRpb1VJKCk6IHZvaWQge1xuICAgIHRoaXMudWkuc2V0UmFkaW9WaXN1YWwodGhpcy5hdWRpby5pc1JhZGlvUGxheWluZygpLCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUtleURvd24gPSAoZTogS2V5Ym9hcmRFdmVudCk6IHZvaWQgPT4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgJiYgIXRoaXMudWkuaXNWZXJpZmllZCgpKSB7XG4gICAgICAgIHRoaXMudWkucnVuU2ltdWxhdGlvbigpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgdm9pZCB0aGlzLmhhbmRsZVRvZ2dsZVJhZGlvKCk7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIHByaXZhdGUgc3RhcnRMb29wKCk6IHZvaWQge1xuICAgIHRoaXMubGFzdFRpbWVzdGFtcCA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGNvbnN0IHRpY2sgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKG5vdyAtIHRoaXMubGFzdFRpbWVzdGFtcCkgLyAxMDAwKSk7XG4gICAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSBub3c7XG4gICAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMuZGVza0NhbnZhcy5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZGVza0NhbnZhcy5yZW5kZXIoKTtcbiAgICAgIHRoaXMucmFmSWQgPSB3aW5kb3cucmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICAgIH07XG4gICAgdGhpcy5yYWZJZCA9IHdpbmRvdy5yZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHNjID0gdGhpcy51aS5nZXRTY2VuYXJpbygpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMudWkuZ2V0U2NvcmUoKSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgc2NlbmFyaW9JbmRleDogdGhpcy51aS5nZXRTY2VuYXJpb0luZGV4KCksXG4gICAgICBzY2VuYXJpb0lkOiBzYy5pZCxcbiAgICAgIHNvbHZlZENvdW50OiB0aGlzLnVpLmdldFNvbHZlZElkcygpLmxlbmd0aCxcbiAgICAgIHRvdGFsU2NlbmFyaW9zOiBTQ0VOQVJJT1MubGVuZ3RoLFxuICAgICAgcmFkaW9QbGF5aW5nOiB0aGlzLmF1ZGlvLmlzUmFkaW9QbGF5aW5nKCksXG4gICAgICBtdXRlZDogdGhpcy5hdWRpby5pc011dGVkKCksXG4gICAgICBoaWdobGlnaHRlZENvdW50OiB0aGlzLnVpLmdldEhpZ2hsaWdodGVkQ291bnQoKSxcbiAgICAgIHBsYWNlZENvdW50OiB0aGlzLnVpLmdldFBsYWNlZENvdW50KCksXG4gICAgICB2ZXJpZmllZDogdGhpcy51aS5pc1ZlcmlmaWVkKCksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgcm9sZTogJ09wZXJhdGlvbnMgQW5hbHlzdCcsXG4gICAgICAgIGNhc2VzQXBwcm92ZWQ6IHRoaXMudWkuZ2V0U29sdmVkSWRzKCkubGVuZ3RoLFxuICAgICAgICBjbGVhbkFwcHJvdmFsczogdGhpcy51aS5nZXRDbGVhbkFwcHJvdmFscygpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSGFuZGxlU3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHRoaXMuYnVpbGRTbmFwc2hvdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLmJ1aWxkU25hcHNob3QoKSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLmRlc2tDYW52YXMuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5kZXNrQ2FudmFzLnJlbmRlcigpO1xuICAgICAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWU6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICBzZWxlY3RTY2VuYXJpbzogKGluZGV4OiBudW1iZXIpID0+IHRoaXMudWkubG9hZFNjZW5hcmlvKGluZGV4KSxcbiAgICAgIHRvZ2dsZVJhZGlvOiAoKSA9PiB7XG4gICAgICAgIHZvaWQgdGhpcy5oYW5kbGVUb2dnbGVSYWRpbygpO1xuICAgICAgfSxcbiAgICAgIGF1dG9Tb2x2ZUN1cnJlbnRGb3JUZXN0OiAoKSA9PiB0aGlzLnVpLmF1dG9Tb2x2ZUN1cnJlbnRGb3JUZXN0KCksXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgd2luZG93LmNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMucmFmSWQpO1xuICAgIHRoaXMudWkuZGlzcG9zZSgpO1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG5cbmRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCAoKSA9PiB7XG4gIHZvaWQgZG9jdW1lbnQuZm9udHM/LnJlYWR5LmZpbmFsbHkoKCkgPT4ge1xuICAgIG5ldyBMZWRnZXJMb2dpY0FwcCgpO1xuICB9KTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFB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
