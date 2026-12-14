/* Logic simulator for the digital projects. Each circuit is a small netlist:
   click an input, the gates are re-evaluated until nothing changes, and every
   wire is coloured by its logic level. Latches work because wire values are
   kept between evaluations; flip-flops and counters react to a rising clock. */
(function () {
  const F = { and: (a, b) => a & b, or: (a, b) => a | b, nand: (a, b) => 1 - (a & b), xor: (a, b) => a ^ b, not: (a) => 1 - a };
  const TIP = { and: 32, nand: 40, or: 34, xor: 34, not: 36 };   // where the output leaves the symbol
  const INX = { and: 0, nand: 0, or: 3, xor: -3, not: 0 };       // where an input meets the body

  function settle(spec, v, mem) {
    for (let pass = 0; pass < 24; pass++) {
      let changed = false;
      spec.parts.forEach(([t, o, a, b], k) => {
        if (t === "ctr") {            // 4-bit counter: o = output prefix, a = clock, b = reset
          const c = v[a] | 0;
          let n = v.N | 0;
          if (v[b]) n = 0; else if (mem[k] === 0 && c === 1) n = (n + 1) % 16;
          mem[k] = c;
          if (n !== (v.N | 0)) changed = true;
          v.N = n;
          for (let j = 0; j < 4; j++) v[o + j] = (n >> j) & 1;
          return;
        }
        let r;
        if (t === "dff") {            // o = Q, a = D, b = clock
          const c = v[b] | 0;
          r = mem[k] === 0 && c === 1 ? v[a] | 0 : v[o] | 0;
          mem[k] = c;
        } else r = F[t](v[a] | 0, v[b] | 0);
        if ((v[o] | 0) !== r) { v[o] = r; changed = true; }
      });
      if (!changed) break;
    }
    return v;
  }

  const line = (net, pts) => `<polyline class="net" data-net="${net}" points="${pts.map((p) => p.join(",")).join(" ")}"/>`;

  function draw(spec) {
    const s = new window.Sch(spec.size[0], spec.size[1], "Logic simulator: " + spec.name);
    (spec.gates || []).forEach(([t, x, y, label]) => s.gate(t, x, y, label));
    (spec.boxes || []).forEach(([x, y, w, h, name, pins]) => {
      s.add(`<rect class="s chip" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`);
      s.text(x + w / 2, y + h + 16, name, "middle", "note");
      pins.forEach(([label, side, py, clock]) => {
        s.text(side < 0 ? x + (clock ? 14 : 7) : x + w - 7, py + 4, label, side < 0 ? "start" : "end", "pin");
        if (clock) s.add(`<path class="s" d="M${x},${py - 6} l9,6 l-9,6"/>`);
      });
    });
    spec.wires.forEach(([net, pts]) => s.add(line(net, pts)));
    (spec.dots || []).forEach(([net, x, y]) => s.add(`<circle class="net" data-net="${net}" cx="${x}" cy="${y}" r="3.6"/>`));
    spec.ins.forEach(([net, x, y, , , label]) => {
      s.text(x - 16, y + 4, label || net, "end", "rail");
      s.add(`<g class="sim-in" data-in="${net}" data-net="${net}" tabindex="0" role="switch" aria-label="Input ${label || net}"><circle cx="${x}" cy="${y}" r="10"/><text class="t" x="${x}" y="${y + 4.5}" text-anchor="middle">0</text></g>`);
    });
    spec.outs.forEach(([net, label, x, y]) => {
      s.add(`<circle class="sim-led" data-net="${net}" cx="${x}" cy="${y}" r="9"/>`);
      s.text(x + 16, y + 4, label, "start", "rail");
    });
    return s.svg();
  }

  function mountOne(el, spec) {
    const v = {}, mem = [];
    spec.ins.forEach(([net, , , def]) => (v[net] = def | 0));
    const combos = spec.table ? Array.from({ length: 1 << spec.ins.length }, (_, i) => spec.ins.map((_, k) => (i >> (spec.ins.length - 1 - k)) & 1)) : [];
    const rows = combos.map((c) => {
      const t = {};
      spec.ins.forEach(([net], k) => (t[net] = c[k]));
      settle(spec, t, []);
      return `<tr data-row="${c.join("")}">${c.map((x) => `<td>${x}</td>`).join("")}${spec.outs.map(([net]) => `<td>${t[net] | 0}</td>`).join("")}</tr>`;
    });
    el.innerHTML =
      `<figure class="sim-fig">${draw(spec)}</figure>` +
      `<p class="sim-note" aria-live="polite"></p>` +
      (spec.table ? `<table class="truth sim-truth"><thead><tr>${spec.ins.map((i) => `<th>${i[5] || i[0]}</th>`).join("")}${spec.outs.map((o) => `<th>${o[1]}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>` : "");

    const paint = () => {
      settle(spec, v, mem);
      el.querySelectorAll("[data-net]").forEach((n) => n.classList.toggle("on", !!v[n.dataset.net]));
      el.querySelectorAll(".sim-in").forEach((g) => { g.querySelector("text").textContent = v[g.dataset.in] | 0; g.setAttribute("aria-checked", !!v[g.dataset.in]); });
      el.querySelector(".sim-note").textContent = spec.note ? spec.note(v) : spec.outs.map(([net, label]) => `${label} = ${v[net] | 0}`).join(", ");
      const now = spec.ins.map(([net]) => v[net] | 0).join("");
      el.querySelectorAll(".sim-truth tbody tr").forEach((r) => r.classList.toggle("is-now", r.dataset.row === now));
    };
    const press = (net) => {
      const kind = (spec.ins.find((i) => i[0] === net) || [])[4];
      if (kind === "pulse") {
        if (v[net]) return;
        v[net] = 1; paint();
        setTimeout(() => { v[net] = 0; paint(); }, 220);
      } else { v[net] = 1 - (v[net] | 0); paint(); }
    };
    el.onclick = (e) => {
      const g = e.target.closest(".sim-in");
      if (g) return press(g.dataset.in);
      const r = e.target.closest(".sim-truth tbody tr");
      if (r) { spec.ins.forEach(([net], k) => (v[net] = +r.dataset.row[k])); paint(); }
    };
    el.onkeydown = (e) => {
      const g = e.target.closest(".sim-in");
      if (g && (e.key === " " || e.key === "Enter")) { e.preventDefault(); press(g.dataset.in); }
    };
    paint();   // first pass has no clock history, so nothing triggers
  }

  window.mountLogicSim = function (el, def) {
    if (!def.variants) return mountOne(el, def);
    el.innerHTML = `<div class="sim-bar" role="group" aria-label="Gate type">${def.variants.map((s, i) => `<button type="button" class="sim-pick" data-i="${i}">${s.name}</button>`).join("")}</div><div class="sim-stage"></div>`;
    const pick = (i) => {
      el.querySelectorAll(".sim-pick").forEach((b, k) => b.setAttribute("aria-pressed", k === i));
      mountOne(el.querySelector(".sim-stage"), def.variants[i]);
    };
    el.querySelector(".sim-bar").addEventListener("click", (e) => { const b = e.target.closest(".sim-pick"); if (b) pick(+b.dataset.i); });
    pick(0);
  };

  /* ── the circuits ── ins: [net, x, y, start value, "pulse"?, label?] */
  const gate2 = (t, name) => ({
    name, size: [310, 110], table: true,
    ins: [["A", 40, 40, 0], ["B", 40, 70, 0]],
    gates: [[t, 150, 55]], parts: [[t, "Y", "A", "B"]],
    wires: [["A", [[50, 40], [110, 40], [110, 47], [150 + INX[t], 47]]], ["B", [[50, 70], [110, 70], [110, 63], [150 + INX[t], 63]]], ["Y", [[150 + TIP[t], 55], [246, 55]]]],
    outs: [["Y", "Y", 258, 55]],
  });
  const notGate = {
    name: "NOT", size: [310, 110], table: true,
    ins: [["A", 40, 55, 0]], gates: [["not", 150, 55]], parts: [["not", "Y", "A"]],
    wires: [["A", [[50, 55], [150, 55]]], ["Y", [[186, 55], [246, 55]]]],
    outs: [["Y", "Y", 258, 55]],
  };

  window.LOGIC_SIMS = {
    "logic-gates": { variants: [gate2("and", "AND"), gate2("or", "OR"), gate2("nand", "NAND"), gate2("xor", "XOR"), notGate] },

    "half-adder": {
      name: "half adder", size: [380, 180], table: true,
      ins: [["A", 40, 40, 0], ["B", 40, 90, 0]],
      gates: [["xor", 190, 65, "XOR"], ["and", 190, 135, "AND"]],
      parts: [["xor", "SUM", "A", "B"], ["and", "CARRY", "A", "B"]],
      wires: [
        ["A", [[50, 40], [100, 40], [100, 127], [190, 127]]], ["A", [[100, 57], [187, 57]]],
        ["B", [[50, 90], [130, 90], [130, 143], [190, 143]]], ["B", [[130, 90], [130, 73], [187, 73]]],
        ["SUM", [[224, 65], [296, 65]]], ["CARRY", [[222, 135], [296, 135]]],
      ],
      dots: [["A", 100, 57], ["B", 130, 90]],
      outs: [["SUM", "SUM", 308, 65], ["CARRY", "CARRY", 308, 135]],
      note: (v) => `${v.A | 0} + ${v.B | 0} = ${(v.A | 0) + (v.B | 0)}, which is ${v.CARRY | 0}${v.SUM | 0} in binary (carry, then sum).`,
    },

    "multiplexer": {
      name: "two-input multiplexer", size: [460, 220], table: true,
      ins: [["A", 40, 45, 1], ["S", 40, 110, 0], ["B", 40, 175, 0]],
      gates: [["not", 120, 80], ["and", 220, 53], ["and", 220, 167], ["or", 320, 110]],
      parts: [["not", "nS", "S"], ["and", "P", "A", "nS"], ["and", "Q", "B", "S"], ["or", "Y", "P", "Q"]],
      wires: [
        ["A", [[50, 45], [220, 45]]], ["B", [[50, 175], [220, 175]]],
        ["S", [[50, 110], [84, 110], [84, 159], [220, 159]]], ["S", [[84, 110], [84, 80], [120, 80]]],
        ["nS", [[156, 80], [184, 80], [184, 61], [220, 61]]],
        ["P", [[252, 53], [290, 53], [290, 102], [323, 102]]], ["Q", [[252, 167], [290, 167], [290, 118], [323, 118]]],
        ["Y", [[354, 110], [404, 110]]],
      ],
      dots: [["S", 84, 110]],
      outs: [["Y", "Y", 416, 110]],
      note: (v) => `S = ${v.S | 0} opens the door for ${v.S ? "B" : "A"}, so Y follows ${v.S ? "B" : "A"}: Y = ${v.Y | 0}.`,
    },

    "sr-latch": {
      name: "NAND latch", size: [400, 190],
      ins: [["S", 70, 47, 1, "", "SET"], ["R", 70, 143, 1, "", "RESET"]],
      gates: [["nand", 190, 55], ["nand", 190, 135]],
      parts: [["nand", "Q", "S", "Qn"], ["nand", "Qn", "R", "Q"]],
      wires: [
        ["S", [[80, 47], [190, 47]]], ["R", [[80, 143], [190, 143]]],
        ["Q", [[230, 55], [330, 55]]], ["Q", [[270, 55], [270, 84], [160, 84], [160, 127], [190, 127]]],
        ["Qn", [[230, 135], [330, 135]]], ["Qn", [[270, 135], [270, 106], [172, 106], [172, 63], [190, 63]]],
      ],
      dots: [["Q", 270, 55], ["Qn", 270, 135]],
      outs: [["Q", "Q", 342, 55], ["Qn", "Q′", 342, 135]],
      note: (v) => !v.S && !v.R ? "Both inputs are low. Not allowed: both outputs go to 1 and the latch stores nothing."
        : !v.S ? "SET is pulled low, so Q is forced to 1." : !v.R ? "RESET is pulled low, so Q is forced to 0."
        : `Both inputs are resting at 1. The latch is holding Q = ${v.Q | 0}.`,
    },

    "d-flip-flop": {
      name: "D flip-flop", size: [350, 170],
      ins: [["D", 70, 55, 0], ["CLK", 70, 105, 0]],
      boxes: [[140, 30, 100, 100, "D flip-flop", [["D", -1, 55], ["CLK", -1, 105, true], ["Q", 1, 55]]]],
      parts: [["dff", "Q", "D", "CLK"]],
      wires: [["D", [[80, 55], [140, 55]]], ["CLK", [[80, 105], [140, 105]]], ["Q", [[240, 55], [296, 55]]]],
      outs: [["Q", "Q", 308, 55]],
      note: (v) => `Q = ${v.Q | 0}. Q copies D only at the instant CLK goes from 0 to 1. Change D while CLK is steady and nothing happens.`,
    },

    "binary-counter": {
      name: "4-bit counter", size: [380, 215],
      ins: [["CLK", 84, 70, 0, "pulse"], ["RST", 84, 140, 0, "pulse", "RESET"]],
      boxes: [[160, 25, 90, 160, "4-bit counter", [["CLK", -1, 70, true], ["CLR", -1, 140], ["QA", 1, 48], ["QB", 1, 86], ["QC", 1, 124], ["QD", 1, 162]]]],
      parts: [["ctr", "Q", "CLK", "RST"]],
      wires: [["CLK", [[94, 70], [160, 70]]], ["RST", [[94, 140], [160, 140]]], ["Q0", [[250, 48], [300, 48]]], ["Q1", [[250, 86], [300, 86]]], ["Q2", [[250, 124], [300, 124]]], ["Q3", [[250, 162], [300, 162]]]],
      outs: [["Q0", "1", 312, 48], ["Q1", "2", 312, 86], ["Q2", "4", 312, 124], ["Q3", "8", 312, 162]],
      note: (v) => `Count: ${v.N | 0}, which is ${(v.N | 0).toString(2).padStart(4, "0")} in binary (QD to QA). Click CLK to send one clock pulse.`,
    },
  };
})();
