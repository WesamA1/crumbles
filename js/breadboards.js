/* Breadboard views. A small drawing kit (Bb) plus one hand-placed layout per project.
   Holes are named like a real board: "c5" is row c, column 5. Rails are "+5" and "-5"
   along the top, "+5b" and "-5b" along the bottom. Rows a to e of a column are joined,
   as are rows f to j; the two halves are separate. */
(function () {
  const P = 20, X0 = 110, H = 388;
  const Y = { "+": 34, "-": 54, a: 92, b: 112, c: 132, d: 152, e: 172, f: 216, g: 236, h: 256, i: 276, j: 296, "+b": 334, "-b": 354 };
  const BAND = ["#1a1a1a", "#7a4a21", "#d7372f", "#f08a1c", "#f6d32d", "#2e9e4f", "#2f6fd0", "#8a4fbf", "#8c8c8c", "#ffffff"];
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const x = (c) => X0 + (c - 1) * P;

  function Bb() { this.wires = []; this.parts = []; this.labels = []; this.cols = 22; this.side = 0; this.net = []; }
  const B = Bb.prototype;
  B.hole = function (h) {
    let m = /^([a-j])(\d+)$/.exec(h);
    if (m) return [x(+m[2]), Y[m[1]]];
    m = /^([+-])(\d+)(b?)$/.exec(h);
    if (m) return [x(+m[2]), Y[m[1] + m[3]]];
    throw new Error("Unknown breadboard hole: " + h);
  };
  // board width in columns, for circuits that need more than the usual 22
  B.size = function (cols) { this.cols = cols; return this; };
  // every part notes which holes its legs use, so the wiring can be checked against the schematic
  B.rec = function (kind, name, legs) { this.net.push({ kind, name: name || "", legs }); };
  B.label = function (px, py, text, anchor) {
    this.labels.push(`<text class="bb-t" x="${px}" y="${py}" text-anchor="${anchor || "middle"}">${esc(text)}</text>`);
    return this;
  };
  // label next to a hole: note("e5", "Vout", dx, dy)
  B.note = function (h, text, dx, dy, anchor) { const p = this.hole(h); return this.label(p[0] + (dx || 0), p[1] + (dy || 0), text, anchor); };
  B.wire = function (h1, h2, color) {
    this.rec("wire", "", { a: h1, b: h2 });
    const a = this.hole(h1), b = this.hole(h2), c = color || "#2e9e4f";
    this.wires.push(`<path class="bb-wire" stroke="${c}" d="M${a} L${b}"/><circle cx="${a[0]}" cy="${a[1]}" r="3.6" fill="${c}"/><circle cx="${b[0]}" cy="${b[1]}" r="3.6" fill="${c}"/>`);
    return this;
  };
  // resistor between two holes, with real colour bands worked out from its value in ohms
  B.res = function (h1, h2, text, ohms, o) {
    this.rec("res", text || String(ohms), { a: h1, b: h2 });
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
    this.rec("led", text, { A: hA, K: hK });
    o = o || {};
    const a = this.hole(hA), k = this.hole(hK), mx = (a[0] + k[0]) / 2, my = (a[1] + k[1]) / 2;
    this.parts.push(
      `<path class="bb-lead" d="M${a} L${k}"/><circle cx="${mx}" cy="${my}" r="9.5" fill="${color}" stroke="rgba(0,0,0,.35)"/>` +
      `<circle cx="${mx - 3}" cy="${my - 3}" r="3" fill="rgba(255,255,255,.55)"/>` +
      `<circle class="bb-pin" cx="${a[0]}" cy="${a[1]}" r="2.6"/><circle class="bb-pin" cx="${k[0]}" cy="${k[1]}" r="2.6"/>`
    );
    this.label(a[0] + (o.px || 0), a[1] + (o.py == null ? -9 : o.py), "+");
    if (text) this.label(mx + (o.dx || 0), my + (o.dy == null ? 26 : o.dy), text, o.anchor);
    return this;
  };
  // tactile button across the centre gap, legs in columns col and col + 2
  B.button = function (col, text) {
    this.rec("button", text, { tl: "e" + col, tr: "e" + (col + 2), bl: "f" + col, br: "f" + (col + 2) });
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
    this.rec("wire", "", { a: h1, b: h2 });
    const a = this.hole(h1), b = this.hole(h2), c = color || "#e0a800";
    this.wires.push(`<polyline class="bb-wire" stroke="${c}" points="${[a].concat(pts, [b]).map((q) => q.join(",")).join(" ")}"/><circle cx="${a[0]}" cy="${a[1]}" r="3.6" fill="${c}"/><circle cx="${b[0]}" cy="${b[1]}" r="3.6" fill="${c}"/>`);
    return this;
  };
  // resistor standing on end, for two holes right next to each other
  B.resUp = function (h1, h2, text, o) {
    this.rec("res", text, { a: h1, b: h2 });
    o = o || {};
    const a = this.hole(h1), b = this.hole(h2);
    this.parts.push(`<path class="bb-lead" d="M${a} Q${(a[0] + b[0]) / 2},${a[1] - 16} ${b}"/><circle cx="${a[0]}" cy="${a[1]}" r="6.5" fill="#dcc38d" stroke="#a48b55"/><circle class="bb-pin" cx="${b[0]}" cy="${b[1]}" r="2.6"/>`);
    if (text) this.label(a[0] + (o.dx || 0), a[1] + (o.dy == null ? -14 : o.dy), text, o.anchor || "start");
    return this;
  };
  // capacitor. Electrolytic (polarised) when o.polar is set: the first hole is the + leg
  B.cap = function (h1, h2, text, o) {
    this.rec("cap", text, { p: h1, n: h2 });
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
    this.rec("ind", text, { a: h1, b: h2 });
    o = o || {};
    const a = this.hole(h1), b = this.hole(h2), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    this.parts.push(`<path class="bb-lead" d="M${a} L${b}"/><g transform="translate(${mx},${my}) rotate(${ang})"><rect x="-19" y="-8" width="38" height="16" rx="6" fill="#3d424b" stroke="#1b1e24"/>` +
      [-12, -6, 0, 6, 12].map((dx) => `<path d="M${dx},-8 V8" stroke="#c8792f" stroke-width="2.6"/>`).join("") + `</g>` + pins(a, b));
    if (text) this.label(mx + (o.dx || 0), my + (o.dy == null ? -13 : o.dy), text, o.anchor);
    return this;
  };
  // chip across the centre gap, notch on the left. Pin 1 is bottom-left; numbers run along the
  // bottom and back along the top, so the last pin sits above pin 1.
  B.pin = function (col, n, total) { total = total || 8; return n <= total / 2 ? "f" + (col + n - 1) : "e" + (col + total - n); };
  B.chip = function (col, name, total) {
    total = total || 8;
    const half = total / 2, l = x(col) - 9, r = x(col + half - 1) + 9, t = Y.e + 4, bt = Y.f - 4, legs = {};
    let o = "";
    for (let n = 1; n <= total; n++) {
      const hn = this.pin(col, n, total), h = this.hole(hn);
      legs[n] = hn;
      o += `<circle class="bb-pin" cx="${h[0]}" cy="${h[1]}" r="2.8"/><text class="bb-num" x="${h[0]}" y="${n <= half ? bt - 4 : t + 10}" text-anchor="middle">${n}</text>`;
    }
    this.rec("chip", name, legs);
    // wide chips carry their name on the body, like the real ones
    if (total > 8) o += `<text class="bb-num name" x="${(l + r) / 2}" y="${(t + bt) / 2 + 3.5}" text-anchor="middle">${esc(name)}</text>`;
    this.parts.push(`<rect x="${l}" y="${t}" width="${r - l}" height="${bt - t}" rx="3" fill="#23252b" stroke="#0e0f12"/><path d="M${l},${(t + bt) / 2 - 5} a5,5 0 0 1 0,10" fill="#4a4e58"/>` + o);
    if (name && total === 8) this.label(r + 8, (t + bt) / 2 + 4, name, "start");
    return this;
  };
  // jumper that runs along the free strip between two rows (lane = its y)
  B.jump = function (h1, h2, color, lane) { return this.route(h1, h2, color, [[this.hole(h1)[0], lane], [this.hole(h2)[0], lane]]); };
  // slide switch: three legs in row f, the middle one is the output
  B.slide = function (col, name) {
    const l = x(col), r = x(col + 2), cy = Y.f;
    this.rec("slide", name, { l: "f" + col, c: "f" + (col + 1), r: "f" + (col + 2) });
    this.parts.push(`<rect x="${l - 8}" y="${cy - 14}" width="${r - l + 16}" height="22" rx="3" fill="#9aa0ab" stroke="#4a4e58"/><rect x="${l - 1}" y="${cy - 10}" width="24" height="9" rx="2" fill="#23252b"/>` +
      [0, 1, 2].map((k) => `<circle class="bb-pin" cx="${x(col + k)}" cy="${cy + 4}" r="2"/>`).join(""));
    return this.label(x(col + 1), cy - 22, name);
  };
  // 8-way DIP switch across the gap: switch k joins the two holes of its own column
  B.dip = function (col) {
    const l = x(col) - 9, r = x(col + 7) + 9, t = Y.e + 4, bt = Y.f - 4;
    let o = "";
    for (let k = 0; k < 8; k++) {
      this.rec("switch", "sw" + (k + 1), { t: "e" + (col + k), b: "f" + (col + k) });
      o += `<circle class="bb-pin" cx="${x(col + k)}" cy="${Y.e}" r="2.8"/><circle class="bb-pin" cx="${x(col + k)}" cy="${Y.f}" r="2.8"/><rect x="${x(col + k) - 4}" y="${t + 5}" width="8" height="16" rx="1.5" fill="#7d1f18"/><rect x="${x(col + k) - 3}" y="${t + 13}" width="6" height="7" fill="#fff"/><text class="bb-num" x="${x(col + k)}" y="${bt - 4}" text-anchor="middle">${k + 1}</text>`;
    }
    this.parts.push(`<rect x="${l}" y="${t}" width="${r - l}" height="${bt - t}" rx="3" fill="#c23a2f" stroke="#7d1f18"/>` + o);
    return this;
  };
  // seven-segment display: top and bottom are the five legs on each side, left to right
  B.seg7 = function (col, top, bottom) {
    const l = x(col) - 10, w = x(col + 4) - x(col) + 20, t = Y.e - 9, h = Y.f - Y.e + 18, cx = l + w / 2, cy = t + h / 2, legs = {};
    top.forEach((k, i) => (legs["t_" + k] = "e" + (col + i)));
    bottom.forEach((k, i) => (legs["b_" + k] = "f" + (col + i)));
    this.rec("seg7", "", legs);
    const lt = (k, i, yy) => `<text class="bb-num big" x="${x(col + i)}" y="${yy}" text-anchor="middle">${k}</text>`;
    this.parts.push(`<rect x="${l}" y="${t}" width="${w}" height="${h}" rx="4" fill="#23252b" stroke="#0e0f12"/>` +
      `<path d="M${cx - 7},${cy - 14} h14 M${cx + 8},${cy - 13} v12 M${cx + 8},${cy + 1} v12 M${cx - 7},${cy + 14} h14 M${cx - 8},${cy + 1} v12 M${cx - 8},${cy - 13} v12 M${cx - 7},${cy} h14" stroke="#e5484d" stroke-width="3" stroke-linecap="round" fill="none"/>` +
      top.map((k, i) => lt(k, i, t + 12)).join("") + bottom.map((k, i) => lt(k, i, t + h - 5)).join(""));
    return this;
  };
  // signal source drawn to the right of the board, for circuits that also need the battery
  B.genR = function (hSig, l1, l2, sine) {
    const p = this.hole(hSig), n = this.hole("-" + this.cols), L = x(this.cols) + 52;
    this.side = 84;
    this.rec("gen", l1, { sig: hSig, gnd: "-" + this.cols });
    this.wires.push(`<polyline class="bb-wire" stroke="#d7372f" points="${L + 4},${Math.max(p[1], 172)} ${L - 12},${Math.max(p[1], 172)} ${L - 12},${p[1]} ${p.join(",")}"/><circle cx="${p[0]}" cy="${p[1]}" r="3.6" fill="#d7372f"/>` +
      `<polyline class="bb-wire" stroke="#1d1f24" points="${L + 33},164 ${L + 33},${n[1]} ${n.join(",")}"/><circle cx="${n[0]}" cy="${n[1]}" r="3.6" fill="#1d1f24"/>`);
    this.parts.push(`<rect x="${L}" y="160" width="66" height="84" rx="6" fill="#1f3f5c" stroke="#0f2233"/><path d="${sine ? `M${L + 12},200 q7,-22 14,0 t14,0 t14,0` : `M${L + 12},206 v-14 h14 v14 h14 v-14 h14 v14`}" fill="none" stroke="#f2b632" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<text class="bb-bat w s" x="${L + 33}" y="178" text-anchor="middle">gnd</text><text class="bb-bat w s" x="${L + 33}" y="222" text-anchor="middle">${esc(l1)}</text><text class="bb-bat w s" x="${L + 33}" y="234" text-anchor="middle">${esc(l2 || "")}</text>`);
    return this;
  };
  // signal generator in place of the battery: output lead to a hole, ground lead to the − rail
  B.gen = function (hSig, text) {
    this.rec("gen", "", { sig: hSig, gnd: "-1" });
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
  // diode: first hole is the anode; the pale stripe marks the cathode
  B.diode = function (hA, hK, text, o) {
    this.rec("diode", text, { A: hA, K: hK });
    o = o || {};
    const a = this.hole(hA), k = this.hole(hK), mx = (a[0] + k[0]) / 2, my = (a[1] + k[1]) / 2;
    const ang = (Math.atan2(k[1] - a[1], k[0] - a[0]) * 180) / Math.PI;
    this.parts.push(`<path class="bb-lead" d="M${a} L${k}"/><g transform="translate(${mx},${my}) rotate(${ang})"><rect x="-12" y="-5" width="24" height="10" rx="2" fill="${o.zener ? "#b5532a" : "#22242a"}" stroke="#0e0f12"/><rect x="5" y="-5" width="4" height="10" fill="#d9dce3"/></g>` + pins(a, k));
    if (text) this.label(mx + (o.dx || 0), my + (o.dy == null ? -10 : o.dy), text, o.anchor);
    return this;
  };
  // potentiometer: three legs in one row, in columns col, col + 1 (the wiper) and col + 2
  B.pot = function (row, col, text, o) {
    this.rec("pot", text, { l: row + col, w: row + (col + 1), r: row + (col + 2) });
    o = o || {};
    const l = x(col), r = x(col + 2), cy = Y[row];
    this.parts.push(`<rect x="${l - 9}" y="${cy - 14}" width="${r - l + 18}" height="28" rx="4" fill="#2f6fd0" stroke="#173a73"/><circle cx="${x(col + 1)}" cy="${cy - 2}" r="8" fill="#e8ecf4" stroke="#173a73"/><path d="M${x(col + 1) - 5},${cy - 5} L${x(col + 1) + 5},${cy + 1}" stroke="#173a73" stroke-width="2" stroke-linecap="round"/>` +
      [0, 1, 2].map((k) => `<circle class="bb-pin" cx="${x(col + k)}" cy="${cy + 10}" r="2"/>`).join(""));
    if (text) this.label(x(col + 1) + (o.dx || 0), cy + (o.dy == null ? -19 : o.dy), text, o.anchor);
    return this;
  };
  // transistor: three legs side by side in one row, starting at column col.
  // letters names the legs left to right, e.g. "CBE" or "SGD"
  B.tr = function (row, col, letters, name, o) {
    this.rec("tr", name, Object.fromEntries(letters.split("").map((c, k) => [c, row + (col + k)])));
    o = o || {};
    const l = x(col) - 10, r = x(col + 2) + 10, cy = Y[row];
    this.parts.push(`<path d="M${l},${cy + 9} V${cy - 3} a8,8 0 0 1 8,-8 H${r - 8} a8,8 0 0 1 8,8 V${cy + 9} Z" fill="${o.p ? "#3a2f55" : "#22242a"}" stroke="#0e0f12"/>` +
      letters.split("").map((c, k) => `<text class="bb-num big" x="${x(col + k)}" y="${cy + 4}" text-anchor="middle">${c}</text>`).join(""));
    if (name) this.label(x(col + 1), cy - 16, name);
    return this;
  };
  // Arduino Nano across the gap, USB to the right, legs in rows c and g (0.6 inch apart, as on the real
  // board). NANO lists its pins left to right; nanoPin gives the column of one of them.
  const NANO = {
    top: ["VIN", "GND", "RST", "5V", "A7", "A6", "A5", "A4", "A3", "A2", "A1", "A0", "REF", "3V3", "D13"],
    bottom: ["TX", "RX", "RST", "GND", "D2", "D3", "D4", "D5", "D6", "D7", "D8", "D9", "D10", "D11", "D12"],
  };
  B.nano = function (col) {
    const l = x(col) - 10, r = x(col + 14) + 10, t = Y.c - 7, bt = Y.g + 7, cy = (t + bt) / 2, legs = {};
    let o = "";
    [["top", "c", t + 22], ["bottom", "g", bt - 16]].forEach(([side, row, ty]) => NANO[side].forEach((k, i) => {
      legs[side[0] + "_" + k] = row + (col + i);
      o += `<circle cx="${x(col + i)}" cy="${Y[row]}" r="4" fill="#e0b64a"/><circle cx="${x(col + i)}" cy="${Y[row]}" r="2" fill="#4a4e58"/><text class="bb-num pin" x="${x(col + i)}" y="${ty}" text-anchor="middle">${k}</text>`;
    }));
    this.rec("nano", "Nano", legs);
    this.parts.push(`<rect x="${l}" y="${t}" width="${r - l}" height="${bt - t}" rx="4" fill="#0f5c6e" stroke="#07323d"/>` +
      `<rect x="${r - 24}" y="${cy - 15}" width="36" height="30" rx="2" fill="#b9bec8" stroke="#5d626d"/><text class="bb-num usb" x="${r - 6}" y="${cy + 3}" text-anchor="middle">USB</text>` +
      `<rect x="${x(col + 3) - 14}" y="${cy - 14}" width="28" height="28" rx="2" fill="#1d1f24" stroke="#07323d"/>` +
      `<text class="bb-num nano" x="${x(col + 8)}" y="${cy + 4}" text-anchor="middle">Arduino Nano</text>` + o);
    return this;
  };
  B.battery = function (name) {
    this.rec("supply", "", { pos: "+1", neg: "-1" });
    const p = this.hole("+1"), n = this.hole("-1");
    this.wires.push(
      `<polyline class="bb-wire" stroke="#d7372f" points="30,160 30,${p[1]} ${p[0]},${p[1]}"/><circle cx="${p[0]}" cy="${p[1]}" r="3.6" fill="#d7372f"/>` +
      `<polyline class="bb-wire" stroke="#1d1f24" points="56,160 56,${n[1]} ${n[0]},${n[1]}"/><circle cx="${n[0]}" cy="${n[1]}" r="3.6" fill="#1d1f24"/>`
    );
    this.parts.push(
      `<rect x="14" y="160" width="58" height="92" rx="6" fill="#2a2e38" stroke="#12141a"/><rect x="14" y="160" width="58" height="22" rx="6" fill="#c9a227"/>` +
      `<text class="bb-bat" x="43" y="176" text-anchor="middle">+&#160;&#160;&#160;&#160;−</text><text class="bb-bat w" x="43" y="222" text-anchor="middle">${esc(name || "9 V")}</text>`
    );
    return this;
  };
  B.svg = function (title) {
    const COLS = this.cols, B0 = x(COLS) + 26, W = B0 + 10 + this.side;
    const cols = Array.from({ length: COLS }, (_, i) => i + 1);
    const holes = (row) => cols.map((c) => `<circle cx="${x(c)}" cy="${Y[row]}" r="2.3"/>`).join("");
    const rail = (yy, cls) => `<path class="bb-rail ${cls}" d="M${x(1) - 8},${yy} H${x(COLS) + 8}"/>`;
    return `<svg class="bbv" viewBox="0 0 ${W} ${H}" role="img" aria-label="Breadboard layout for ${esc(title)}" style="max-width:${Math.round(W * 1.25)}px${COLS > 22 ? ";min-width:" + Math.round(W * 0.8) + "px" : ""}">` +
      `<rect class="bb-body" x="88" y="10" width="${B0 - 88}" height="${H - 20}" rx="10"/>` +
      `<rect class="bb-gap" x="88" y="${Y.e + 16}" width="${B0 - 88}" height="${Y.f - Y.e - 32}"/>` +
      rail(Y["+"] - 10, "plus") + rail(Y["-"] + 10, "minus") + rail(Y["+b"] - 10, "plus") + rail(Y["-b"] + 10, "minus") +
      `<g class="bb-holes">${Object.keys(Y).map(holes).join("")}</g>` +
      cols.filter((c) => c === 1 || c % 5 === 0).map((c) => `<text class="bb-idx" x="${x(c)}" y="${Y.a - 11}" text-anchor="middle">${c}</text>`).join("") +
      "abcdefghij".split("").map((r) => `<text class="bb-idx" x="${x(1) - 13}" y="${Y[r] + 3.5}" text-anchor="middle">${r}</text>`).join("") +
      `<text class="bb-idx sign" x="${x(COLS) + 16}" y="${Y["+"] + 4}" text-anchor="middle">+</text><text class="bb-idx sign" x="${x(COLS) + 16}" y="${Y["-"] + 4}" text-anchor="middle">−</text>` +
      this.wires.join("") + this.parts.join("") + this.labels.join("") + `</svg>`;
  };
  window.Bb = Bb;

  const RED = "#e5484d", GREEN = "#3fb96b", RW = "#d7372f", BK = "#1d1f24";

  const YW = "#e0a800", GN = "#2e9e4f", BL = "#2f6fd0", PU = "#8a4fbf", YEL = "#f2c230";
  // output column -> resistor -> LED -> lower − rail, on rows i and j
  const ledOut = (b, col, color, text, ohms) => b.res("j" + col, "j" + (col + 3), "", ohms).led("i" + (col + 3), "i" + (col + 5), color, text, { dy: -14 }).wire("j" + (col + 5), "-" + (col + 5) + "b", BK);
  // slide-switch input: + on the left leg, 10 kΩ pull-down on the middle one
  const input = (b, col, name) => b.slide(col, name).wire("j" + col, "+" + col + "b", RW).res("j" + (col + 1), "-" + (col + 1) + "b", "10 kΩ", 10000, { dx: 11, dy: 6 });
  const power = (b, col, pins) => b.wire("a" + col, "+" + col, RW).wire("j" + (col + pins / 2 - 1), "-" + (col + pins / 2 - 1) + "b", BK);
  const links = (b) => b.wire("-" + (b.cols - 1), "-" + (b.cols - 1) + "b", BK).wire("+" + b.cols, "+" + b.cols + "b", RW);

  // Nano in columns 3 to 17, powered from the rails: VIN is column 3, GND column 4
  const nano = (b) => b.size(30).battery("9 V").nano(3).wire("a3", "+3", RW).wire("a4", "-4", BK);
  // resistor up across the gap, then the LED to the top − rail
  const ledUp = (b, col, color, text) => b.res("f" + col, "c" + col, "220 Ω", 220).led("a" + col, "-" + col, color, "", { px: -11, py: 0 }).label(x(col) + 14, Y.a - 14, text, "start");

  window.BOARDS = {
    "what-is-a-signal": (b) => {
      b.battery();
      b.wire("-2", "-2b", BK).wire("a5", "+5", RW);
      b.button(5, "S1");
      b.res("j7", "-7b", "1 kΩ", 1000, { dx: 12, dy: 6 });
      b.note("h7", "CH1", 12, 4, "start");
      b.genR("a20", "sine", "1 Hz, 5 V", true);
      b.res("c20", "c16", "1 kΩ", 1000, { dx: 0, dy: 20, anchor: "middle" });
      b.wire("a16", "-16", BK);
      b.note("e20", "CH2", 0, 22);
    },
    "analog-vs-digital": (b) => {
      b.battery(); links(b);
      b.pot("c", 4, "10 kΩ pot", { dx: 26, dy: -19 });
      b.wire("a4", "+4", RW).wire("a6", "-6", BK);
      input(b, 13, "S1");
      b.note("e5", "CH1: analog", 0, 22).note("h14", "CH2: digital", 12, 4, "start");
    },
    "arduino-traffic-light": (b) => {
      nano(b);
      b.jump("h9", "h20", GN, 266).jump("i8", "i24", YW, 286).jump("j7", "j28", RW, 310);        // D4, D3, D2
      ledUp(b, 20, GREEN, "green"); ledUp(b, 24, YEL, "yellow"); ledUp(b, 28, RED, "red");
    },
    "arduino-button": (b) => {
      nano(b);
      b.wire("-29", "-29b", BK);
      b.button(20, "S1");
      b.jump("b6", "b20", "#e07b1f", 102);                                                       // 5V pin to the button
      b.jump("i7", "i22", BL, 286).res("j22", "-22b", "10 kΩ", 10000, { dx: 12, dy: 6 });        // button to D2
      b.jump("h13", "h25", GN, 266);
      ledUp(b, 25, "#3b82f6", "LED");
    },
    "arduino-analog": (b) => {
      nano(b);
      b.pot("d", 20, "10 kΩ pot", { dy: 28 });
      b.jump("a6", "a20", "#e07b1f", 102).jump("b14", "b21", BL, 121).wire("a22", "-22", BK);     // 5V, A0, ground
      b.jump("h14", "h26", GN, 266);
      ledUp(b, 26, YEL, "LED");
      b.label(x(26) + 8, Y.i + 4, "scope here", "start");
    },
    "logic-gates": (b) => {
      b.size(28).battery("5 V"); links(b);
      b.chip(12, "74HC08", 14); power(b, 12, 14);
      b.button(2, "A").wire("a2", "+2", RW).res("i4", "-4b", "10 kΩ", 10000, { dx: 10, dy: 2 });
      b.button(7, "B").wire("a7", "+7", RW).res("i9", "-9b", "10 kΩ", 10000, { dx: 10, dy: 2 });
      b.jump("h4", "h12", BL, 266).jump("g9", "g13", GN, 246);
      b.jump("i14", "i20", YW, 286);
      ledOut(b, 20, GREEN, "Y", 330);
      b.label(x(21) + 10, Y.j + 20, "330 Ω");
    },
    "sr-latch": (b) => {
      b.size(31).battery("5 V"); links(b);
      b.chip(12, "74HC00", 14); power(b, 12, 14);
      b.button(2, "SET").wire("a2", "-2", BK).res("i4", "+4b", "10 kΩ", 10000, { dx: -12, anchor: "end" });
      b.button(27, "RESET").wire("a29", "-29", BK).res("i27", "+27b", "10 kΩ", 10000, { dx: 12 });
      b.jump("g4", "g12", BL, 226).jump("g27", "g16", GN, 246);
      b.wire("g14", "g15", YW).jump("h17", "h13", PU, 266);                                     // cross-coupling
      b.jump("i14", "i10", YW, 286).jump("i17", "i20", PU, 286);
      b.res("j10", "j7", "", 330).led("i7", "i5", GREEN, "Q", { dy: -14 }).wire("j5", "-5b", BK);
      ledOut(b, 20, RED, "Q′", 330);
      b.label(x(8) + 10, Y.j + 20, "330 Ω").label(x(21) + 10, Y.j + 20, "330 Ω");
    },
    "half-adder": (b) => {
      b.size(36).battery("5 V"); links(b);
      input(b, 1, "A"); input(b, 5, "B");
      b.chip(9, "74HC86 (XOR)", 14); power(b, 9, 14);
      b.chip(22, "74HC08 (AND)", 14); power(b, 22, 14);
      b.jump("h2", "h9", BL, 266).jump("g9", "g22", BL, 226);                                    // A
      b.jump("g6", "g10", GN, 246).jump("h10", "h23", GN, 246);                                  // B
      b.jump("i11", "i16", YW, 286).jump("i24", "i29", YW, 286);
      ledOut(b, 16, GREEN, "SUM", 470); ledOut(b, 29, RED, "CARRY", 470);
      b.label(x(17) + 10, Y.j + 20, "470 Ω").label(x(30) + 10, Y.j + 20, "470 Ω");
    },
    "multiplexer": (b) => {
      b.size(46).battery("5 V"); links(b);
      input(b, 1, "A"); input(b, 5, "B"); input(b, 9, "S");
      b.chip(13, "74HC04 (NOT)", 14); power(b, 13, 14);
      b.chip(22, "74HC08 (AND)", 14); power(b, 22, 14);
      b.chip(31, "74HC32 (OR)", 14); power(b, 31, 14);
      b.jump("h2", "h22", BL, 266).jump("i6", "i25", GN, 286);                                   // A and B to their doors
      b.jump("g10", "g13", PU, 246).jump("h13", "h26", PU, 246);                                 // S
      b.jump("g14", "g23", "#e07b1f", 226);                                                      // NOT S
      b.jump("g24", "g31", YW, 226).jump("g27", "g32", YW, 246).jump("i33", "i39", YW, 286);
      ledOut(b, 39, GREEN, "Y", 470);
      b.label(x(40) + 10, Y.j + 20, "470 Ω");
    },
    "d-flip-flop": (b) => {
      b.size(33).battery("5 V");
      b.wire("+2", "+2b", RW).wire("-3", "-3b", BK);
      b.chip(5, "74HC04 (NOT)", 14); power(b, 5, 14);
      b.chip(14, "74HC273", 20); power(b, 14, 20);
      b.wire("j14", "+14b", RW);                                                                 // reset held high
      b.jump("g15", "g5", YW, 226).jump("g6", "g16", "#e07b1f", 246);                            // Q -> NOT -> D
      b.jump("i15", "i25", YW, 286);
      ledOut(b, 25, GREEN, "Q", 470);
      b.genR("a32", "clock", "2 Hz").jump("d32", "d23", PU, 162);
      b.res("b32", "b29", "", 470).led("c29", "c27", RED, "CLK").wire("a27", "-27", BK);
      b.label(x(26) + 10, Y.j + 20, "470 Ω").label(x(30) + 10, Y.a + 4, "470 Ω");
    },
    "binary-counter": (b) => {
      b.size(31).battery("5 V");
      b.wire("+2", "+2b", RW).wire("-3", "-3b", BK);
      b.chip(20, "74HC161", 16); power(b, 20, 16);
      b.wire("j20", "+20b", RW).wire("j26", "+26b", RW).wire("a26", "+26", RW).wire("a27", "+27", RW);   // CLR, ENP, ENT, LOAD
      b.genR("g30", "555 blinker", "pin 3").jump("h30", "h21", PU, 266);
      b.jump("d22", "d19", YW, 162).jump("c23", "c15", YW, 142).jump("b24", "b11", YW, 122).jump("a25", "a7", YW, 102);
      [[19, "QA = 1", GREEN], [15, "QB = 2", GREEN], [11, "QC = 4", YEL], [7, "QD = 8", RED]].forEach(([c, t, col]) => {
        b.res("e" + c, "e" + (c - 3), "", 330).led("a" + (c - 3), "-" + (c - 3), col, "", { px: -11, py: 0 });
        b.label(x(c) - 30, Y.e + 24, t);
      });
      b.label(x(5), Y.h, "All four resistors are 330 Ω.", "start");
    },
    "seven-segment": (b) => {
      b.battery("5 V"); links(b);
      b.seg7(4, ["g", "f", "−", "a", "b"], ["e", "d", "−", "c", "."]);
      b.dip(12);
      b.wire("a6", "-6", BK).wire("j6", "-6b", BK);
      b.res("a7", "a12", "", 330).res("b8", "b13", "", 330).res("c5", "c17", "", 330).res("d4", "d18", "", 330);
      b.res("g7", "g14", "", 330).res("h5", "h15", "", 330).res("i4", "i16", "", 330);
      [14, 15, 16].forEach((c) => b.wire("a" + c, "+" + c, RW));
      [12, 13, 17, 18].forEach((c) => b.wire("j" + c, "+" + c + "b", RW));
      b.label(x(7), Y.j + 4, "7 × 330 Ω", "start");
    },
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
    "transistor-switch": (b) => {
      b.battery();
      b.wire("+22", "+22b", RW);
      b.wire("+4", "a4", RW);
      b.led("b4", "b6", RED, "LED", { dy: 24 });
      b.res("d6", "d10", "R2 470 Ω", 470, { dx: 0, dy: 20, anchor: "middle" });
      b.tr("c", 10, "CBE", "Q1");
      b.wire("a12", "-12", BK);
      b.res("d11", "d15", "R1 10 kΩ", 10000, { dx: 6, dy: 20, anchor: "middle" });
      b.button(15, "");
      b.label(x(18) + 6, Y.e + 4, "S1", "start");
      b.wire("j17", "+17b", RW);
    },
    "bjt-regions": (b) => {
      b.battery();
      b.pot("c", 3, "10 kΩ pot", { dx: 26, dy: -19 });
      b.wire("a3", "+3", RW).wire("a5", "-5", BK);
      b.res("e4", "e9", "RB 47 kΩ", 47000, { dx: 0, dy: 20, anchor: "middle" });
      b.route("d9", "e13", "#2e9e4f", [[x(9), 162], [x(13), 162]]);
      b.tr("c", 12, "CBE", "Q1");
      b.res("+12", "b12", "RC 1 kΩ", 1000, { dx: -12, dy: -8, anchor: "end" });
      b.wire("a14", "-14", BK);
      b.note("d4", "Vin", -12, 4, "end").note("e12", "VC", -4, 22);
    },
    "ce-amplifier": (b) => {
      b.battery();
      b.tr("c", 12, "CBE", "Q1", {});
      b.res("+12", "b12", "RC 2.2 kΩ", 2200, { dx: -12, dy: -22, anchor: "end" });
      b.res("+13", "b13", "", 47000);
      b.label(x(13) + 12, 72, "R1 47 kΩ", "start");
      b.res("d14", "d18", "RE 470 Ω", 470, { dx: 0, dy: 20, anchor: "middle" });
      b.wire("a18", "-18", BK);
      b.route("d13", "d7", "#2e9e4f", [[x(13), 162], [x(7), 162]]);                              // base out to column 7
      b.res("e7", "e3", "R2 10 kΩ", 10000, { dx: 0, dy: 20, anchor: "middle" });
      b.wire("a3", "-3", BK);
      b.cap("b7", "b4", "C1 1 µF", { dy: -12 });
      b.note("b4", "from generator", -6, 22, "start");
      b.label(x(1), Y.h, "Generator ground goes to the − rail.", "start");
      b.note("e12", "Vout", -4, 22);
    },
    "nmos-switch": (b) => {
      b.battery("5 V");
      b.pot("c", 3, "10 kΩ pot", { dx: 26, dy: -19 });
      b.wire("a3", "+3", RW).wire("a5", "-5", BK);
      b.route("d4", "d13", "#2e9e4f", [[x(4), 162], [x(13), 162]]);
      b.tr("c", 12, "SGD", "M1");
      b.wire("a12", "-12", BK);
      b.res("+18", "c18", "220 Ω", 220);
      b.led("e18", "e14", RED, "LED", { dy: 26 });
    },
    "nmos-inverter": (b) => {
      b.battery("5 V");
      b.pot("c", 3, "10 kΩ pot", { dx: 26, dy: -19 });
      b.wire("a3", "+3", RW).wire("a5", "-5", BK);
      b.route("d4", "d13", "#2e9e4f", [[x(4), 162], [x(13), 162]]);
      b.tr("c", 12, "SGD", "M1");
      b.wire("a12", "-12", BK);
      b.res("+14", "b14", "RD 2.2 kΩ", 2200);
      b.note("d4", "Vin", -12, 4, "end").note("e14", "Vout", 10, 4, "start");
    },
    "cmos-inverter": (b) => {
      b.battery("5 V");
      b.pot("c", 3, "10 kΩ pot", { dx: 26, dy: -19 });
      b.wire("a3", "+3", RW).wire("a5", "-5", BK);
      b.tr("c", 10, "SGD", "PMOS", { p: true });
      b.tr("c", 15, "SGD", "NMOS");
      b.wire("a10", "+10", RW).wire("a15", "-15", BK);
      b.route("d4", "d11", "#2e9e4f", [[x(4), 162], [x(11), 162]]);                              // input to PMOS gate
      b.route("e11", "e16", "#2e9e4f", [[x(11), 182], [x(16), 182]]);                            // gates joined
      b.route("d12", "d17", "#e0a800", [[x(12), 162], [x(17), 162]]);                            // drains joined
      b.note("d4", "Vin", -12, 4, "end").note("b17", "Vout", 10, 4, "start");
    },
    "cmos-nand": (b) => {
      b.battery("5 V");
      b.wire("-21", "-21b", BK);
      b.tr("c", 5, "SGD", "PMOS", { p: true });
      b.tr("c", 10, "SGD", "PMOS", { p: true });
      b.tr("h", 5, "SGD", "NMOS");
      b.tr("h", 10, "SGD", "NMOS");
      b.wire("b5", "+5", RW).wire("b10", "+10", RW);
      b.route("d7", "d12", "#e0a800", [[x(7), 162], [x(12), 162]]);                              // PMOS drains: Y
      b.wire("e7", "f7", "#e0a800");                                                             // Y down to the upper NMOS
      b.wire("e6", "f6", "#2e9e4f").wire("e11", "f11", "#2e9e4f");                               // gates A and B
      b.route("i5", "i12", "#8a4fbf", [[x(5), 286], [x(12), 286]]);                              // NMOS in series
      b.wire("j10", "-10b", BK);
      b.wire("a6", "+6", RW).wire("a11", "-11", BK);
      b.res("b12", "b16", "470 Ω", 470, { dx: 0, dy: -12, anchor: "middle" });
      b.led("c16", "c18", RED, "LED");
      b.wire("a18", "-18", BK);
      b.label(x(14), Y.h - 4, "Inputs: A is column 6, B is column 11.", "start");
      b.label(x(14), Y.h + 10, "Jumper each to + for 1 or − for 0.", "start");
      b.label(x(14), Y.h + 24, "Shown: A = 1, B = 0.", "start");
    },
    "opamp-noninverting": (b) => {
      b.battery("12 V");
      b.wire("+2", "+2b", RW).wire("-3", "-3b", BK);
      b.chip(10, "LM741");
      b.wire("a11", "+11", RW);                     // pin 7 to +
      b.wire("j13", "-13b", BK);                    // pin 4 to −
      b.res("c12", "c15", "Rf 10 kΩ", 10000, { dx: 0, dy: -12, anchor: "middle" });
      b.route("e15", "g11", "#e0a800", [[x(15) + 10, Y.e], [x(15) + 10, 246], [x(11), 246]]);   // Rf back to pin 2
      b.res("i11", "-11b", "R1 10 kΩ", 10000, { dx: -12, dy: 4, anchor: "end" });
      b.pot("h", 17, "input pot", { dy: -20 });
      b.wire("j17", "+17b", RW).wire("j19", "-19b", BK);
      b.route("i18", "i12", "#2e9e4f", [[x(18), 286], [x(12), 286]]);                           // wiper to pin 3
      b.note("a12", "Vout", 4, -8, "start").note("j12", "Vin", 6, 20, "start");
    },
    "opamp-summing": (b) => {
      b.battery("12 V");
      b.wire("+2", "+2b", RW).wire("-3", "-3b", BK);
      b.chip(10, "LM741");
      b.wire("a11", "+11", RW);
      b.wire("j13", "-13b", BK);
      b.res("c12", "c15", "Rf 10 kΩ", 10000, { dx: 0, dy: -12, anchor: "middle" });
      b.route("e15", "g11", "#e0a800", [[x(15) + 10, Y.e], [x(15) + 10, 246], [x(11), 246]]);
      b.res("+15b", "h15", "10 kΩ", 10000, { dx: 12, dy: -8 });
      b.res("i15", "-18b", "10 kΩ", 10000, { dx: 14, dy: 4 });
      b.route("g15", "g12", "#2e9e4f", [[x(15), 226], [x(12), 226]]);                           // 6 V reference to pin 3
      b.note("g15", "6 V ref", 34, 4, "start");
      b.pot("g", 5, "V1 pot");
      b.wire("j5", "+5b", RW).wire("j7", "-7b", BK);
      b.res("i11", "i6", "R1 10 kΩ", 10000, { dx: 0, dy: 20, anchor: "middle" });
      b.note("a12", "Vout", 4, -8, "start");
      b.label(x(5), Y.c, "R2 and its pot join pin 2", "start").label(x(5), Y.c + 14, "the same way as R1", "start");
    },
    "relaxation-oscillator": (b) => {
      b.battery("12 V");
      b.wire("+2", "+2b", RW).wire("-3", "-3b", BK);
      b.chip(10, "LM741");
      b.wire("a11", "+11", RW);
      b.wire("j13", "-13b", BK);
      b.route("d12", "h6", "#e0a800", [[x(12), 162], [x(6) - 10, 162], [x(6) - 10, Y.h]]);     // output round to the left
      b.res("g11", "g6", "R 100 kΩ", 100000, { dx: 0, dy: -12, anchor: "middle" });
      b.cap("j11", "-11b", "C 1 µF", { dx: -14, dy: 4, anchor: "end" });
      b.wire("a12", "a16", "#e0a800");                                                          // output along the top
      b.res("c16", "g17", "R1 10 kΩ", 10000, { dx: 12, dy: 12 });
      b.route("h12", "i17", "#2e9e4f", [[x(12), 266], [x(17), 266]]);                           // pin 3 out to column 17
      b.res("j17", "j20", "R2 10 kΩ", 10000, { dx: 0, dy: 20, anchor: "middle" });
      b.res("+20b", "h20", "1 kΩ", 1000, { dx: 12, dy: -18 });
      b.res("i20", "-22b", "1 kΩ", 1000, { dx: 16, dy: -8 });
      b.res("d16", "d20", "1 kΩ", 1000, { dx: 0, dy: -12, anchor: "middle" });
      b.led("e20", "e22", RED, "");
      b.wire("a22", "-22", BK);
    },
    "diode-curve": (b) => {
      b.battery("0–5 V");
      b.res("+5", "c5", "R 470 Ω", 470);
      b.diode("d5", "d9", "D1");
      b.wire("a9", "-9", BK);
      b.note("e5", "VD: measure across the diode", 0, 22, "start");
    },
    "rectifier": (b) => {
      b.gen("a1", "sine 5 V");
      b.diode("c1", "c6", "D1");
      b.res("b6", "b11", "RL 1 kΩ", 1000, { dx: 0, dy: -12, anchor: "middle" });
      b.cap("d6", "d11", "C 100 µF: add in step 5", { polar: true, dx: 22, dy: 26 });
      b.wire("a11", "-11", BK);
      b.note("e1", "CH1", 0, 22).note("e6", "CH2", -6, 22);
    },
    "zener-regulator": (b) => {
      b.battery();
      b.res("+5", "c5", "RS 220 Ω", 220, { dx: -14, anchor: "end" });
      b.diode("b9", "b5", "Zener 5.1 V", { zener: true, dx: 12, dy: -10, anchor: "start" });
      b.wire("a9", "-9", BK);
      b.res("d5", "d13", "Load RL: add in step 4", 1000, { dx: 0, dy: 20, anchor: "middle" });
      b.wire("a13", "-13", BK);
      b.note("e5", "Vout", 0, 24);
    },
    "diode-logic": (b) => {
      b.battery("5 V");
      b.label(x(5), Y.g, "OR gate").label(x(17), Y.g, "AND gate");
      b.diode("b3", "b8", "D1");
      b.diode("d4", "d8", "D2", { dy: 18 });
      b.res("c8", "c12", "1 kΩ", 1000, { dx: 0, dy: -12, anchor: "middle" });
      b.wire("a12", "-12", BK);
      b.wire("+3", "a3", RW).wire("-4", "a4", BK);
      b.note("e3", "A = 1, B = 0", 0, 22, "start").note("e8", "Y", 0, 22);
      b.res("+16", "c16", "1 kΩ", 1000, { dx: -12, anchor: "end" });
      b.diode("d16", "d20", "D3");
      b.diode("e16", "e19", "D4", { dy: 18 });
      b.wire("a20", "+20", RW).wire("a19", "-19", BK);
      b.note("e16", "Y", -14, 4, "end");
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
