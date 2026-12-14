/* Breadboard views. A small drawing kit (Bb) plus one hand-placed layout per project.
   Holes are named like a real board: "c5" is row c, column 5. Rails are "+5" and "-5"
   along the top, "+5b" and "-5b" along the bottom. Rows a to e of a column are joined,
   as are rows f to j; the two halves are separate. */
(function () {
  const P = 20, X0 = 110, COLS = 22, W = 566, H = 388;
  const Y = { "+": 34, "-": 54, a: 92, b: 112, c: 132, d: 152, e: 172, f: 216, g: 236, h: 256, i: 276, j: 296, "+b": 334, "-b": 354 };
  const BAND = ["#1a1a1a", "#7a4a21", "#d7372f", "#f08a1c", "#f6d32d", "#2e9e4f", "#2f6fd0", "#8a4fbf", "#8c8c8c", "#ffffff"];
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const x = (c) => X0 + (c - 1) * P;

  function Bb() { this.wires = []; this.parts = []; this.labels = []; }
  const B = Bb.prototype;
  B.hole = function (h) {
    let m = /^([a-j])(\d+)$/.exec(h);
    if (m) return [x(+m[2]), Y[m[1]]];
    m = /^([+-])(\d+)(b?)$/.exec(h);
    if (m) return [x(+m[2]), Y[m[1] + m[3]]];
    throw new Error("Unknown breadboard hole: " + h);
  };
  B.label = function (px, py, text, anchor) {
    this.labels.push(`<text class="bb-t" x="${px}" y="${py}" text-anchor="${anchor || "middle"}">${esc(text)}</text>`);
    return this;
  };
  // label next to a hole: note("e5", "Vout", dx, dy)
  B.note = function (h, text, dx, dy, anchor) { const p = this.hole(h); return this.label(p[0] + (dx || 0), p[1] + (dy || 0), text, anchor); };
  B.wire = function (h1, h2, color) {
    const a = this.hole(h1), b = this.hole(h2), c = color || "#2e9e4f";
    this.wires.push(`<path class="bb-wire" stroke="${c}" d="M${a} L${b}"/><circle cx="${a[0]}" cy="${a[1]}" r="3.6" fill="${c}"/><circle cx="${b[0]}" cy="${b[1]}" r="3.6" fill="${c}"/>`);
    return this;
  };
  // resistor between two holes, with real colour bands worked out from its value in ohms
  B.res = function (h1, h2, text, ohms, o) {
    o = o || {};
    const a = this.hole(h1), b = this.hole(h2), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    const bl = Math.max(26, Math.min(46, len - 18));
    const exp = Math.floor(Math.log10(ohms)) - 1, d = Math.round(ohms / Math.pow(10, exp));
    const cols = [BAND[Math.floor(d / 10)], BAND[d % 10], BAND[exp]];
    this.parts.push(
      `<path class="bb-lead" d="M${a} L${b}"/><g transform="translate(${mx},${my}) rotate(${ang})">` +
      `<rect x="${-bl / 2}" y="-6" width="${bl}" height="12" rx="5" fill="#dcc38d" stroke="#a48b55"/>` +
      cols.map((c, i) => `<rect x="${-bl / 2 + 5 + i * 5.5}" y="-6" width="3.2" height="12" fill="${c}"/>`).join("") +
      `<rect x="${bl / 2 - 8}" y="-6" width="3.2" height="12" fill="#c9a227"/></g>` +
      `<circle class="bb-pin" cx="${a[0]}" cy="${a[1]}" r="2.6"/><circle class="bb-pin" cx="${b[0]}" cy="${b[1]}" r="2.6"/>`
    );
    if (text) this.label(mx + (o.dx == null ? 14 : o.dx), my + (o.dy == null ? 4 : o.dy), text, o.anchor || "start");
    return this;
  };
  // LED: first hole is the anode (long leg, marked +)
  B.led = function (hA, hK, color, text, o) {
    o = o || {};
    const a = this.hole(hA), k = this.hole(hK), mx = (a[0] + k[0]) / 2, my = (a[1] + k[1]) / 2;
    this.parts.push(
      `<path class="bb-lead" d="M${a} L${k}"/><circle cx="${mx}" cy="${my}" r="9.5" fill="${color}" stroke="rgba(0,0,0,.35)"/>` +
      `<circle cx="${mx - 3}" cy="${my - 3}" r="3" fill="rgba(255,255,255,.55)"/>` +
      `<circle class="bb-pin" cx="${a[0]}" cy="${a[1]}" r="2.6"/><circle class="bb-pin" cx="${k[0]}" cy="${k[1]}" r="2.6"/>`
    );
    this.label(a[0], a[1] - 9, "+");
    if (text) this.label(mx + (o.dx || 0), my + (o.dy == null ? 26 : o.dy), text, o.anchor);
    return this;
  };
  // tactile button across the centre gap, legs in columns col and col + 2
  B.button = function (col, text) {
    const l = x(col), r = x(col + 2);
    this.parts.push(
      [[l, Y.e], [r, Y.e], [l, Y.f], [r, Y.f]].map(([px, py]) => `<circle class="bb-pin" cx="${px}" cy="${py}" r="2.8"/>`).join("") +
      `<rect x="${l - 3}" y="${Y.e + 3}" width="${r - l + 6}" height="${Y.f - Y.e - 6}" rx="4" fill="#33363d" stroke="#16181c"/>` +
      `<circle cx="${(l + r) / 2}" cy="${(Y.e + Y.f) / 2}" r="9" fill="#5d626d" stroke="#16181c"/>`
    );
    if (text) this.label((l + r) / 2, Y.e - 6, text);
    return this;
  };
  const pins = (a, b) => `<circle class="bb-pin" cx="${a[0]}" cy="${a[1]}" r="2.6"/><circle class="bb-pin" cx="${b[0]}" cy="${b[1]}" r="2.6"/>`;
  // a jumper that bends around other parts: pts are extra [x, y] corners between the two holes
  B.route = function (h1, h2, color, pts) {
    const a = this.hole(h1), b = this.hole(h2), c = color || "#e0a800";
    this.wires.push(`<polyline class="bb-wire" stroke="${c}" points="${[a].concat(pts, [b]).map((q) => q.join(",")).join(" ")}"/><circle cx="${a[0]}" cy="${a[1]}" r="3.6" fill="${c}"/><circle cx="${b[0]}" cy="${b[1]}" r="3.6" fill="${c}"/>`);
    return this;
  };
  // resistor standing on end, for two holes right next to each other
  B.resUp = function (h1, h2, text, o) {
    o = o || {};
    const a = this.hole(h1), b = this.hole(h2);
    this.parts.push(`<path class="bb-lead" d="M${a} Q${(a[0] + b[0]) / 2},${a[1] - 16} ${b}"/><circle cx="${a[0]}" cy="${a[1]}" r="6.5" fill="#dcc38d" stroke="#a48b55"/><circle class="bb-pin" cx="${b[0]}" cy="${b[1]}" r="2.6"/>`);
    if (text) this.label(a[0] + (o.dx || 0), a[1] + (o.dy == null ? -14 : o.dy), text, o.anchor || "start");
    return this;
  };
  // capacitor. Electrolytic (polarised) when o.polar is set: the first hole is the + leg
  B.cap = function (h1, h2, text, o) {
    o = o || {};
    const a = this.hole(h1), b = this.hole(h2), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const ux = (b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]), uy = (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]);
    this.parts.push(`<path class="bb-lead" d="M${a} L${b}"/>` + (o.polar
      ? `<circle cx="${mx}" cy="${my}" r="10.5" fill="#2b4a9b" stroke="#16264f"/><path d="M${mx + ux * 6 - uy * 5},${my + uy * 6 + ux * 5} L${mx + ux * 6 + uy * 5},${my + uy * 6 - ux * 5}" stroke="#dfe6f5" stroke-width="2.2" stroke-linecap="round"/>`
      : `<ellipse cx="${mx}" cy="${my}" rx="9" ry="6.5" fill="#d98a2b" stroke="#96590f"/>`) + pins(a, b));
    if (o.polar) this.label(a[0], a[1] - 9, "+");
    if (text) this.label(mx + (o.dx || 0), my + (o.dy == null ? 24 : o.dy), text, o.anchor);
    return this;
  };
  B.ind = function (h1, h2, text, o) {
    o = o || {};
    const a = this.hole(h1), b = this.hole(h2), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    this.parts.push(`<path class="bb-lead" d="M${a} L${b}"/><g transform="translate(${mx},${my}) rotate(${ang})"><rect x="-19" y="-8" width="38" height="16" rx="6" fill="#3d424b" stroke="#1b1e24"/>` +
      [-12, -6, 0, 6, 12].map((dx) => `<path d="M${dx},-8 V8" stroke="#c8792f" stroke-width="2.6"/>`).join("") + `</g>` + pins(a, b));
    if (text) this.label(mx + (o.dx || 0), my + (o.dy == null ? -13 : o.dy), text, o.anchor);
    return this;
  };
  // 8-pin chip across the centre gap, notch on the left. Pin 1 is bottom-left; numbers run
  // along the bottom and back along the top, so pin 8 sits above pin 1.
  B.pin = function (col, n) { return n <= 4 ? "f" + (col + n - 1) : "e" + (col + 8 - n); };
  B.chip = function (col, name) {
    const l = x(col) - 9, r = x(col + 3) + 9, t = Y.e + 4, bt = Y.f - 4;
    let o = "";
    for (let n = 1; n <= 8; n++) {
      const h = this.hole(this.pin(col, n));
      o += `<circle class="bb-pin" cx="${h[0]}" cy="${h[1]}" r="2.8"/><text class="bb-num" x="${h[0]}" y="${n <= 4 ? bt - 4 : t + 10}" text-anchor="middle">${n}</text>`;
    }
    this.parts.push(`<rect x="${l}" y="${t}" width="${r - l}" height="${bt - t}" rx="3" fill="#23252b" stroke="#0e0f12"/><path d="M${l},${(t + bt) / 2 - 5} a5,5 0 0 1 0,10" fill="#4a4e58"/>` + o);
    if (name) this.label(r + 8, (t + bt) / 2 + 4, name, "start");
    return this;
  };
  // signal generator in place of the battery: output lead to a hole, ground lead to the − rail
  B.gen = function (hSig, text) {
    const p = this.hole(hSig), n = this.hole("-1");
    this.wires.push(
      `<polyline class="bb-wire" stroke="#d7372f" points="56,170 56,${p[1]} ${p[0]},${p[1]}"/><circle cx="${p[0]}" cy="${p[1]}" r="3.6" fill="#d7372f"/>` +
      `<polyline class="bb-wire" stroke="#1d1f24" points="30,170 30,${n[1]} ${n[0]},${n[1]}"/><circle cx="${n[0]}" cy="${n[1]}" r="3.6" fill="#1d1f24"/>`
    );
    this.parts.push(
      `<rect x="10" y="170" width="66" height="84" rx="6" fill="#1f3f5c" stroke="#0f2233"/>` +
      `<path d="M22,214 q7,-22 14,0 t14,0 t14,0" fill="none" stroke="#f2b632" stroke-width="2.2" stroke-linecap="round"/>` +
      `<text class="bb-bat w s" x="43" y="190" text-anchor="middle">gnd&#160;&#160;out</text><text class="bb-bat w s" x="43" y="242" text-anchor="middle">${esc(text || "generator")}</text>`
    );
    return this;
  };
  B.battery = function () {
    const p = this.hole("+1"), n = this.hole("-1");
    this.wires.push(
      `<polyline class="bb-wire" stroke="#d7372f" points="30,160 30,${p[1]} ${p[0]},${p[1]}"/><circle cx="${p[0]}" cy="${p[1]}" r="3.6" fill="#d7372f"/>` +
      `<polyline class="bb-wire" stroke="#1d1f24" points="56,160 56,${n[1]} ${n[0]},${n[1]}"/><circle cx="${n[0]}" cy="${n[1]}" r="3.6" fill="#1d1f24"/>`
    );
    this.parts.push(
      `<rect x="14" y="160" width="58" height="92" rx="6" fill="#2a2e38" stroke="#12141a"/><rect x="14" y="160" width="58" height="22" rx="6" fill="#c9a227"/>` +
      `<text class="bb-bat" x="43" y="176" text-anchor="middle">+&#160;&#160;&#160;&#160;−</text><text class="bb-bat w" x="43" y="222" text-anchor="middle">9 V</text>`
    );
    return this;
  };
  B.svg = function (title) {
    const cols = Array.from({ length: COLS }, (_, i) => i + 1);
    const holes = (row) => cols.map((c) => `<circle cx="${x(c)}" cy="${Y[row]}" r="2.3"/>`).join("");
    const rail = (yy, cls) => `<path class="bb-rail ${cls}" d="M${x(1) - 8},${yy} H${x(COLS) + 8}"/>`;
    return `<svg class="bbv" viewBox="0 0 ${W} ${H}" role="img" aria-label="Breadboard layout for ${esc(title)}" style="max-width:${Math.round(W * 1.25)}px">` +
      `<rect class="bb-body" x="88" y="10" width="${W - 98}" height="${H - 20}" rx="10"/>` +
      `<rect class="bb-gap" x="88" y="${Y.e + 16}" width="${W - 98}" height="${Y.f - Y.e - 32}"/>` +
      rail(Y["+"] - 10, "plus") + rail(Y["-"] + 10, "minus") + rail(Y["+b"] - 10, "plus") + rail(Y["-b"] + 10, "minus") +
      `<g class="bb-holes">${Object.keys(Y).map(holes).join("")}</g>` +
      [1, 5, 10, 15, 20].map((c) => `<text class="bb-idx" x="${x(c)}" y="${Y.a - 11}" text-anchor="middle">${c}</text>`).join("") +
      "abcdefghij".split("").map((r) => `<text class="bb-idx" x="${x(1) - 13}" y="${Y[r] + 3.5}" text-anchor="middle">${r}</text>`).join("") +
      `<text class="bb-idx sign" x="${x(COLS) + 16}" y="${Y["+"] + 4}" text-anchor="middle">+</text><text class="bb-idx sign" x="${x(COLS) + 16}" y="${Y["-"] + 4}" text-anchor="middle">−</text>` +
      this.wires.join("") + this.parts.join("") + this.labels.join("") + `</svg>`;
  };
  window.Bb = Bb;

  const RED = "#e5484d", GREEN = "#3fb96b", RW = "#d7372f", BK = "#1d1f24";

  window.BOARDS = {
    "led-resistor": (b) => {
      b.battery();
      b.res("+5", "c5", "R1 470 Ω", 470);
      b.led("d5", "d7", RED, "LED");
      b.wire("a7", "-7", BK);
    },
    "series-parallel": (b) => {
      b.battery();
      b.note("a3", "Series", 30, 132);
      b.res("+3", "c3", "470 Ω", 470);
      b.led("d3", "d5", RED, "LED 1", { dy: -16, dx: 8, anchor: "start" });
      b.led("e5", "e7", RED, "LED 2");
      b.wire("a7", "-7", BK);
      b.note("a14", "Parallel", 30, 132);
      b.res("+12", "c12", "470 Ω", 470);
      b.led("d12", "d14", GREEN, "");
      b.wire("a14", "-14", BK);
      b.res("+17", "c17", "470 Ω", 470);
      b.led("d17", "d19", GREEN, "");
      b.wire("a19", "-19", BK);
    },
    "push-button": (b) => {
      b.battery();
      b.wire("+4", "a4", RW);
      b.button(4, "S1");
      b.res("h6", "h11", "R1 470 Ω", 470, { dx: 0, dy: -12, anchor: "middle" });
      b.led("i11", "i13", GREEN, "LED");
      b.wire("j13", "-13b", BK);
      b.wire("-21", "-21b", BK);
      b.note("-21", "joins the two − rails", -16, 170, "end");
    },
    "voltage-divider": (b) => {
      b.battery();
      b.res("+5", "c5", "R1 10 kΩ", 10000);
      b.res("d5", "-10", "R2 10 kΩ", 10000, { dx: 16, dy: 10 });
      b.note("e5", "Vout: measure this row", 12, 4, "start");
    },
    "kvl-kcl": (b) => {
      b.battery();
      b.res("+4", "c4", "R1 1 kΩ", 1000, { dx: -14, anchor: "end" });
      b.res("d4", "-9", "R2 2.2 kΩ", 2200, { dx: 14, dy: -6 });
      b.res("e4", "e11", "R3 1 kΩ", 1000, { dx: 0, dy: 20, anchor: "middle" });
      b.res("d11", "-16", "R4 3.3 kΩ", 3300, { dx: 14, dy: -6 });
      b.note("e4", "node A", 0, 22).note("e11", "node B", 0, 22);
    },
    "rc-timing": (b) => {
      b.battery();
      b.wire("-2", "-2b", BK);
      b.wire("+4", "a4", RW);
      b.button(4, "S1 charge");
      b.res("h6", "h11", "R1 1 kΩ", 1000, { dx: 0, dy: -12, anchor: "middle" });
      b.cap("i11", "i13", "C1 1000 µF", { polar: true, dx: -34, dy: 4, anchor: "end" });
      b.wire("j13", "-13b", BK);
      b.wire("g11", "g15", "#e0a800");
      b.button(15, "S2 discharge");
      b.res("c17", "c20", "R2 1 kΩ", 1000, { dx: 0, dy: -12, anchor: "middle" });
      b.led("d20", "d22", "#f2c230", "LED");
      b.wire("a22", "-22", BK);
      b.note("j11", "capacitor row: scope here", -12, 5, "end");
    },
    "timer-555": (b) => {
      b.battery();
      b.wire("+22", "+22b", RW).wire("-21", "-21b", BK);
      b.chip(9, "555");
      b.wire("a9", "+9", RW);                       // pin 8 to +
      b.wire("j12", "+12b", RW);                    // pin 4 to +
      b.wire("j9", "-9b", BK);                      // pin 1 to −
      b.res("+10", "c10", "R1 10 kΩ", 10000, { dx: -58, dy: 22, anchor: "end" });
      b.resUp("d10", "d11", "R2 47 kΩ", { dx: 34, dy: 4 });
      b.route("a11", "j10", "#e0a800", [[x(11), 74], [x(7) + 10, 74], [x(7) + 10, 286], [x(10), 286]]);   // pin 6 to pin 2
      b.cap("h10", "h9", "C1 10 µF", { polar: true, dx: -20, dy: 4, anchor: "end" });
      b.res("g11", "g16", "R3 470 Ω", 470, { dx: 10, dy: -12, anchor: "middle" });
      b.led("i16", "i18", RED, "LED");
      b.wire("j18", "-18b", BK);
    },
    "rc-lowpass": (b) => {
      b.gen("a1", "sine 1 V");
      b.res("c1", "c6", "R 1.6 kΩ", 1600, { dx: 0, dy: -12, anchor: "middle" });
      b.cap("d6", "d8", "C 0.1 µF");
      b.wire("a8", "-8", BK);
      b.note("e1", "CH1", 0, 22).note("e6", "CH2: Vout", 0, 22);
    },
    "rlc-damping": (b) => {
      b.gen("a1", "square");
      b.res("c1", "c6", "R 220 Ω", 220, { dx: 0, dy: -12, anchor: "middle" });
      b.ind("d6", "d11", "L 100 mH");
      b.cap("c11", "c13", "C 0.1 µF", { dy: -12 });
      b.wire("a13", "-13", BK);
      b.note("e11", "scope: Vout", 0, 22);
    },
    "rlc-resonance": (b) => {
      b.gen("a1", "sine 1 V");
      b.ind("c1", "c6", "L 100 mH");
      b.cap("d6", "d8", "C 0.01 µF");
      b.res("c8", "c13", "R 1 kΩ", 1000, { dx: 0, dy: -12, anchor: "middle" });
      b.wire("a13", "-13", BK);
      b.note("e1", "CH1", 0, 22).note("e8", "CH2: across R", 0, 22);
    },
    "thevenin": (b) => {
      b.battery();
      b.res("+4", "c4", "R1 1 kΩ", 1000, { dx: -14, anchor: "end" });
      b.res("d4", "-9", "R2 2.2 kΩ", 2200, { dx: 14, dy: -6 });
      b.res("e4", "e11", "R3 470 Ω", 470, { dx: 0, dy: 20, anchor: "middle" });
      b.res("c11", "-16", "Load RL", 1200, { dx: 14, dy: -6 });
      b.note("e11", "terminal a", 0, 22);
    },
  };
})();
