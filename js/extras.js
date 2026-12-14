/* Extras for project pages: multiple-choice answers for each quiz and the
   small calculators. Kept apart from the lessons so those stay readable. */

// Quiz choices. The FIRST entry is the correct one; the page shuffles them.
window.QUIZ_CHOICES = {
  "what-is-a-signal": ["50 Hz", "20 Hz", "200 Hz", "250 Hz"],
  "analog-vs-digital": ["No. It still reads as HIGH", "Yes. 0.4 V of the data is lost", "Yes. It now reads as LOW"],
  "kvl-kcl": ["1.24 mA", "6.10 mA", "2.43 mA", "0 mA"],
  "thevenin": ["3 V", "6 V", "1 V", "12 V"],
  "opamp-noninverting": ["10 kΩ", "11 kΩ", "1.1 kΩ", "100 Ω"],
  "opamp-summing": ["3 V below the reference", "3 V above the reference", "0.75 V below the reference", "1.5 V below the reference"],
  "relaxation-oscillator": ["Positive feedback makes the output snap to an extreme and hold there", "Positive feedback gives the op-amp more gain", "Negative feedback would overheat the op-amp"],
  "rc-lowpass": ["It drops ten times", "It rises ten times", "It stays the same", "It drops by half"],
  "rlc-damping": ["About 1.6 kHz", "About 630 Hz", "About 6.3 kHz", "About 16 kHz"],
  "rlc-resonance": ["It halves", "It drops to a quarter", "It doubles", "It stays the same"],
  "diode-curve": ["4.3 mA", "5 mA", "0.7 mA", "5.7 mA"],
  "rectifier": ["It roughly doubles", "It roughly halves", "It does not change"],
  "zener-regulator": ["About 6.8 mA", "About 10.9 mA", "About 17.7 mA", "About 28.6 mA"],
  "diode-logic": ["D1 on, D2 off", "D1 off, D2 on", "Both on", "Both off"],
  "bjt-regions": ["Active, β = 150", "Saturation, β = 150", "Active, β = 240", "Cut-off, β = 0"],
  "ce-amplifier": ["About 4.7 kΩ", "About 47 Ω", "About 470 Ω", "About 47 kΩ"],
  "nmos-switch": ["About 3 Ω", "About 0.3 Ω", "About 33 Ω", "About 325 Ω"],
  "nmos-inverter": ["The transistor is on, so current runs through R<sub>D</sub> to ground", "The gate draws a steady current", "The output pin leaks into the next stage"],
  "cmos-inverter": ["PMOS on, and no supply current", "NMOS on, and no supply current", "PMOS on, and a few milliamps", "Both on, and a large current"],
  "cmos-nand": ["Three NMOS in series, three PMOS in parallel", "Three NMOS in parallel, three PMOS in series", "Two NMOS and one PMOS", "Three of each, all in series"],
  "half-adder": ["SUM 0, CARRY 1: the number two", "SUM 1, CARRY 1: the number three", "SUM 1, CARRY 0: the number one", "SUM 0, CARRY 0: zero"],
  "multiplexer": ["0", "1", "Whatever A is"],
  "d-flip-flop": ["125 Hz", "500 Hz", "333 Hz", "250 Hz"],
  "arduino-button": ["Otherwise the LED would toggle on every pass of loop() while the button is held", "Because digitalRead() is too slow to check directly", "Because HIGH and LOW are swapped on input pins"],
  "arduino-analog": ["About 512, and a 50% duty cycle", "About 255, and a 100% duty cycle", "About 2.5, and a 25% duty cycle", "About 1023, and a 50% duty cycle"],
  "led-resistor": ["About 200 Ω", "About 330 Ω", "About 470 Ω", "About 75 Ω"],
  "series-parallel": ["235 Ω", "940 Ω", "470 Ω", "118 Ω"],
  "push-button": ["No. A break anywhere in a series loop stops all the current", "Yes. It must come before the resistor", "Yes. It must come after the LED"],
  "voltage-divider": ["3 V", "6 V", "4.5 V", "1.5 V"],
  "transistor-switch": ["The base current would be huge and destroy the transistor", "The transistor would never turn on", "The LED would only reach half brightness"],
  "rc-timing": ["1 second", "0.1 second", "10 seconds", "1000 seconds"],
  "timer-555": ["Bigger", "Smaller", "It makes no difference"],
  "logic-gates": ["XOR", "AND", "OR", "NAND"],
  "sr-latch": ["Whichever button was pressed last", "It is always 0", "It is always 1", "It changes at random"],
  "binary-counter": ["10", "6", "12", "82"],
  "seven-segment": ["Segment g, the middle bar", "Segment a, the top bar", "Segment d, the bottom bar", "Segment f, top left"],
  "arduino-traffic-light": ["Change show(RED, 3000) to show(RED, 5000)", "Change show(RED, 3000) to show(RED, 5)", "Add a second red LED", "Swap the 220 Ω resistor for a larger one"],
};

