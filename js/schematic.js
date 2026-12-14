/* Tiny schematic drawing kit: builds an SVG string from parts placed on a grid. */
(function () {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

  // Two-terminal symbols, drawn along the x axis and centred on 0,0.
  // a / b = where the left and right leads meet the symbol; off = label distance.
  const SYM = {
    res: { a: -20, b: 20, off: 20,
      d: '<path class="s" d="M-20,0 l3.3,-7 6.7,14 6.7,-14 6.7,14 6.7,-14 6.7,14 3.3,-7"/>' },
    led: { a: -10, b: 8, off: 34,
      d: '<polygon class="s led" points="-10,-10 -10,10 8,0"/><path class="s" d="M8,-10 V10"/>' +
         '<path class="s thin" d="M0,-14 l7,-8 m-5,0 h5 v5 M9,-12 l7,-8 m-5,0 h5 v5"/>' },
    bat: { a: -4, b: 4, off: 24,
      d: '<path class="s" d="M-4,-14 V14"/><path class="s thick" d="M4,-7 V7"/>' },
    cap: { a: -4, b: 4, off: 22,
      d: '<path class="s" d="M-4,-12 V12 M4,-12 V12"/>' },
    sw: { a: -14, b: 14, off: 24,
      d: '<circle class="s hole" cx="-14" cy="0" r="3"/><circle class="s hole" cx="14" cy="0" r="3"/>' +
         '<path class="s" d="M-11,-2 L12,-13"/>' },
    ind: { a: -20, b: 20, off: 20,
      d: '<path class="s" d="M-20,0 a5,5 0 0 1 10,0 a5,5 0 0 1 10,0 a5,5 0 0 1 10,0 a5,5 0 0 1 10,0"/>' },
    diode: { a: -10, b: 8, off: 24,
      d: '<polygon class="s solid" points="-10,-10 -10,10 8,0"/><path class="s" d="M8,-10 V10"/>' },
    zener: { a: -10, b: 8, off: 24,
      d: '<polygon class="s solid" points="-10,-10 -10,10 8,0"/><path class="s" d="M4,-13 L8,-10 V10 L12,13"/>' },
    src: { a: -15, b: 15, off: 30,
      d: '<circle class="s chip" cx="0" cy="0" r="15"/><path class="s thin2" d="M-8,0 q4,-9 8,0 t8,0"/>' },
    pot: { a: -20, b: 20, off: 20,
      d: '<path class="s" d="M-20,0 l3.3,-7 6.7,14 6.7,-14 6.7,14 6.7,-14 6.7,14 3.3,-7"/>' },
    btn: { a: -14, b: 14, off: 30,
      d: '<circle class="s hole" cx="-14" cy="0" r="3"/><circle class="s hole" cx="14" cy="0" r="3"/>' +
         '<path class="s" d="M-14,-9 H14 M0,-9 V-18 M-6,-18 H6"/>' },
  };

  function Sch(w, h, title) {
    this.w = w; this.h = h; this.title = title || "Circuit schematic"; this.o = []; this.f = []; this.k = []; this.modes = []; this.cm = null;
  }
  const P = Sch.prototype;

  P.add = function (s) { this.o.push(s); return this; };

  P.wire = function (...pts) {
    return this.add(`<polyline class="w" points="${pts.map((p) => p.join(",")).join(" ")}"/>`);
  };

  P.dot = function (...pts) {
    pts.forEach(([x, y]) => this.add(`<circle class="dot" cx="${x}" cy="${y}" r="3.4"/>`));
    return this;
  };

  P.text = function (x, y, t, anchor, cls) {
    const lines = String(t).split("\n");
    const body = lines.map((l, i) => `<tspan x="${x}" dy="${i ? 14 : 0}">${esc(l)}</tspan>`).join("");
    return this.add(`<text x="${x}" y="${y}" text-anchor="${anchor || "middle"}" class="t ${cls || ""}">${body}</text>`);
  };

  /* part(type, x1,y1, x2,y2, label, {side, color})
     For bat and led, (x1,y1) is the + / anode end. side: 1 = above/right, -1 = below/left. */
  P.part = function (type, x1, y1, x2, y2, label, opt) {
    opt = opt || {};
    const s = SYM[type];
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const L = Math.hypot(x2 - x1, y2 - y1);
    const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    const style = opt.color ? ` style="--led:${opt.color}"` : "";
    this.add(
      `<g transform="translate(${mx},${my}) rotate(${ang})"${style}>` +
      `<path class="w" d="M${-L / 2},0 H${s.a} M${s.b},0 H${L / 2}"/>${s.d}</g>`
    );
    this.k.push({ x: mx, y: my, ang, a: s.a - 2, b: s.b + 2, h: 17 });
    if (type === "bat") {
      const ux = (x1 - x2) / L, uy = (y1 - y2) / L;
      this.text(mx + ux * 16 + (uy ? -14 : 0), my + uy * 16 + (ux ? -12 : 4), "+", "middle", "plus");
    }
    if (label) {
      const side = opt.side || 1;
      const horiz = Math.abs(y2 - y1) < Math.abs(x2 - x1);
      const n = String(label).split("\n").length;
      if (horiz) {
        const y = side > 0 ? my - s.off + 6 - (n - 1) * 14 : my + s.off + 6;
        this.text(mx, y, label, "middle");
      } else {
        this.text(mx + side * s.off, my + 4 - (n - 1) * 7, label, side > 0 ? "start" : "end");
      }
    }
    return this;
  };

  // NPN transistor centred at x,y. Returns terminal points.
  P.npn = function (x, y, label) {
    this.add(
      `<g transform="translate(${x},${y})">` +
      '<circle class="s" cx="0" cy="0" r="19"/>' +
      '<path class="w" d="M-30,0 H-8 M10,-30 V-16 M10,30 V16"/>' +
      '<path class="s thick" d="M-8,-11 V11"/>' +
      '<path class="s" d="M-8,-5 L10,-16 M-8,5 L10,16"/>' +
      '<polygon class="s solid" points="10,16 2,15.5 6,9"/></g>'
    );
    this.k.push({ x, y, ang: 0, a: -20, b: 20, h: 20 });
    if (label) this.text(x + 26, y + 4, label, "start");
    return { B: [x - 30, y], C: [x + 10, y - 30], E: [x + 10, y + 30] };
  };

  /* ic(x, y, w, name, leftPins, rightPins, {pitch, sub})
     Pin entries look like "OUT|3" (label|pin number). Returns { NAME: [x,y] }. */
  P.ic = function (x, y, w, name, left, right, opt) {
    opt = opt || {};
    const pitch = opt.pitch || 24;
    const rows = Math.max(left.length, right.length, 1);
    const h = pitch * (rows - 1) + 40;
    const pins = {};
    this.add(`<rect class="s chip" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`);
    const put = (list, isLeft) => list.forEach((p, i) => {
      if (!p) return;
      const [lab, num] = p.split("|");
      const py = y + 20 + i * pitch;
      const x0 = isLeft ? x - 14 : x + w + 14;
      this.add(`<path class="w" d="M${x0},${py} H${isLeft ? x : x + w}"/>`);
      this.text(isLeft ? x + 6 : x + w - 6, py + 4, lab, isLeft ? "start" : "end", "pin");
      if (num) this.text(isLeft ? x - 5 : x + w + 5, py - 4, num, isLeft ? "end" : "start", "num");
      pins[lab] = [x0, py];
    });
    put(left, true); put(right, false);
    this.text(x + w / 2, y - 8, name, "middle", "chipname");
    if (opt.sub) this.text(x + w / 2, y + h + 16, opt.sub, "middle", "note");
    return pins;
  };

  // Logic gate: type = and | nand | or | not. Returns { a, b, out }.
  P.gate = function (type, x, y, label) {
    let body;
    if (type === "xor") body = `<path class="s chip" d="M0,-16 q20,0 34,16 q-14,16 -34,16 q8,-16 0,-32 z"/><path class="s" d="M-6,-16 q8,16 0,32"/>`;
    else if (type === "or") body = `<path class="s chip" d="M0,-16 q20,0 34,16 q-14,16 -34,16 q8,-16 0,-32 z"/>`;
    else if (type === "not") body = `<path class="s chip" d="M0,-14 L28,0 L0,14 z"/>`;
    else body = `<path class="s chip" d="M0,-16 h16 a16,16 0 0 1 0,32 h-16 z"/>`;
    const bubble = type === "nand" || type === "not";
    const tip = type === "or" || type === "xor" ? 34 : type === "not" ? 28 : 32;
    const ins = type === "not"
      ? '<path class="w" d="M-14,0 H0"/>'
      : `<path class="w" d="M-14,-8 H${type === "or" ? 3 : type === "xor" ? -3 : 0} M-14,8 H${type === "or" ? 3 : type === "xor" ? -3 : 0}"/>`;
    this.add(
      `<g transform="translate(${x},${y})">${ins}${body}` +
      (bubble ? `<circle class="s hole" cx="${tip + 4}" cy="0" r="4"/>` : "") +
      `<path class="w" d="M${tip + (bubble ? 8 : 0)},0 H54"/></g>`
    );
    if (label) this.text(x + 16, y + 34, label, "middle", "note");
    return type === "not"
      ? { a: [x - 14, y], out: [x + 54, y] }
      : { a: [x - 14, y - 8], b: [x - 14, y + 8], out: [x + 54, y] };
  };

  // MOSFET centred at x,y. type = "n" | "p" (p has a gate bubble and its source on top).
  P.mos = function (type, x, y, label) {
    const p = type === "p";
    this.add(
      `<g transform="translate(${x},${y})">` +
      `<path class="w" d="M-30,0 H${p ? -20 : -12} M10,-30 V-9 H-6 M10,30 V9 H-6"/>` +
      (p ? '<circle class="s hole" cx="-16" cy="0" r="4"/>' : "") +
      '<path class="s" d="M-12,-11 V11"/><path class="s thick" d="M-6,-14 V14"/></g>'
    );
    this.k.push({ x, y, ang: 0, a: -14, b: 14, h: 12 });
    if (label) this.text(x + 20, y + 4, label, "start");
    const top = [x + 10, y - 30], bot = [x + 10, y + 30];
    return p ? { G: [x - 30, y], S: top, D: bot } : { G: [x - 30, y], D: top, S: bot };
  };

  // Op-amp with its left edge at x, centred on y. plusTop puts the + input on top.
  P.opamp = function (x, y, label, plusTop) {
    this.add(
      `<g transform="translate(${x},${y})">` +
      '<path class="w" d="M-14,-14 H0 M-14,14 H0 M56,0 H70"/>' +
      '<path class="s chip" d="M0,-30 L56,0 L0,30 z"/></g>'
    );
    this.text(x + 9, y - 10, plusTop ? "+" : "−", "middle", "pin");
    this.text(x + 9, y + 18, plusTop ? "−" : "+", "middle", "pin");
    if (label) this.text(x + 24, y + 44, label, "middle", "note");
    const a = [x - 14, y - 14], b = [x - 14, y + 14];
    return plusTop ? { non: a, inv: b, out: [x + 70, y] } : { inv: a, non: b, out: [x + 70, y] };
  };

  // Wiper arrow for a pot drawn with part("pot", ...). Returns the wiper point.
  P.wiper = function (x, y, dx, dy) {
    const tx = x + dx * 9, ty = y + dy * 9, wx = x + dx * 30, wy = y + dy * 30;
    const px = -dy * 4, py = dx * 4;
    this.add(`<path class="w" d="M${wx},${wy} L${tx},${ty}"/>` +
      `<polygon class="s solid" points="${tx},${ty} ${tx + dx * 8 + px},${ty + dy * 8 + py} ${tx + dx * 8 - px},${ty + dy * 8 - py}"/>`);
    return [wx, wy];
  };

  P.gnd = function (x, y) {
    return this.add(`<path class="w" d="M${x},${y} v10 m-11,0 h22 m-18,5 h14 m-10,5 h6"/>`);
  };

  P.vcc = function (x, y, label) {
    this.add(`<path class="w" d="M${x},${y} v-10 m-9,0 h18"/>`);
    return this.text(x, y - 16, label || "+5 V", "middle", "rail");
  };

  // Open terminal with a label (for measurement points).
  P.term = function (x, y, label, anchor) {
    this.add(`<circle class="s hole" cx="${x}" cy="${y}" r="4"/>`);
    const dx = anchor === "end" ? -10 : 10;
    return this.text(x + dx, y + 4, label, anchor || "start", "rail");
  };

  /* flow(mA, ...pts): current along a branch, in the direction of conventional current (+ to −).
     Shown as moving dots; speed is proportional to mA within one schematic. */
  P.flow = function (mA, ...pts) { this.f.push({ mA, pts, m: this.cm }); return this; };

  // Circuits that behave differently at different moments (charging / discharging)
  // group their flows: s.mode("Charging").flow(...).amp(...).mode("Discharging")...
  P.mode = function (name) { this.modes.push(name); this.cm = this.modes.length - 1; return this; };

  // Current label, only visible while the flow is shown.
  P.amp = function (x, y, t, anchor) {
    this.text(x, y, t, anchor || "middle", "amp");
    if (this.cm != null) this.o[this.o.length - 1] = this.o[this.o.length - 1].replace("<text ", `<text data-m="${this.cm}" `);
    return this;
  };

  let uid = 0;
  P.svg = function () {
    const max = Math.max(0, ...this.f.map((f) => f.mA));
    const GAP = 20;   // distance between charges, in drawing units
    const id = "sch-m" + (++uid);
    const pts = (f) => f.pts.map((p) => p.join(",")).join(" ");
    // Charges are hidden while they pass through a component body, so symbols stay readable.
    const holes = this.k.map((k) =>
      `<rect x="${k.a}" y="${-k.h}" width="${k.b - k.a}" height="${k.h * 2}" transform="translate(${k.x},${k.y}) rotate(${k.ang})" fill="#000"/>`).join("");
    const flows = this.f.map((f) => {
      const speed = Math.max(5, (60 * f.mA) / max);   // drawing units per second
      const m = f.m == null ? "" : ` data-m="${f.m}"`;
      return `<polyline class="flow-glow"${m} points="${pts(f)}"/>` +
        `<polyline class="flow"${m} points="${pts(f)}" style="animation-duration:${(GAP / speed).toFixed(2)}s"/>`;
    }).join("");
    const layer = !flows ? "" :
      `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${this.w}" height="${this.h}">` +
      `<rect width="${this.w}" height="${this.h}" fill="#fff"/>${holes}</mask></defs>` +
      `<g aria-hidden="true" mask="url(#${id})">${flows}</g>`;
    // flows sit under the symbols and labels; labels carry a paper-coloured halo
    return `<svg class="sch" viewBox="0 0 ${this.w} ${this.h}" role="img" aria-label="${esc(this.title)}" ` +
      `data-modes="${esc(this.modes.join("|"))}" style="max-width:${Math.round(this.w * 1.25)}px">${layer}${this.o.join("")}</svg>`;
  };

  // Small stand-alone symbol for use in headings: Sch.icon("res")
  const ICON = {
    src: '<circle cx="0" cy="0" r="13"/><path d="M-26,0 H-13 M13,0 H26 M-7,0 q3.5,-8 7,0 t7,0"/>',
    res: '<path d="M-26,0 H-20 l3.3,-7 6.7,14 6.7,-14 6.7,14 6.7,-14 6.7,14 3.3,-7 H26"/>',
    cap: '<path d="M-26,0 H-4 M4,0 H26 M-4,-12 V12 M4,-12 V12"/>',
    opamp: '<path d="M-12,-14 V14 L14,0 Z M-26,-7 H-12 M-26,7 H-12 M14,0 H26"/>',
    diode: '<path d="M-26,0 H-9 M9,0 H26 M9,-10 V10"/><path class="fill" d="M-9,-10 V10 L9,0 Z"/>',
    npn: '<circle cx="0" cy="0" r="14"/><path d="M-26,0 H-6 M-6,-8 V8 M-6,-4 L7,-10 V-18 M-6,4 L7,10 V18"/>',
    and: '<path d="M-10,-12 H0 A12,12 0 0 1 0,12 H-10 Z M-26,-6 H-10 M-26,6 H-10 M12,0 H26"/>',
    chip: '<rect x="-12" y="-13" width="24" height="26"/><path d="M-26,-7 H-12 M-26,0 H-12 M-26,7 H-12 M12,-7 H26 M12,0 H26 M12,7 H26"/>',
  };
  Sch.icon = (type, label) => !ICON[type] ? "" :
    `<svg class="sym" viewBox="-28 -20 56 40" role="img" aria-label="${esc(label || type)} symbol">${ICON[type]}</svg>`;

  window.Sch = Sch;
})();
