/* Diodes and transistors. Loaded after projects.js. */
window.PROJECTS.push(
  /* ───────────────────────── DIODES ───────────────────────── */
  {
    id: "diode-curve",
    unit: "diode",
    classes: ["EE 251"],
    title: "The diode curve",
    level: "Intermediate",
    topic: "Diodes",
    time: "35 min",
    summary: "Measure how a diode's current depends on its voltage and build a simple model from your own data.",
    learn: [
      "Why a diode is non-linear: Ohm's law does not describe it",
      "The turn-on voltage and what happens in reverse",
      "How to fit a piecewise-linear model to measured points",
    ],
    theory: `
      <p>A resistor's current rises in a straight line with voltage. A diode's does not. Below about 0.6 V almost nothing flows; above it the current climbs steeply while the voltage barely moves. Reverse the diode and it blocks.</p>
      <p>Because the real curve is awkward to calculate with, engineers swap it for simple models. The simplest is a <b>constant drop</b>: on means 0.7 V, off means open. A better one adds a small series resistance r<sub>f</sub> so the voltage creeps up with current. You will measure enough points to find both numbers.</p>`,
    formula: {
      eq: "I = (V<sub>S</sub> − V<sub>D</sub>) ÷ R &nbsp;·&nbsp; r<sub>f</sub> = ΔV<sub>D</sub> ÷ ΔI",
      note: "Take the slope between two points where the diode is clearly on.",
    },
    parts: ["Adjustable DC supply (0 to 5 V)", "Diode", "Resistor, 470 Ω", "Multimeter"],
    draw(s) {
      s.part("bat", 80, 60, 80, 200, "0–5 V", { side: -1 });
      s.part("res", 80, 60, 260, 60, "R 470 Ω");
      s.part("diode", 260, 60, 260, 200, "D1");
      s.wire([260, 200], [80, 200]).wire([260, 60], [330, 60]).dot([260, 60]);
      s.term(330, 60, "VD");
      s.flow(9.1, [80, 200], [80, 60], [260, 60], [260, 200], [80, 200]).amp(170, 86, "9.1 mA");
    },
    flowNote: "Shown with the supply at 5 V.",
    size: [440, 250],
    steps: [
      "Wire the supply +, the 470 Ω resistor and the diode in series, with the diode's stripe (cathode) toward the supply −.",
      "Set the supply to 0.2 V and run the simulation. Measure the voltage across the diode, V<sub>D</sub>.",
      "Work out the current from the resistor: I = (V<sub>S</sub> − V<sub>D</sub>) ÷ 470.",
      "Repeat at 0.4, 0.6, 0.8, 1, 2, 3, 4 and 5 V. Make a table of V<sub>D</sub> and I.",
      "Sketch I against V<sub>D</sub>. Mark where the current takes off: that is the turn-on voltage.",
      "Use your 3 V and 5 V rows to calculate r<sub>f</sub>.",
      "Turn the diode around, set 5 V and measure again.",
    ],
    expect: "Almost no current below about 0.5 V. From 1 V upward the diode voltage sits between roughly 0.6 and 0.75 V and the current is close to (V<sub>S</sub> − 0.7) ÷ 470, reaching about 9 mA at 5 V. Reversed, the current is zero and the diode holds the full 5 V.",
    fix: [
      "No current at any setting? The diode is backwards.",
      "V<sub>D</sub> equals the supply voltage? Same cause: a reversed diode drops everything.",
      "If your supply is fixed, use a 10 kΩ potentiometer as a divider to make the adjustable voltage.",
    ],
    next: [
      "Swap in a red LED and repeat. Its turn-on voltage is nearer 1.8 V: a different material, the same shape of curve.",
      "Double the supply from 2 V to 4 V. Does the current double? Explain why not.",
    ],
    quiz: {
      q: "Using the 0.7 V constant-drop model, what current flows from a 5 V supply through 1 kΩ and a diode?",
      a: "(5 − 0.7) ÷ 1000 = 4.3 mA.",
    },
  },

  {
    id: "rectifier",
    unit: "diode",
    classes: ["EE 251", "EE 355"],
    title: "Rectifier: AC into DC",
    level: "Intermediate",
    topic: "Diodes",
    time: "35 min",
    summary: "Chop the negative half off a sine wave, then smooth what is left into a steady voltage.",
    learn: [
      "How a diode passes only one half of an AC signal",
      "How a capacitor fills in the gaps",
      "What ripple is and what sets its size",
    ],
    theory: `
      <p>Every phone charger starts by turning AC into DC. A single diode does the first step: it conducts when the input is positive and blocks when it is negative, leaving a train of humps. That is <b>half-wave rectification</b>.</p>
      <p>A capacitor across the load charges to the peak of each hump and then supplies the load while the diode is off. The voltage sags a little between peaks. That sag is <b>ripple</b>: a bigger capacitor or a lighter load makes it smaller.</p>`,
    formula: {
      eq: "V<sub>peak</sub> ≈ V<sub>in</sub> − 0.7 V &nbsp;·&nbsp; ripple ≈ I<sub>load</sub> ÷ (f × C)",
      note: "5 V peak in, 1 kΩ load, 50 Hz and 100 µF: about 4.3 V out with roughly 0.8 V of ripple.",
    },
    parts: ["Signal generator (sine)", "Silicon diode", "Resistor, 1 kΩ", "Capacitor, 100 µF", "Oscilloscope"],
    draw(s) {
      s.part("src", 110, 60, 110, 200, "sine 5 V\n50 Hz", { side: -1 });
      s.part("diode", 110, 60, 260, 60, "D1");
      s.part("res", 260, 60, 260, 200, "RL\n1 kΩ", { side: -1 });
      s.part("cap", 370, 60, 370, 200, "C\n100 µF");
      s.wire([260, 60], [440, 60]).term(440, 60, "Vout");
      s.wire([370, 200], [110, 200]).gnd(185, 200);
      s.dot([260, 60], [370, 60], [260, 200], [185, 200]);
      s.mode("Near each peak").flow(12, [110, 200], [110, 60], [260, 60]).flow(4.3, [260, 60], [260, 200], [110, 200]).amp(270, 136, "4.3 mA", "start")
        .flow(8, [260, 60], [370, 60], [370, 200], [260, 200]).amp(315, 50, "recharge");
      s.mode("Between peaks").flow(4, [370, 200], [370, 60], [260, 60], [260, 200], [370, 200]).amp(270, 136, "about 4 mA", "start");
      s.cm = null;
    },
    size: [540, 250],
    flowNote: "The diode only conducts near each peak. The rest of the time the capacitor feeds the load.",
    steps: [
      "Connect the generator output to the diode's anode. Connect the generator ground to the − rail.",
      "Connect the diode's cathode (stripe) to the 1 kΩ load resistor, and the resistor to the − rail. Leave the capacitor out for now.",
      "Scope channel 1 on the generator, channel 2 on the load. Set a 5 V sine at 50 Hz and run.",
      "Compare the traces. Note the output peak and what happens during the negative half.",
      "Add the 100 µF capacitor across the load, + side to the diode.",
      "Measure the highest and lowest points of the output. The difference is the ripple.",
    ],
    expect: "Without the capacitor: positive humps about 4.3 V tall with flat gaps at 0 V. With it: a nearly steady voltage just over 4 V with a small sawtooth of under 1 V on top.",
    fix: [
      "Output shows negative humps instead? The diode is backwards.",
      "No smoothing? Check the capacitor goes from the output to ground, not in series.",
    ],
    next: [
      "Swap the capacitor for 10 µF, then 1000 µF. Compare the ripple with the formula.",
      "Change the load to 10 kΩ. Less current means less ripple.",
      "Research the bridge rectifier: four diodes that use both halves of the wave. Build it.",
    ],
    quiz: {
      q: "The load current doubles. What happens to the ripple?",
      a: "It roughly doubles, since the capacitor is drained twice as fast between peaks.",
    },
  },

  {
    id: "zener-regulator",
    unit: "diode",
    classes: ["EE 251", "EE 355"],
    title: "Zener voltage regulator",
    level: "Intermediate",
    topic: "Diodes",
    time: "30 min",
    summary: "Hold a steady 5.1 V from a 9 V supply, and find the load that breaks it.",
    learn: [
      "How a Zener diode conducts in reverse at a fixed voltage",
      "How the series resistor and Zener share the work",
      "Why a regulator has a maximum load",
    ],
    theory: `
      <p>An ordinary diode blocks in reverse. A <b>Zener</b> is built to break down at a precise reverse voltage and hold it. Put it across a load, feed it through a resistor, and the load sees the Zener voltage even if the supply or the load changes.</p>
      <p>The series resistor carries a fixed current. Whatever the load does not take, the Zener absorbs. If the load asks for more than the resistor can deliver, the Zener current falls to zero and regulation is lost.</p>`,
    formula: {
      eq: "I<sub>S</sub> = (9 − 5.1) ÷ 220 ≈ 17.7 mA &nbsp;·&nbsp; I<sub>Z</sub> = I<sub>S</sub> − I<sub>load</sub>",
      note: "Regulation holds while I<sub>load</sub> stays below I<sub>S</sub>: here, loads above about 290 Ω.",
    },
    parts: ["9 V battery", "Zener diode (set its voltage to 5.1 V)", "Resistor, 220 Ω", "Load resistors: 1 kΩ, 470 Ω, 220 Ω", "Multimeter"],
    draw(s) {
      s.part("bat", 80, 60, 80, 220, "9 V", { side: -1 });
      s.part("res", 80, 60, 240, 60, "RS 220 Ω");
      s.part("zener", 240, 220, 240, 60, "D1\n5.1 V");
      s.part("res", 370, 60, 370, 220, "RL\n1 kΩ");
      s.wire([240, 60], [440, 60]).term(440, 60, "Vout");
      s.wire([370, 220], [80, 220]).dot([240, 60], [370, 60], [240, 220]);
      s.flow(17.7, [240, 220], [80, 220], [80, 60], [240, 60]).amp(160, 86, "17.7 mA");
      s.flow(12.6, [240, 60], [240, 220]).amp(231, 146, "12.6 mA", "end");
      s.flow(5.1, [240, 60], [370, 60], [370, 220], [240, 220]).amp(361, 146, "5.1 mA", "end");
    },
    flowNote: "Shown with the 1 kΩ load.",
    size: [540, 270],
    steps: [
      "Connect supply + to the 220 Ω resistor.",
      "Connect the Zener from the resistor's other leg to supply −, with the stripe (cathode) on the resistor side. It is meant to be reverse-biased.",
      "Run the simulation with no load and measure the output.",
      "Add the 1 kΩ load across the Zener and measure again.",
      "Swap the load for 470 Ω, then 220 Ω, measuring each time.",
      "For each load, calculate the load current and the Zener current.",
    ],
    expect: "About 5.1 V with no load, with 1 kΩ and with 470 Ω. With 220 Ω the output drops to about 4.5 V: the Zener has run out of current and the circuit is just a voltage divider.",
    fix: [
      "Output about 0.7 V? The Zener is in forwards. Turn it around.",
      "Output 9 V? The Zener is not connected across the output.",
    ],
    next: [
      "Replace the supply with an adjustable supply and sweep it from 6 V to 12 V with the 1 kΩ load. How much does the output move?",
      "Feed the rectifier from the previous project into this regulator to make a small power supply.",
    ],
    quiz: {
      q: "With the 470 Ω load, how much current flows in the Zener?",
      a: "Load current is 5.1 ÷ 470 ≈ 10.9 mA, so the Zener carries 17.7 − 10.9 ≈ 6.8 mA.",
    },
  },

  {
    id: "diode-logic",
    unit: "diode",
    classes: ["EE 251", "CPE 271"],
    title: "Diode logic and the assume-and-check method",
    level: "Intermediate",
    topic: "Diodes",
    time: "40 min",
    summary: "Build OR and AND gates from diodes and resistors, and learn the method for solving circuits with several diodes.",
    learn: [
      "How to solve multi-diode circuits: guess each diode's state, then check",
      "How two diodes and a resistor make a logic gate",
      "Why diode logic loses voltage at every stage",
    ],
    theory: `
      <p>With more than one diode you cannot tell at a glance which are on. The method is <b>assume and check</b>. Guess a state for each diode. Replace on diodes with a 0.7 V drop and off diodes with an open circuit. Solve. Then check: every on diode must carry forward current, and every off diode must have less than 0.7 V across it. If a check fails, change that guess and try again.</p>
      <p>In the <b>OR</b> gate, any HIGH input turns its diode on and lifts the output. In the <b>AND</b> gate, any LOW input turns its diode on and drags the output down. Neither output reaches the full rail, which is why real logic uses transistors.</p>`,
    formula: {
      eq: "OR: Y ≈ V<sub>high</sub> − 0.7 V &nbsp;·&nbsp; AND: Y ≈ V<sub>low</sub> + 0.7 V",
      note: "With 5 V logic: an OR output of about 4.3 V for HIGH, an AND output of about 0.7 V for LOW.",
    },
    parts: ["5 V supply (9 V battery and a 5 V regulator)", "Silicon diode × 4", "Resistor, 1 kΩ × 2", "Slide switch × 2 (or jumper wires)", "Multimeter"],
    draw(s) {
      s.text(150, 28, "OR", "middle", "rail");
      s.part("diode", 70, 70, 210, 70, "D1");
      s.part("diode", 70, 150, 210, 150, "D2", { side: -1 });
      s.term(70, 70, "A", "end").term(70, 150, "B", "end");
      s.wire([210, 70], [210, 150]);
      s.part("res", 210, 150, 210, 240, "1 kΩ").gnd(210, 240);
      s.wire([210, 110], [258, 110]).term(258, 110, "Y").dot([210, 110], [210, 150]);
      s.text(440, 28, "AND", "middle", "rail");
      s.vcc(500, 60);
      s.part("res", 500, 60, 500, 130, "1 kΩ");
      s.part("diode", 500, 130, 360, 130, "D3");
      s.part("diode", 500, 210, 360, 210, "D4", { side: -1 });
      s.term(360, 130, "A", "end").term(360, 210, "B", "end");
      s.wire([500, 130], [500, 210]);
      s.wire([500, 170], [548, 170]).term(548, 170, "Y").dot([500, 130], [500, 170]);
      s.flow(4.3, [70, 70], [210, 70], [210, 240]).amp(140, 92, "4.3 mA");
      s.flow(4.3, [500, 60], [500, 130], [360, 130]).amp(430, 152, "4.3 mA");
    },
    size: [610, 280],
    flowNote: "Shown with A high and B low on the OR gate, and A low and B high on the AND gate.",
    steps: [
      "OR gate: connect two diodes with their cathodes (stripes) joined. From that junction, a 1 kΩ resistor goes to ground. The junction is the output Y.",
      "Touch each anode to +5 V for a 1 or ground for a 0. Run the simulation and measure Y for all four input combinations.",
      "Before checking the 1-and-1 row, predict it with assume-and-check: are both diodes on?",
      "AND gate: connect two diodes with their anodes joined. From that junction, a 1 kΩ resistor goes up to +5 V. The junction is Y.",
      "Drive each cathode with +5 V or ground and measure Y for all four combinations.",
      "Chain them: feed the OR output into one AND input and see how the levels degrade.",
    ],
    expect: "OR: 0 V only when both inputs are 0, about 4.3 V otherwise. AND: 5 V only when both inputs are 1, about 0.7 V otherwise.",
    fix: [
      "OR output always 0? The diodes are backwards: stripes must face the output.",
      "AND output always 5 V? Its diode stripes must face the inputs.",
      "An input left unconnected behaves as 0 for the OR gate and 1 for the AND gate. Always tie inputs to a rail when testing.",
    ],
    next: [
      "Put an LED and 1 kΩ on each output so you can see the logic.",
      "Set the OR inputs to 5 V and 3 V. Use assume-and-check to predict which diode is on and what Y is, then measure.",
    ],
    quiz: {
      q: "In the OR gate with A = 5 V and B = 0 V, what are the states of D1 and D2?",
      a: "D1 is on (Y = 4.3 V). D2 is off: it has 0 V on its anode and 4.3 V on its cathode, so it is reverse-biased.",
    },
    refs: ["CPE 271 treats gates as ideal symbols. This project shows the simplest physical version of two of them."],
  },

  /* ───────────────────────── TRANSISTORS ───────────────────────── */
  {
    id: "bjt-regions",
    unit: "transistor",
    classes: ["EE 251", "EE 355"],
    title: "BJT: cutoff, active and saturation",
    level: "Intermediate",
    topic: "Transistors",
    time: "40 min",
    summary: "Sweep the base current of an NPN transistor and watch it move through its three operating regions.",
    learn: [
      "How to recognise cutoff, active and saturation from measurements",
      "How to find the current gain β",
      "Why a switch should be driven well into saturation",
    ],
    theory: `
      <p>The switch project used a transistor fully off or fully on. Between those lies the <b>active region</b>, where the collector current is a fixed multiple of the base current: I<sub>C</sub> = β × I<sub>B</sub>. That is the region amplifiers use.</p>
      <p>Raise the base current far enough and the collector resistor cannot supply any more current. The collector voltage bottoms out near 0.2 V and the transistor is <b>saturated</b>. With no base current it is in <b>cutoff</b> and the collector sits at the supply voltage.</p>`,
    formula: {
      eq: "I<sub>B</sub> = (V<sub>in</sub> − V<sub>BE</sub>) ÷ R<sub>B</sub> &nbsp;·&nbsp; I<sub>C</sub> = (9 − V<sub>C</sub>) ÷ R<sub>C</sub> &nbsp;·&nbsp; β = I<sub>C</sub> ÷ I<sub>B</sub>",
      note: "β is only meaningful in the active region.",
    },
    parts: ["9 V battery", "NPN transistor", "Resistor, 47 kΩ (base)", "Resistor, 1 kΩ (collector)", "Potentiometer, 10 kΩ", "Multimeter"],
    draw(s) {
      s.vcc(120, 100, "+9 V");
      s.part("pot", 120, 100, 120, 260, "10 kΩ\npot", { side: -1 }).gnd(120, 260);
      const w = s.wiper(120, 180, 1, 0);
      s.wire(w, [170, 180]);
      s.part("res", 170, 180, 310, 180, "RB 47 kΩ");
      const q = s.npn(340, 180, "Q1");
      s.vcc(350, 50, "+9 V");
      s.part("res", 350, 50, 350, 150, "RC\n1 kΩ");
      s.gnd(350, 210);
      s.wire([350, 150], [420, 150]).term(420, 150, "VC").dot([350, 150]);
      s.text(160, 166, "Vin", "middle", "rail");
      s.flow(0.05, w, q.B).amp(240, 202, "0.05 mA");
      s.flow(4.9, [350, 50], q.C, q.E).amp(342, 96, "4.9 mA", "end");
    },
    size: [500, 300],
    flowNote: "Shown with Vin = 3 V and a gain of 100: the collector current is 100 times the base current.",
    steps: [
      "Place the transistor. Emitter to ground; collector through 1 kΩ to +9 V.",
      "Wire the potentiometer across the supply and connect its wiper through the 47 kΩ resistor to the base.",
      "Run the simulation with the pot at zero. Measure V<sub>in</sub> (the wiper), V<sub>BE</sub> and V<sub>C</sub>.",
      "Raise V<sub>in</sub> in steps of about 0.5 V up to 3 V, then in 1 V steps to 9 V. Record the same three voltages each time.",
      "For each row calculate I<sub>B</sub>, I<sub>C</sub> and their ratio.",
      "Label each row cutoff, active or saturation.",
    ],
    expect: "Below about 0.6 V in: no current, V<sub>C</sub> = 9 V (cutoff). Then V<sub>C</sub> falls steadily as the input rises and I<sub>C</sub> ÷ I<sub>B</sub> stays roughly constant (active). Finally V<sub>C</sub> flattens near 0.1 to 0.2 V and the ratio starts to fall (saturation).",
    fix: [
      "V<sub>C</sub> never moves from 9 V? Check the emitter is grounded and the base resistor reaches the base leg.",
      "Never saturates? Your transistor model has a low β. Try a 22 kΩ base resistor.",
    ],
    next: [
      "Swap R<sub>C</sub> for 4.7 kΩ. Saturation arrives at a much lower base current. Why?",
      "Design a base resistor that puts a 10 mA LED load firmly in saturation from a 5 V signal, using I<sub>C</sub> ÷ I<sub>B</sub> = 20.",
    ],
    quiz: {
      q: "You measure I<sub>B</sub> = 40 µA and I<sub>C</sub> = 6 mA with V<sub>C</sub> = 3 V. Which region, and what is β?",
      a: "Active (V<sub>C</sub> is well above 0.2 V). β = 6 mA ÷ 40 µA = 150.",
    },
  },

  {
    id: "ce-amplifier",
    unit: "transistor",
    classes: ["EE 355"],
    title: "Common-emitter amplifier",
    level: "Advanced",
    topic: "Transistors",
    time: "45 min",
    summary: "Bias a transistor in the middle of its active region and use it to amplify a small sine wave.",
    learn: [
      "Why an amplifier needs a DC bias point",
      "How a voltage divider and emitter resistor set a stable bias",
      "How R<sub>C</sub> ÷ R<sub>E</sub> sets the gain",
    ],
    theory: `
      <p>To amplify, the transistor must sit in the active region with room to swing both ways. R1 and R2 hold the base at a fixed voltage. The emitter follows 0.7 V below it, and that voltage across R<sub>E</sub> fixes the current, almost regardless of β.</p>
      <p>A small signal coupled in through C1 wiggles the base. The emitter follows, the current changes by ΔV ÷ R<sub>E</sub>, and that same current change through R<sub>C</sub> gives a larger, inverted voltage at the collector.</p>`,
    formula: {
      eq: "V<sub>B</sub> ≈ 9 × 10 ÷ 57 ≈ 1.6 V &nbsp;·&nbsp; I<sub>C</sub> ≈ (V<sub>B</sub> − 0.7) ÷ R<sub>E</sub> ≈ 1.9 mA &nbsp;·&nbsp; Gain ≈ −R<sub>C</sub> ÷ R<sub>E</sub> ≈ −4.7",
      note: "The collector should rest near 4.9 V, about the middle of the supply.",
    },
    parts: ["9 V battery", "NPN transistor", "Resistors: 47 kΩ, 10 kΩ, 2.2 kΩ, 470 Ω", "Capacitor, 1 µF", "Signal generator", "Oscilloscope"],
    draw(s) {
      s.wire([250, 50], [350, 50]).vcc(300, 50, "+9 V").dot([300, 50]);
      s.part("res", 250, 50, 250, 190, "R1\n47 kΩ", { side: -1 });
      s.part("res", 250, 190, 250, 300, "R2\n10 kΩ", { side: -1 }).gnd(250, 300);
      s.part("res", 350, 50, 350, 160, "RC\n2.2 kΩ");
      const q = s.npn(340, 190, "Q1");
      s.part("res", 350, 220, 350, 300, "RE\n470 Ω").gnd(350, 300);
      s.wire([250, 190], q.B).dot([250, 190]);
      s.part("src", 100, 190, 100, 300, "sine\n100 mV", { side: -1 }).gnd(100, 300);
      s.part("cap", 100, 190, 250, 190, "C1 1 µF");
      s.wire([350, 160], [420, 160]).term(420, 160, "Vout").dot([350, 160]);
      s.flow(0.16, [250, 50], [250, 300]).amp(258, 136, "0.16 mA", "start");
      s.flow(1.9, [350, 50], [350, 300]).amp(342, 96, "1.9 mA", "end");
    },
    size: [520, 340],
    flowNote: "These are the steady bias currents. The signal is a small ripple on top of them.",
    steps: [
      "Build the bias network: R1 (47 kΩ) from +9 V to the base, R2 (10 kΩ) from the base to ground.",
      "Add R<sub>C</sub> (2.2 kΩ) from +9 V to the collector and R<sub>E</sub> (470 Ω) from the emitter to ground.",
      "Run the simulation with no signal. Measure the base, emitter and collector voltages and compare them with the calculated bias.",
      "Connect the signal generator through the 1 µF capacitor to the base. Set a 100 mV sine at 1 kHz.",
      "Scope channel 1 on the generator, channel 2 on the collector. Measure both peak-to-peak sizes and divide.",
      "Note that the output is upside down compared with the input.",
    ],
    expect: "At rest: base about 1.5 V, emitter about 0.85 V, collector about 5 V. With the signal: the collector swings about 4.5 times the input, inverted, riding on the 5 V resting level.",
    fix: [
      "Collector stuck at 9 V? The transistor is off: check R1 and the base connection.",
      "CRUMB reports a short circuit with the signal generator connected? Two sources are fighting. Check the generator and the battery are not wired directly across each other.",
      "Collector stuck near the emitter voltage? R2 is missing, so the transistor is saturated.",
      "Output looks flattened on one side? The input is too large. Reduce it.",
    ],
    next: [
      "Put a 100 µF capacitor across R<sub>E</sub>. The DC bias is unchanged but the gain jumps. Reduce the input to 5 mV and measure it.",
      "Raise the input until the output clips. Which side clips first, and why?",
    ],
    quiz: {
      q: "You want a gain of about −10 and keep R<sub>E</sub> = 470 Ω. What R<sub>C</sub> do you choose?",
      a: "About 4.7 kΩ. You would then need to re-check that the collector still rests near mid-supply.",
    },
  },

  {
    id: "nmos-switch",
    unit: "transistor",
    classes: ["EE 251"],
    title: "MOSFET switch and threshold voltage",
    level: "Intermediate",
    topic: "Transistors",
    time: "35 min",
    summary: "Control an LED with a voltage alone and find the gate voltage where a MOSFET wakes up.",
    learn: [
      "How a MOSFET differs from a BJT: it is controlled by voltage, not current",
      "What the threshold voltage is and how to measure it",
      "How to estimate the on-resistance of a switch",
    ],
    theory: `
      <p>A BJT needs base current to conduct. A <b>MOSFET</b> gate is insulated: it draws no current at all. What matters is the voltage between gate and source. Below the <b>threshold voltage</b> the channel does not exist and the transistor is off. Above it, a channel forms between drain and source and current can flow.</p>
      <p>Driven well above threshold, the channel looks like a small resistor, R<sub>on</sub>. That is how nearly every modern digital and power circuit switches things.</p>`,
    formula: {
      eq: "Off: V<sub>GS</sub> &lt; V<sub>T</sub> &nbsp;·&nbsp; On: R<sub>on</sub> ≈ V<sub>DS</sub> ÷ I<sub>D</sub>",
      note: "For small N-channel MOSFETs, V<sub>T</sub> is typically between 1 and 3 V.",
    },
    parts: ["5 V supply (9 V battery and a 5 V regulator)", "N-channel MOSFET", "LED", "Resistor, 220 Ω", "Potentiometer, 10 kΩ", "Multimeter"],
    draw(s) {
      s.vcc(140, 120);
      s.part("pot", 140, 120, 140, 280, "10 kΩ\npot", { side: -1 }).gnd(140, 280);
      const w = s.wiper(140, 200, 1, 0);
      const m = s.mos("n", 330, 200, "M1");
      s.wire(w, m.G);
      s.text(235, 188, "VGS", "middle", "rail");
      s.vcc(340, 40);
      s.part("res", 340, 40, 340, 110, "220 Ω");
      s.part("led", 340, 110, 340, 170, "", { color: RED });
      s.gnd(340, 230);
      s.flow(13, [340, 40], [340, 230]).amp(331, 84, "13 mA", "end");
    },
    flowNote: "Shown with the gate at 5 V. No current flows in the gate.",
    size: [470, 320],
    steps: [
      "Place the MOSFET. Source to ground.",
      "Wire +5 V → 220 Ω → LED → drain.",
      "Wire the potentiometer across the supply and connect its wiper to the gate.",
      "Run the simulation with the pot at zero, then raise the gate voltage slowly.",
      "Note the gate voltage at which the LED first glows. That is close to the threshold voltage.",
      "Turn the gate up to 5 V. Measure the drain-to-source voltage and the LED current, and calculate R<sub>on</sub>.",
      "Switch on the current view and look at the gate wire.",
    ],
    expect: "The LED is dark at low gate voltages, begins to glow somewhere around 2 V and is fully bright well before 5 V. Fully on, the drain sits a few tens of millivolts above ground. The gate current reads zero.",
    fix: [
      "LED always on? Drain and source are swapped, or the gate is not connected to the pot.",
      "LED never lights? Check the LED direction and that the source is grounded.",
    ],
    next: [
      "Disconnect the gate and leave it floating. In real hardware the LED may flicker when you move your hand near. Add a 100 kΩ resistor from gate to ground to fix it.",
      "Probe the drain while switching the gate between 0 V and 5 V. High in gives low out: you have built an inverter.",
    ],
    quiz: {
      q: "With the gate at 5 V you measure V<sub>DS</sub> = 40 mV and I<sub>D</sub> = 13 mA. What is R<sub>on</sub>?",
      a: "0.04 ÷ 0.013 ≈ 3 Ω.",
    },
  },

  {
    id: "nmos-inverter",
    unit: "transistor",
    classes: ["EE 251", "CPE 271"],
    title: "NMOS inverter and its transfer curve",
    level: "Intermediate",
    topic: "Logic families",
    time: "40 min",
    summary: "Turn one MOSFET and one resistor into a NOT gate, and plot exactly how its output follows its input.",
    learn: [
      "How a transistor and a pull-up resistor make an inverter",
      "How to read a voltage transfer curve",
      "Why this simple gate wastes power when its output is LOW",
    ],
    theory: `
      <p>Take the output from the drain instead of looking at an LED. With the transistor off, the resistor pulls the output up to the supply: a logic 1. With the transistor on, it pulls the output down close to ground: a logic 0. The output is the opposite of the input.</p>
      <p>Plotting V<sub>out</sub> against V<sub>in</sub> gives the <b>voltage transfer curve</b>. A good logic gate has a flat top, a flat bottom and a steep drop between them, so that slightly wrong inputs still give clean outputs.</p>`,
    formula: {
      eq: "V<sub>out</sub> = V<sub>DD</sub> − I<sub>D</sub> × R<sub>D</sub>",
      note: "Output LOW is never quite 0 V: it is the divider formed by R<sub>on</sub> and R<sub>D</sub>.",
    },
    parts: ["5 V supply (9 V battery and a 5 V regulator)", "N-channel MOSFET", "Resistor, 2.2 kΩ", "Potentiometer, 10 kΩ", "Scope"],
    draw(s) {
      s.vcc(140, 100);
      s.part("pot", 140, 100, 140, 260, "10 kΩ\npot", { side: -1 }).gnd(140, 260);
      const w = s.wiper(140, 180, 1, 0);
      const m = s.mos("n", 330, 180, "M1");
      s.wire(w, m.G);
      s.text(235, 168, "Vin", "middle", "rail");
      s.vcc(340, 40);
      s.part("res", 340, 40, 340, 150, "RD\n2.2 kΩ");
      s.gnd(340, 210);
      s.wire([340, 150], [410, 150]).term(410, 150, "Vout").dot([340, 150]);
      s.flow(2.3, [340, 40], m.D, m.S).amp(332, 96, "2.3 mA", "end");
    },
    size: [500, 300],
    flowNote: "Shown with Vin high: the transistor is on and pulls Vout low. No current flows into the gate.",
    steps: [
      "Place the MOSFET with its source on ground.",
      "Connect the 2.2 kΩ resistor from +5 V to the drain. The drain is the output.",
      "Wire the potentiometer across the supply with its wiper on the gate.",
      "Run the simulation. Set the input to 0 V and to 5 V and confirm the output is the opposite.",
      "Now sweep: step the input from 0 to 5 V in 0.5 V steps, with extra points where the output is changing quickly. Record V<sub>in</sub> and V<sub>out</sub>.",
      "Plot the curve. Mark the input voltage where V<sub>out</sub> = V<sub>in</sub>: the switching point.",
    ],
    expect: "The output stays at 5 V until the input passes the threshold, then drops steeply and levels out close to 0 V. With the input HIGH, about 2.3 mA flows through the resistor continuously.",
    fix: [
      "Output stuck at 5 V? The gate is not reaching the pot wiper, or the source is not grounded.",
      "Output stuck near 0 V? Drain and source may be swapped.",
    ],
    next: [
      "Change R<sub>D</sub> to 10 kΩ and re-plot. The drop gets steeper and the LOW level gets lower, but the gate becomes slower to pull up in real life.",
      "Add a second MOSFET in parallel with the first, with its own input. Either input HIGH pulls the output LOW: a NOR gate.",
    ],
    quiz: {
      q: "Why does this inverter draw current all the time its output is LOW?",
      a: "The transistor is on, so current flows from the supply through R<sub>D</sub> and the transistor to ground.",
    },
  },

  {
    id: "cmos-inverter",
    unit: "transistor",
    classes: ["EE 251", "CPE 271"],
    title: "CMOS inverter",
    level: "Advanced",
    topic: "Logic families",
    time: "40 min",
    summary: "Replace the resistor with a second, complementary transistor and get an inverter that uses almost no power at rest.",
    learn: [
      "How PMOS and NMOS transistors work as a complementary pair",
      "Why CMOS outputs reach both rails",
      "Where a CMOS gate does and does not draw current",
    ],
    theory: `
      <p>A <b>PMOS</b> transistor is the mirror image of an NMOS: it turns on when its gate is <i>low</i> compared with its source. Stack a PMOS on top of an NMOS, tie the gates together, and exactly one of them is on for any valid logic input.</p>
      <p>Input LOW: the PMOS connects the output to the supply. Input HIGH: the NMOS connects it to ground. There is never a path from supply to ground except for a brief moment mid-transition. That is why chips with billions of gates do not melt, and why this is the circuit inside nearly every digital chip.</p>`,
    formula: {
      eq: "Switching point ≈ V<sub>DD</sub> ÷ 2 (for matched transistors)",
      note: "Supply current peaks at the switching point and is close to zero either side.",
    },
    parts: ["5 V supply (9 V battery and a 5 V regulator)", "N-channel MOSFET", "P-channel MOSFET", "Potentiometer, 10 kΩ", "Multimeter"],
    draw(s) {
      s.vcc(330, 40);
      const p = s.mos("p", 320, 90, "PMOS");
      const n = s.mos("n", 320, 190, "NMOS");
      s.wire([330, 40], p.S).wire(p.D, n.D).gnd(330, 220);
      s.wire(p.G, [260, 90], [260, 190], n.G);
      s.wire([190, 140], [260, 140]).term(190, 140, "Vin", "end").dot([260, 140]);
      s.wire([330, 140], [410, 140]).term(410, 140, "Vout").dot([330, 140]);
    },
    size: [500, 260],
    steps: [
      "Place the PMOS with its source on +5 V and the NMOS with its source on ground.",
      "Join the two drains. That junction is the output.",
      "Join the two gates. That junction is the input.",
      "Drive the input from a potentiometer wired across the supply.",
      "Run the simulation. Sweep the input from 0 to 5 V in 0.5 V steps, with extra points near 2.5 V. Record V<sub>out</sub>.",
      "Switch on the current view and repeat the sweep, watching the wire from +5 V to the PMOS.",
      "Plot both curves against V<sub>in</sub>.",
    ],
    expect: "The output sits at exactly 5 V for low inputs and exactly 0 V for high inputs, with a very steep drop near the middle. Supply current is zero at both ends and shows a single peak during the drop.",
    fix: [
      "Output stuck at one rail? Check the PMOS source is on +5 V and the NMOS source on ground, not the other way round.",
      "Large current at all inputs? The two transistors are the same type, or one is wired drain-for-source.",
      "Both transistors must be set up as their own type: check you picked the P-channel part for the top one.",
    ],
    next: [
      "Compare this curve with the NMOS inverter's. List three ways it is better.",
      "From your curve, read off the highest input still treated as LOW and the lowest still treated as HIGH. The gaps to the output levels are the noise margins.",
    ],
    quiz: {
      q: "With the input held at 0 V, which transistor is on and how much supply current flows?",
      a: "The PMOS is on, the NMOS is off, and no current flows because there is no path to ground.",
    },
  },

  {
    id: "cmos-nand",
    unit: "transistor",
    classes: ["EE 251", "CPE 271"],
    title: "Build a NAND gate from four transistors",
    level: "Advanced",
    topic: "Logic families",
    time: "45 min",
    summary: "See what is really inside a logic chip by wiring a CMOS NAND gate one transistor at a time.",
    learn: [
      "How series and parallel transistors implement AND and OR conditions",
      "Why the pull-up network is the mirror image of the pull-down network",
      "How any logic function becomes a transistor circuit",
    ],
    theory: `
      <p>A CMOS gate has two halves. The <b>pull-down network</b> of NMOS transistors connects the output to ground when the output should be 0. The <b>pull-up network</b> of PMOS transistors connects it to the supply when the output should be 1. The two are always opposites, so exactly one conducts.</p>
      <p>For NAND, the output is 0 only when A <i>and</i> B are both 1: two NMOS in <b>series</b>. It is 1 whenever A <i>or</i> B is 0: two PMOS in <b>parallel</b>. Series below becomes parallel above, every time.</p>`,
    formula: {
      eq: "Y = NOT (A AND B)",
      note: "Swap series and parallel in both halves and the same four transistors make a NOR gate.",
    },
    parts: ["5 V supply (9 V battery and a 5 V regulator)", "N-channel MOSFET × 2", "P-channel MOSFET × 2", "Slide switch × 2 with 10 kΩ pull-downs", "LED and 470 Ω resistor"],
    draw(s) {
      s.wire([260, 60], [260, 50], [410, 50], [410, 60]).vcc(335, 50).dot([335, 50]);
      s.mos("p", 250, 90);
      s.mos("p", 400, 90);
      s.term(220, 90, "A", "end").term(370, 90, "B", "end");
      s.wire([260, 120], [260, 140], [410, 140], [410, 120]);
      s.wire([330, 140], [330, 160]);
      s.mos("n", 320, 190);
      s.mos("n", 320, 250);
      s.term(290, 190, "A", "end").term(290, 250, "B", "end");
      s.gnd(330, 280);
      s.wire([410, 140], [470, 140]).term(470, 140, "Y").dot([330, 140], [410, 140]);
      s.text(470, 96, "PMOS in\nparallel", "start", "note");
      s.text(390, 216, "NMOS in\nseries", "start", "note");
    },
    size: [560, 320],
    steps: [
      "Pull-down: place two NMOS transistors in series. The lower one's source goes to ground; the upper one's drain is the output Y.",
      "Pull-up: place two PMOS transistors side by side. Both sources go to +5 V; both drains go to Y.",
      "Input A drives the gate of one PMOS and one NMOS. Input B drives the other pair.",
      "Make each input from a slide switch to +5 V with a 10 kΩ pull-down resistor to ground.",
      "Put an LED and 470 Ω resistor from Y to ground.",
      "Run the simulation and fill in the truth table for all four input combinations.",
    ],
    expect: "The LED is on for inputs 00, 01 and 10, and off only for 11. The output levels are the full 5 V and 0 V.",
    fix: [
      "Output wrong for just one row? One gate wire is on the wrong input. Each input must reach exactly one PMOS and one NMOS.",
      "Output dim or in between? A transistor is in backwards, so both networks are partly on.",
    ],
    next: [
      "Rewire as a NOR gate: PMOS in series, NMOS in parallel. Check its truth table.",
      "Add a CMOS inverter on the output to turn NAND into AND. Count the transistors: this is why chip designers prefer NAND.",
    ],
    quiz: {
      q: "How would you build a three-input NAND?",
      a: "Three NMOS in series for the pull-down and three PMOS in parallel for the pull-up: six transistors.",
    },
    refs: ["CPE 271 builds everything from gates like this one. The logic gates project in the next unit uses the packaged version."],
  }
);