/* Calculators. in: [key, label, unit, default, scale to base units].
   out(v) returns [label, value, unit] rows; values are in base units. */
(function () {
  const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
  // nearest common resistor at or above r, so the current never exceeds the target
  const stdUp = (r) => {
    if (!(r > 0)) return NaN;
    const dec = Math.pow(10, Math.floor(Math.log10(r)) - 1);
    for (const e of E12) if (e * dec >= r * 0.999) return e * dec;
    return 100 * dec;
  };
  window.CALCS = {
    "led-resistor": {
      title: "Pick the resistor",
      in: [["vs", "Supply voltage", "V", 9, 1], ["vf", "LED voltage", "V", 2, 1], ["i", "Target current", "mA", 15, 1e-3]],
      out: (v) => {
        const r = (v.vs - v.vf) / v.i, s = stdUp(r);
        return [["Exact resistor", r, "Ω"], ["Nearest common value", s, "Ω"], ["Current with that value", (v.vs - v.vf) / s, "A"], ["Heat in the resistor", Math.pow(v.vs - v.vf, 2) / s, "W"]];
      },
    },
    "series-parallel": {
      title: "Combine two resistors",
      in: [["r1", "R1", "Ω", 470, 1], ["r2", "R2", "Ω", 470, 1]],
      out: (v) => [["In series", v.r1 + v.r2, "Ω"], ["In parallel", (v.r1 * v.r2) / (v.r1 + v.r2), "Ω"]],
    },
    "voltage-divider": {
      title: "Work out the divider",
      in: [["vin", "Vin", "V", 9, 1], ["r1", "R1", "kΩ", 10, 1e3], ["r2", "R2", "kΩ", 10, 1e3]],
      out: (v) => [["Vout", (v.vin * v.r2) / (v.r1 + v.r2), "V"], ["Current through the divider", v.vin / (v.r1 + v.r2), "A"]],
    },
    "rc-timing": {
      title: "Find the time constant",
      in: [["r", "R", "kΩ", 1, 1e3], ["c", "C", "µF", 1000, 1e-6], ["vs", "Supply voltage", "V", 9, 1]],
      out: (v) => [["Time constant τ", v.r * v.c, "s"], ["Voltage after one τ", v.vs * (1 - Math.exp(-1)), "V"], ["Time to fill (about 5τ)", 5 * v.r * v.c, "s"]],
    },
    "timer-555": {
      title: "Set the blink rate",
      in: [["r1", "R1", "kΩ", 10, 1e3], ["r2", "R2", "kΩ", 47, 1e3], ["c", "C1", "µF", 10, 1e-6]],
      out: (v) => {
        const hi = 0.693 * (v.r1 + v.r2) * v.c, lo = 0.693 * v.r2 * v.c;
        return [["Frequency", 1.44 / ((v.r1 + 2 * v.r2) * v.c), "Hz"], ["LED on for", hi, "s"], ["LED off for", lo, "s"], ["On for this share of the time", (100 * hi) / (hi + lo), "%"]];
      },
    },
    "rc-lowpass": {
      title: "Find the cut-off",
      in: [["r", "R", "kΩ", 1.6, 1e3], ["c", "C", "µF", 0.1, 1e-6]],
      out: (v) => [["Cut-off frequency", 1 / (2 * Math.PI * v.r * v.c), "Hz"], ["Time constant", v.r * v.c, "s"]],
    },
    "rlc-resonance": {
      title: "Find the resonance",
      in: [["l", "L", "mH", 100, 1e-3], ["c", "C", "µF", 0.01, 1e-6], ["r", "R", "kΩ", 1, 1e3]],
      out: (v) => {
        const f0 = 1 / (2 * Math.PI * Math.sqrt(v.l * v.c)), q = Math.sqrt(v.l / v.c) / v.r;
        return [["Resonant frequency", f0, "Hz"], ["Q", q, ""], ["Bandwidth", f0 / q, "Hz"]];
      },
    },
    "opamp-noninverting": {
      title: "Set the gain",
      in: [["rf", "Rf", "kΩ", 10, 1e3], ["r1", "R1", "kΩ", 10, 1e3], ["vin", "Vin", "V", 3, 1]],
      out: (v) => {
        const g = 1 + v.rf / v.r1, vo = g * v.vin;
        return [["Gain", g, ""], ["Vout", Math.min(vo, 10), "V", vo > 10 ? "clipped: a 741 on 12 V cannot go above about 10 V" : ""]];
      },
    },
    "arduino-analog": {
      title: "From volts to numbers",
      in: [["v", "Voltage on A0", "V", 2.5, 1]],
      out: (v) => {
        const x = Math.max(0, Math.min(5, v.v)), n = Math.round((x / 5) * 1023);
        return [["analogRead() returns", n, "", "whole number, 0 to 1023"], ["analogWrite() value", Math.floor(n / 4), "", "0 to 255"], ["LED on for this share of the time", (Math.floor(n / 4) / 255) * 100, "%"]];
      },
    },
  };
})();
