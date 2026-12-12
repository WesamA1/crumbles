/* Signals, extra DC projects, op-amps and AC. Loaded after projects.js. */
window.PROJECTS.push(
  /* ───────────────────────── SIGNALS ───────────────────────── */
  {
    id: "what-is-a-signal",
    unit: "signals",
    classes: [],
    title: "What is a signal?",
    level: "Beginner",
    topic: "Signals",
    time: "20 min",
    summary: "Make a signal with your own finger, then meet the sine and square wave on the scope.",
    learn: [
      "A signal is a voltage that changes over time to carry information",
      "How to read amplitude, period and frequency from a scope trace",
      "The difference between DC and a changing (AC) signal",
    ],
    theory: `
      <p>A battery gives a steady voltage. That is <b>DC</b>: useful for power, but it tells you nothing, because it never changes. A <b>signal</b> is a voltage that changes over time, and the pattern of change is the information. Your voice in a microphone wire, a button press, the clock inside a computer: all are signals.</p>
      <p>Three numbers describe a repeating signal. <b>Amplitude</b> is how high it swings, in volts. <b>Period</b> (T) is how long one full cycle takes, in seconds. <b>Frequency</b> (f) is how many cycles fit in one second, in hertz. The oscilloscope draws voltage up the screen and time across it, so you can read all three directly.</p>`,
    formula: {
      eq: "f = 1 ÷ T",
      note: "A cycle that takes 10 ms repeats 100 times a second: 100 Hz.",
    },
    parts: ["9 V supply (battery, or DC supply set to 9 V)", "Tactile push-button", "Resistor, 1 kΩ × 2", "Signal generator", "Oscilloscope"],
    draw(s) {
      s.text(150, 28, "YOUR OWN SIGNAL", "middle", "rail");
      s.part("bat", 50, 60, 50, 200, "9 V", { side: -1 });
      s.part("btn", 50, 60, 220, 60, "S1");
      s.part("res", 220, 60, 220, 200, "1 kΩ", { side: -1 });
      s.wire([220, 200], [50, 200]).wire([220, 60], [262, 60]).dot([220, 60]);
      s.term(262, 60, "CH1");
      s.text(490, 28, "A GENERATED SIGNAL", "middle", "rail");
      s.part("src", 400, 60, 400, 200, "generator", { side: -1 });
      s.wire([400, 60], [540, 60]);
      s.part("res", 540, 60, 540, 200, "1 kΩ", { side: -1 });
      s.wire([540, 200], [400, 200]).wire([540, 60], [582, 60]).dot([540, 60]);
      s.term(582, 60, "CH2");
    },
    size: [650, 240],
    steps: [
      "Build the left circuit: supply + → push-button → 1 kΩ resistor → supply −.",
      "Open the scope and probe the top of the resistor on channel 1. Set the time base to about 1 s per division.",
      "Run the simulation. Tap the button in a rhythm and watch the trace jump between 0 V and 9 V. You are sending a signal.",
      "Build the right circuit: a signal generator across a second 1 kΩ resistor. Probe it on channel 2.",
      "Set the generator to a sine wave, 1 Hz, 5 V amplitude. Watch the smooth wave, then change it to 2 Hz and see the period halve.",
      "Switch the generator to a square wave and compare it with the button signal you made by hand.",
      "Raise the frequency to 100 Hz and shorten the time base until you can see individual cycles again. Measure the period from the grid.",
    ],
    expect: "The button gives flat steps between 0 V and 9 V whenever you press. The generator gives a repeating wave whose height matches the amplitude you set and whose period is 1 ÷ frequency.",
    fix: [
      "Flat line on the scope? Check the probe is on the top of the resistor, not on the ground side.",
      "Trace is a solid block? The time base is too slow for the frequency. Shorten the time per division.",
    ],
    next: [
      "Set the generator to 440 Hz. That is the note A. What is its period?",
      "Tap out your initials in Morse code with the button and have a friend read them from the scope.",
    ],
    quiz: {
      q: "One cycle of a wave spans 4 divisions with the scope set to 5 ms per division. What is the frequency?",
      a: "The period is 4 × 5 ms = 20 ms, so f = 1 ÷ 0.02 = 50 Hz.",
    },
  },

  {
    id: "analog-vs-digital",
    unit: "signals",
    classes: [],
    title: "Analog and digital signals",
    level: "Beginner",
    topic: "Signals",
    time: "20 min",
    summary: "Compare a smoothly varying voltage with one that only knows two levels, and see why both matter.",
    learn: [
      "Analog signals can take any value; digital signals take only two",
      "How a voltage level stands for a 1 or a 0",
      "How the rest of this course is organised: analog first, then digital",
    ],
    theory: `
      <p>An <b>analog</b> signal can sit at any voltage in its range, and every small change means something. A volume knob, a temperature sensor and a microphone all make analog signals. Units 2 to 5 of this course are about shaping analog signals: dividing, amplifying, filtering and rectifying them.</p>
      <p>A <b>digital</b> signal is only ever read as HIGH or LOW, a 1 or a 0. The exact voltage does not matter as long as it is clearly one or the other, which makes digital signals very hard to corrupt with noise. Units 6 to 8 are about digital: transistors as switches, logic gates, counters and microcontrollers.</p>`,
    formula: {
      eq: "Digital: V &gt; threshold → 1 &nbsp;·&nbsp; V &lt; threshold → 0",
      note: "Everything between the two levels is deliberately avoided.",
    },
    parts: ["9 V supply (battery, or DC supply set to 9 V)", "Potentiometer, 10 kΩ", "Slide switch", "Resistor, 10 kΩ", "Oscilloscope"],
    draw(s) {
      s.part("bat", 50, 50, 50, 210, "9 V", { side: -1 });
      s.wire([50, 50], [360, 50]).wire([50, 210], [360, 210]);
      s.part("pot", 170, 50, 170, 210, "10 kΩ\npot", { side: -1 });
      const w = s.wiper(170, 130, 1, 0);
      s.wire(w, [236, 130]).term(236, 130, "CH1");
      s.part("sw", 360, 50, 360, 130, "S1", { side: -1 });
      s.part("res", 360, 130, 360, 210, "10 kΩ", { side: -1 });
      s.wire([360, 130], [426, 130]).term(426, 130, "CH2");
      s.dot([170, 50], [170, 210], [360, 130]);
      s.text(250, 160, "analog", "middle", "note").text(444, 160, "digital", "middle", "note");
    },
    size: [520, 260],
    steps: [
      "Connect the supply to the power rails.",
      "Place the potentiometer with its outer legs on + and −. Probe its middle leg with scope channel 1.",
      "Wire the slide switch from the + rail to an empty row, and a 10 kΩ resistor from that row to the − rail. Probe the row with channel 2.",
      "Run the simulation with the time base at about 1 s per division.",
      "Turn the potentiometer slowly back and forth. Channel 1 follows every movement.",
      "Flip the switch a few times. Channel 2 only ever shows 0 V or 9 V.",
    ],
    expect: "Channel 1 wanders smoothly anywhere between 0 V and 9 V. Channel 2 jumps between two flat levels with nothing in between.",
    fix: [
      "Channel 2 drifts or reads something odd with the switch open? The 10 kΩ pull-down resistor is missing.",
      "Channel 1 stuck at 0 V or 9 V? The probe is on an outer leg of the pot.",
    ],
    next: [
      "Try to set the pot to exactly 4.50 V. Then set the switch to exactly HIGH. Which was easier, and what does that say about noise?",
      "Add an LED and 470 Ω resistor from the pot's wiper to ground. At what voltage does the LED start to glow? That is a crude threshold.",
    ],
    quiz: {
      q: "A digital signal that should be 5 V picks up noise and reads 4.6 V. Is the information damaged?",
      a: "No. It is still clearly HIGH. An analog signal with the same noise would carry an error.",
    },
  },

  /* ───────────────────────── DC (more) ───────────────────────── */
  {
    id: "kvl-kcl",
    unit: "dc",
    classes: ["EE 221", "EE 251"],
    title: "Node voltages: KVL and KCL",
    level: "Beginner",
    topic: "Circuit laws",
    time: "30 min",
    summary: "Predict every voltage and current in a two-loop circuit on paper, then prove it by measurement.",
    learn: [
      "Kirchhoff's current law: current into a node equals current out",
      "Kirchhoff's voltage law: voltages around any loop add to zero",
      "How to compare a hand calculation against a measurement",
    ],
    theory: `
      <p><b>KCL</b>: charge cannot pile up at a junction, so the currents flowing into a node must equal the currents flowing out. <b>KVL</b>: walk around any closed loop adding up the rises and drops, and you get zero.</p>
      <p>With those two laws and Ohm's law you can solve any resistor network. Label the unknown node voltages, write KCL at each node, and solve. Here there are two unknowns, V<sub>A</sub> and V<sub>B</sub>.</p>`,
    formula: {
      eq: "At node A: (9 − V<sub>A</sub>)/R1 = V<sub>A</sub>/R2 + (V<sub>A</sub> − V<sub>B</sub>)/R3",
      note: "Solving gives V<sub>A</sub> ≈ 5.34 V and V<sub>B</sub> ≈ 4.09 V.",
    },
    parts: ["9 V supply (battery, or DC supply set to 9 V)", "Resistor, 1 kΩ × 2", "Resistor, 2.2 kΩ", "Resistor, 3.3 kΩ", "Multimeter (or the scope)"],
    draw(s) {
      s.part("bat", 60, 60, 60, 220, "9 V", { side: -1 });
      s.part("res", 60, 60, 230, 60, "R1\n1 kΩ");
      s.part("res", 230, 60, 230, 220, "R2\n2.2 kΩ");
      s.part("res", 230, 60, 400, 60, "R3\n1 kΩ");
      s.part("res", 400, 60, 400, 220, "R4\n3.3 kΩ");
      s.wire([400, 220], [60, 220]).dot([230, 60], [230, 220]);
      s.text(230, 46, "A", "middle", "rail").text(408, 46, "B", "middle", "rail");
      s.flow(3.67, [230, 220], [60, 220], [60, 60], [230, 60]).amp(145, 86, "3.67 mA");
      s.flow(2.43, [230, 60], [230, 220]).amp(221, 146, "2.43 mA", "end");
      s.flow(1.24, [230, 60], [400, 60], [400, 220], [230, 220]).amp(315, 86, "1.24 mA");
    },
    flowNote: "At node A the current splits: 3.67 = 2.43 + 1.24 mA.",
    size: [520, 260],
    steps: [
      "Before building, calculate V<sub>A</sub>, V<sub>B</sub> and the current in each resistor. Write them down.",
      "Connect the supply to the power rails.",
      "Place R1 (1 kΩ) from the + rail to a row you will call node A.",
      "Place R2 (2.2 kΩ) from node A to the − rail.",
      "Place R3 (1 kΩ) from node A to another row, node B. Place R4 (3.3 kΩ) from node B to the − rail.",
      "Run the simulation. Measure V<sub>A</sub> and V<sub>B</sub> with the scope, each measured against the − rail.",
      "Find each current without breaking the circuit: measure the voltage across a resistor and divide by its resistance.",
    ],
    expect: "V<sub>A</sub> ≈ 5.34 V and V<sub>B</sub> ≈ 4.09 V. The currents are about 3.67 mA in R1, 2.43 mA in R2 and 1.24 mA in R3 and R4. The R2 and R3 currents add up to the R1 current.",
    fix: [
      "Voltages far off? Check R2 and R4 both end on the − rail and R3 really bridges the two nodes.",
      "Small differences are normal: you are comparing rounded hand values with the simulator.",
    ],
    next: [
      "Walk the outer loop (supply, R1, R3, R4) adding the measured voltages. Do they sum to 9 V?",
      "Swap R4 for 10 kΩ. Predict which node voltage changes more before you measure.",
    ],
    quiz: {
      q: "3.67 mA flows into node A and 2.43 mA leaves through R2. How much leaves through R3?",
      a: "3.67 − 2.43 = 1.24 mA. KCL says nothing is left over.",
    },
  },

  {
    id: "thevenin",
    unit: "dc",
    classes: ["EE 221"],
    title: "Thevenin equivalent and maximum power",
    level: "Intermediate",
    topic: "Circuit laws",
    time: "35 min",
    summary: "Shrink a whole network down to one source and one resistor, then find the load that draws the most power.",
    learn: [
      "Any resistor network looks like one voltage source and one resistor from its terminals",
      "How to measure V<sub>th</sub> and R<sub>th</sub>",
      "Why a load equal to R<sub>th</sub> receives the most power",
    ],
    theory: `
      <p>From the point of view of a load, everything to the left of terminals a and b behaves like a single voltage source <b>V<sub>th</sub></b> in series with a single resistor <b>R<sub>th</sub></b>. V<sub>th</sub> is the voltage at the terminals with nothing connected. R<sub>th</sub> is the resistance seen looking back in with the source replaced by a wire.</p>
      <p>Once you know those two numbers you can predict the result for any load without re-solving the circuit. The load gets the most power when R<sub>L</sub> = R<sub>th</sub>.</p>`,
    formula: {
      eq: "V<sub>th</sub> = 9 × 2.2 ÷ 3.2 ≈ 6.19 V &nbsp;·&nbsp; R<sub>th</sub> = 470 + (1k ∥ 2.2k) ≈ 1.16 kΩ",
      note: "Maximum load power = V<sub>th</sub>² ÷ (4 R<sub>th</sub>) ≈ 8.3 mW.",
    },
    parts: ["9 V supply (battery, or DC supply set to 9 V)", "Resistor, 1 kΩ", "Resistor, 2.2 kΩ", "Resistor, 470 Ω", "Load resistors: 470 Ω, 1.2 kΩ, 4.7 kΩ", "Multimeter (or the scope)"],
    draw(s) {
      s.part("bat", 60, 60, 60, 220, "9 V", { side: -1 });
      s.part("res", 60, 60, 210, 60, "R1\n1 kΩ");
      s.part("res", 210, 60, 210, 220, "R2\n2.2 kΩ");
      s.part("res", 210, 60, 360, 60, "R3\n470 Ω");
      s.wire([360, 60], [440, 60]);
      s.part("res", 440, 60, 440, 220, "RL\nload");
      s.wire([440, 220], [60, 220]).dot([210, 60], [210, 220], [360, 60], [360, 220]);
      s.text(360, 46, "a", "middle", "rail").text(360, 240, "b", "middle", "rail");
      s.flow(4.61, [210, 220], [60, 220], [60, 60], [210, 60]).amp(135, 86, "4.61 mA");
      s.flow(1.99, [210, 60], [210, 220]).amp(201, 146, "1.99 mA", "end");
      s.flow(2.63, [210, 60], [440, 60], [440, 220], [210, 220]).amp(285, 86, "2.63 mA");
    },
    flowNote: "Shown with the 1.2 kΩ load.",
    size: [540, 270],
    steps: [
      "Build the network of R1, R2 and R3 with no load connected.",
      "Measure the open-circuit voltage between terminal a and the − rail. That is V<sub>th</sub>.",
      "Connect the 1.2 kΩ load from a to the − rail. Measure the voltage across it.",
      "Work out the load power: P = V² ÷ R<sub>L</sub>.",
      "Repeat with the 470 Ω and 4.7 kΩ loads and compare the three powers.",
      "Check the model: predict each load voltage as V<sub>th</sub> × R<sub>L</sub> ÷ (R<sub>th</sub> + R<sub>L</sub>) and compare with your measurements.",
    ],
    expect: "Open-circuit voltage about 6.19 V. The 1.2 kΩ load sees about 3.15 V and 8.3 mW, more than either the 470 Ω load (about 6.8 mW) or the 4.7 kΩ load (about 5.2 mW).",
    fix: [
      "V<sub>th</sub> reads 9 V? R2 is not connected to the − rail.",
      "Load voltage does not change between loads? The load is connected before R3, not at terminal a.",
    ],
    next: [
      "Replace the load with a 10 kΩ potentiometer and find the setting that gives exactly half of V<sub>th</sub>. Measure its resistance: that is R<sub>th</sub>.",
      "Build the equivalent itself, a 6.2 V supply and a 1.2 kΩ resistor, and confirm every load behaves the same.",
    ],
    quiz: {
      q: "A source has V<sub>th</sub> = 6 V and R<sub>th</sub> = 1 kΩ. What voltage appears across a 1 kΩ load?",
      a: "3 V. A matched load always sees half of V<sub>th</sub>.",
    },
  },

  /* ───────────────────────── OP-AMPS ─────────────────────────
     CRUMB's DC supply is positive only, so these run from a single 12 V supply. */
  {
    id: "opamp-noninverting",
    unit: "opamp",
    classes: ["EE 221", "EE 355"],
    title: "Op-amp amplifier",
    level: "Intermediate",
    topic: "Op-amps",
    time: "35 min",
    summary: "Set a precise voltage gain with nothing but two resistors.",
    learn: [
      "The two golden rules of an op-amp with negative feedback",
      "How the feedback resistors set the gain",
      "What happens when the output hits its limits",
    ],
    theory: `
      <p>An op-amp amplifies the difference between its + and − inputs by a huge factor. Wire some of the output back to the − input and it settles into a balance described by two rules: <b>no current flows into the inputs</b>, and <b>the output does whatever it takes to make the two inputs equal</b>.</p>
      <p>Here R<sub>f</sub> and R1 form a voltage divider that feeds a fraction of the output back. For the inputs to match, the output must be larger than the input by exactly the inverse of that fraction.</p>
      <p>The op-amp needs power of its own. Here it runs from a single 12 V supply. A 741 cannot work with its input or output closer than about 2 V to either supply line, so keep the input between 2 V and 5 V.</p>`,
    formula: {
      eq: "Gain = V<sub>out</sub> ÷ V<sub>in</sub> = 1 + R<sub>f</sub> ÷ R1",
      note: "R<sub>f</sub> = R1 = 10 kΩ gives a gain of 2: 3 V in, 6 V out.",
    },
    parts: ["Op-amp, LM741", "12 V supply (DC supply set to 12 V)", "Resistor, 10 kΩ × 2", "Resistor, 22 kΩ", "Potentiometer, 10 kΩ (input)", "Multimeter (or the scope)"],
    draw(s) {
      const a = s.opamp(260, 110, "LM741", true);
      s.wire([150, 96], a.non).term(150, 96, "Vin", "end");
      s.wire(a.inv, [220, 124], [220, 190]);
      s.part("res", 220, 190, 370, 190, "Rf\n10 kΩ", { side: -1 });
      s.wire([370, 190], [370, 110]);
      s.wire(a.out, [430, 110]).term(430, 110, "Vout");
      s.part("res", 220, 190, 220, 270, "R1\n10 kΩ", { side: -1 }).gnd(220, 270);
      s.dot([220, 190], [370, 110]);
      s.flow(0.3, [370, 110], [370, 190], [220, 190], [220, 270]).amp(295, 180, "0.3 mA");
    },
    flowNote: "Shown with Vin = 3 V. Nothing flows into the op-amp inputs.",
    size: [520, 310],
    steps: [
      "Set the DC supply to 12 V and connect it to the power rails.",
      "Place the LM741 across the centre gap. Wire its V+ pin (7) to the + rail and its V− pin (4) to the − rail.",
      "Make a test input: a potentiometer across the rails, wiper to the + input (pin 3). Set it to about 3 V.",
      "Connect R<sub>f</sub> (10 kΩ) from the output (pin 6) to the − input (pin 2).",
      "Connect R1 (10 kΩ) from the − input to the − rail.",
      "Run the simulation and measure V<sub>in</sub> and V<sub>out</sub>.",
      "Swap R<sub>f</sub> for 22 kΩ and measure again.",
    ],
    expect: "With two 10 kΩ resistors the output is twice the input: 3 V in gives 6 V out. With R<sub>f</sub> = 22 kΩ the gain is 3.2, so 3 V in gives about 9.6 V. The two op-amp inputs always measure the same voltage.",
    fix: [
      "Output stuck near 12 V or 0 V? The feedback is going to the + input instead of the − input.",
      "Output does not respond at all? The op-amp has no power: check pins 7 and 4.",
      "Wrong output for inputs below about 2 V? That is the 741's limit on a single supply, not a wiring fault.",
    ],
    next: [
      "Turn the input up until the output stops rising. That is clipping: the output cannot reach the supply voltage.",
      "Remove R1 and replace R<sub>f</sub> with a wire. The gain becomes 1: a voltage follower, used to stop a load from disturbing a source.",
    ],
    quiz: {
      q: "You need a gain of 11 and have a 1 kΩ resistor for R1. What value is R<sub>f</sub>?",
      a: "10 kΩ, since 1 + 10k ÷ 1k = 11.",
    },
    refs: ["EE 221 introduces the ideal op-amp and the non-inverting, inverting, summing and difference amplifiers, usually drawn with + and − supplies.", "EE 355 returns to it with feedback theory and real op-amp limits."],
  },

  {
    id: "opamp-summing",
    unit: "opamp",
    classes: ["EE 221", "EE 355"],
    title: "Inverting and summing amplifier",
    level: "Intermediate",
    topic: "Op-amps",
    time: "40 min",
    summary: "Flip a signal about a reference voltage, then add two signals together in one stage.",
    learn: [
      "What a virtual ground is",
      "How the inverting amplifier sets gain with R<sub>f</sub> ÷ R<sub>in</sub>",
      "How extra input resistors turn it into an adder",
    ],
    theory: `
      <p>Tie the + input to a fixed reference voltage and feedback holds the − input at that same voltage, even though nothing is wired to it directly. That point is a <b>virtual ground</b>. Current arriving through an input resistor cannot enter the op-amp, so it all flows through R<sub>f</sub>, and the output moves the opposite way to carry it.</p>
      <p>Because the junction never moves, several inputs can feed it without affecting each other. Their currents simply add, which makes this the classic audio mixer circuit.</p>
      <p>In textbooks the reference is 0 V and the op-amp has + and − supplies. CRUMB's supply is positive only, so here the reference is <b>6 V</b>, the middle of a 12 V supply. Every signal is measured from 6 V instead of from 0 V; the behaviour is otherwise identical.</p>`,
    formula: {
      eq: "V<sub>out</sub> − 6 V = −R<sub>f</sub> × ((V1 − 6 V) ÷ R1 + (V2 − 6 V) ÷ R2)",
      note: "With all three resistors at 10 kΩ, the output sits below 6 V by the total amount the inputs are above it.",
    },
    parts: ["Op-amp, LM741", "12 V supply (DC supply set to 12 V)", "Resistor, 10 kΩ × 5", "Potentiometer, 10 kΩ × 2 (test voltages)", "Multimeter (or the scope)"],
    draw(s) {
      const a = s.opamp(300, 130, "LM741");
      s.part("res", 110, 116, 240, 116, "R1 10 kΩ");
      s.term(110, 116, "V1", "end");
      s.part("res", 110, 190, 220, 190, "R2 10 kΩ", { side: -1 });
      s.term(110, 190, "V2", "end");
      s.wire([220, 190], [240, 190], [240, 50]);
      s.wire([240, 116], a.inv);
      s.part("res", 240, 50, 400, 50, "Rf 10 kΩ");
      s.wire([400, 50], [400, 130]);
      s.wire(a.out, [460, 130]).term(460, 130, "Vout");
      s.wire(a.non, [270, 144], [270, 186]).term(270, 186, "6 V ref");
      s.dot([240, 116], [400, 130]);
      s.flow(0.1, [110, 116], [240, 116]).amp(175, 138, "0.1 mA");
      s.flow(0.05, [110, 190], [240, 190], [240, 116]).amp(165, 180, "0.05 mA");
      s.flow(0.15, [240, 116], [240, 50], [400, 50], [400, 130]).amp(320, 74, "0.15 mA");
    },
    flowNote: "Shown with V1 = 7 V and V2 = 6.5 V. The two input currents add in Rf; none enters the op-amp.",
    size: [550, 240],
    steps: [
      "Set the supply to 12 V. Power the LM741: pin 7 to the + rail, pin 4 to the − rail.",
      "Make the 6 V reference: two 10 kΩ resistors in series across the rails. Wire their junction to the + input (pin 3).",
      "Connect R<sub>f</sub> (10 kΩ) from the output (pin 6) to the − input (pin 2).",
      "Connect R1 (10 kΩ) from the − input to the wiper of a potentiometer wired across the rails. Adjust it until the wiper measures 7 V, which is 1 V above the reference.",
      "Run the simulation and measure the output. It should be 5 V: 1 V below the reference.",
      "Add R2 (10 kΩ) from the − input to a second potentiometer set to 6.5 V. Measure the output again.",
      "Measure the − input itself. It stays at 6 V no matter what the inputs do.",
    ],
    expect: "One input at 7 V gives 5 V out. Adding a second at 6.5 V gives 4.5 V: the output sits below 6 V by 1 + 0.5 = 1.5 V. The − input reads 6 V throughout.",
    fix: [
      "Output rises when an input rises? The input resistors are on the + pin.",
      "Output pinned near 0 V or 12 V? Check R<sub>f</sub> runs from the output to the − input, and keep the expected result between about 2 V and 10 V.",
      "Reference not 6 V? Nothing else should be connected to the junction of the two reference resistors except pin 3.",
    ],
    next: [
      "Change R1 to 4.7 kΩ so V1 counts roughly double. You have made a weighted sum.",
      "Set V1 below 6 V. The output now rises above 6 V: the amplifier inverts in both directions.",
    ],
    quiz: {
      q: "R<sub>f</sub> = 20 kΩ and R1 = 10 kΩ. V1 is 1.5 V above the reference. Where does the output sit?",
      a: "3 V below the reference, since −(20k ÷ 10k) × 1.5 = −3 V. On a 6 V reference that is 3 V.",
    },
  },

  {
    id: "relaxation-oscillator",
    unit: "opamp",
    classes: ["EE 355"],
    title: "Schmitt trigger oscillator",
    level: "Advanced",
    topic: "Op-amps",
    time: "40 min",
    summary: "Use positive feedback to make an op-amp snap between two states and blink on its own.",
    learn: [
      "How positive feedback creates two thresholds (hysteresis)",
      "How an RC network turns a Schmitt trigger into an oscillator",
      "The link between this circuit and the 555 timer",
    ],
    theory: `
      <p>Feed part of the output back to the <b>+</b> input and the op-amp stops balancing. It slams to one extreme and stays there until the − input crosses a threshold, then slams to the other. The threshold moves each time the output flips. That gap between the two thresholds is <b>hysteresis</b>, and the circuit is a <b>Schmitt trigger</b>.</p>
      <p>Add a capacitor charging through a resistor from the output, and the circuit chases its own tail: the capacitor climbs toward the upper threshold, the output flips, and the capacitor heads back down toward the lower one. The 555 in the previous unit does the same job with fixed thresholds.</p>
      <p>As in the previous project, everything is centred on a 6 V reference because the supply is positive only.</p>`,
    formula: {
      eq: "T = 2 × R × C × ln((1 + β) ÷ (1 − β)) &nbsp;·&nbsp; β = R2 ÷ (R1 + R2)",
      note: "With R1 = R2, β = ½ and T ≈ 2.2 RC. For 100 kΩ and 1 µF: about 0.22 s, or 4.5 Hz. A 741 does not swing all the way to its supply lines, so expect a somewhat different rate.",
    },
    parts: ["Op-amp, LM741", "12 V supply (DC supply set to 12 V)", "Resistor, 100 kΩ", "Resistor, 10 kΩ × 2", "Resistor, 1 kΩ × 3", "Capacitor, 1 µF", "LED", "Scope"],
    draw(s) {
      const a = s.opamp(260, 120, "LM741");
      s.wire(a.inv, [150, 106], [150, 50]);
      s.part("res", 150, 50, 390, 50, "R 100 kΩ");
      s.wire([390, 50], [390, 200]);
      s.part("cap", 150, 106, 150, 200, "C\n1 µF", { side: -1 }).gnd(150, 200);
      s.wire(a.non, [232, 134], [232, 200]);
      s.part("res", 232, 200, 390, 200, "R1 10 kΩ", { side: -1 });
      s.part("res", 232, 200, 232, 280, "R2\n10 kΩ").term(232, 284, "6 V ref");
      s.wire(a.out, [390, 120]);
      s.part("res", 390, 120, 490, 120, "1 kΩ");
      s.part("led", 490, 120, 490, 200, "", { color: RED }).gnd(490, 200);
      s.dot([150, 106], [232, 200], [390, 120]);
    },
    size: [550, 320],
    steps: [
      "Set the supply to 12 V and power the LM741: pin 7 to the + rail, pin 4 to the − rail.",
      "Make a 6 V reference: two 1 kΩ resistors in series across the rails. Their junction is the reference.",
      "Positive feedback: connect R1 (10 kΩ) from the output to the + input, and R2 (10 kΩ) from the + input to the 6 V reference.",
      "Timing: connect R (100 kΩ) from the output to the − input, and C (1 µF) from the − input to the − rail.",
      "Indicator: output → 1 kΩ → LED → − rail.",
      "Run the simulation.",
      "Show the output and the capacitor voltage together on the scope.",
    ],
    expect: "The LED flashes a few times a second. The output is a square wave between its low and high limits. The capacitor voltage is a rounded triangle centred on 6 V that turns around each time it reaches a threshold.",
    fix: [
      "No oscillation? The two feedback paths are swapped: R1 and R2 go to +, R and C go to −.",
      "Output stuck high or low? Check the reference junction really measures about 6 V.",
      "Too fast to see? Check the capacitor is 1 µF, not 1 nF.",
    ],
    next: [
      "Change R2 to 2.2 kΩ. The thresholds move closer together and the frequency rises. Check it against the formula.",
      "Remove R and C and drive the − input from a potentiometer. Sweep it slowly up and down: the output snaps at one voltage going up and at a different one coming down.",
    ],
    quiz: {
      q: "Why does this circuit need positive feedback and not negative?",
      a: "Negative feedback makes the output settle. Positive feedback makes it latch at an extreme, giving two stable states to switch between.",
    },
  },

  /* ───────────────────────── AC ───────────────────────── */
  {
    id: "rc-lowpass",
    unit: "ac",
    classes: ["EE 221", "EE 355"],
    title: "RC low-pass filter",
    level: "Intermediate",
    topic: "Filters",
    time: "35 min",
    summary: "Build a circuit that lets slow signals through and quietens fast ones, and find its cut-off.",
    learn: [
      "How a capacitor's opposition to current falls as frequency rises",
      "What the cut-off frequency means",
      "How to measure gain and phase on the scope",
    ],
    theory: `
      <p>A capacitor resists slow changes strongly and fast changes weakly. Put it at the bottom of a voltage divider and the division ratio depends on frequency: low frequencies pass almost untouched, high frequencies are shorted toward ground.</p>
      <p>The turning point is the <b>cut-off frequency</b>, where the output has fallen to about 71% of the input and lags it by 45°. Above the cut-off the output halves every time the frequency doubles.</p>`,
    formula: {
      eq: "f<sub>c</sub> = 1 ÷ (2π R C)",
      note: "1.6 kΩ with 0.1 µF gives f<sub>c</sub> ≈ 1 kHz.",
    },
    parts: ["Signal generator", "Resistor, 1.6 kΩ", "Capacitor, 0.1 µF", "Oscilloscope"],
    draw(s) {
      s.part("src", 70, 60, 70, 200, "sine\n1 V");
      s.part("res", 70, 60, 260, 60, "R\n1.6 kΩ");
      s.part("cap", 260, 60, 260, 200, "C\n0.1 µF", { side: -1 });
      s.wire([260, 60], [350, 60]).term(350, 60, "Vout");
      s.wire([260, 200], [70, 200]).gnd(160, 200).dot([260, 60], [160, 200]);
    },
    size: [480, 250],
    steps: [
      "Connect the signal generator's output to the resistor and its ground to the − rail.",
      "Connect the resistor's other leg to the capacitor, and the capacitor's other leg to the − rail.",
      "Put scope channel 1 on the generator output and channel 2 on the junction of R and C.",
      "Set the generator to a 1 V sine wave at 100 Hz and run the simulation. Compare the two traces.",
      "Step the frequency through 300 Hz, 1 kHz, 3 kHz and 10 kHz. At each step note the output amplitude.",
      "Find the frequency where the output is 0.71 V. That is your measured cut-off.",
    ],
    expect: "At 100 Hz the output matches the input. At 1 kHz it is about 0.71 V and visibly delayed. At 10 kHz it is about 0.1 V.",
    fix: [
      "Output identical to the input at every frequency? The capacitor is not connected to ground.",
      "No output at all? The scope probe is on the wrong side of the resistor.",
    ],
    next: [
      "Swap R and C. The output is now taken across the resistor and you have a high-pass filter.",
      "Feed in a square wave at 1 kHz. The filter rounds its edges: the same RC charging curve from the capacitor project.",
    ],
    quiz: {
      q: "You change the capacitor to 1 µF. What happens to the cut-off frequency?",
      a: "It drops ten times, to about 100 Hz.",
    },
  },

  {
    id: "rlc-damping",
    unit: "ac",
    classes: ["EE 223"],
    title: "RLC ringing and damping",
    level: "Advanced",
    topic: "Second-order circuits",
    time: "40 min",
    summary: "Hit an RLC circuit with a step and watch it ring, then tune the resistor until the ringing stops.",
    learn: [
      "How energy sloshes between an inductor and a capacitor",
      "Underdamped, critically damped and overdamped responses",
      "How one resistor value decides which you get",
    ],
    theory: `
      <p>A capacitor stores energy in its voltage and an inductor stores energy in its current. Connect them and the energy swings back and forth at a natural frequency, like a mass on a spring. The resistor is friction: it removes a little energy each swing.</p>
      <p>With little resistance the circuit <b>rings</b> before settling (underdamped). With a lot it creeps to its final value (overdamped). In between is <b>critical damping</b>, the fastest settling with no overshoot.</p>`,
    formula: {
      eq: "f<sub>0</sub> = 1 ÷ (2π √(LC)) &nbsp;·&nbsp; R<sub>critical</sub> = 2 √(L ÷ C)",
      note: "100 mH and 0.1 µF give f<sub>0</sub> ≈ 1.6 kHz and R<sub>critical</sub> = 2 kΩ.",
    },
    parts: ["Signal generator (square wave)", "Inductor, 100 mH", "Capacitor, 0.1 µF", "Resistors: 220 Ω, 2 kΩ, 10 kΩ", "Oscilloscope"],
    draw(s) {
      s.part("src", 70, 60, 70, 200, "square\n0–5 V");
      s.part("res", 70, 60, 200, 60, "R");
      s.part("ind", 200, 60, 340, 60, "L 100 mH");
      s.part("cap", 340, 60, 340, 200, "C\n0.1 µF", { side: -1 });
      s.wire([340, 60], [420, 60]).term(420, 60, "Vout");
      s.wire([340, 200], [70, 200]).gnd(200, 200).dot([340, 60], [200, 200]);
    },
    size: [540, 250],
    steps: [
      "Wire the generator, resistor, inductor and capacitor in a single series loop. Start with R = 220 Ω.",
      "Probe the capacitor voltage with the scope.",
      "Set the generator to a 0 to 5 V square wave at 50 Hz, so each edge has time to settle.",
      "Run the simulation and zoom the time base in on one rising edge. Count the rings and measure the time between peaks.",
      "Change R to 2 kΩ and look at the same edge.",
      "Change R to 10 kΩ and compare.",
    ],
    expect: "With 220 Ω the output overshoots to nearly 10 V and rings at about 1.6 kHz before settling. With 2 kΩ it rises quickly with no overshoot. With 10 kΩ it rises slowly, like an RC circuit.",
    fix: [
      "No ringing with 220 Ω? Check the inductor value is 100 mH and the parts are in series, not parallel.",
      "Trace too compressed to see? Shorten the time base to about 1 ms per division.",
    ],
    next: [
      "Swap C for 0.01 µF. Predict the new ring frequency and critical resistance first.",
      "Find by trial the largest resistor that still gives a visible overshoot.",
    ],
    quiz: {
      q: "The ring peaks are 0.63 ms apart. What is the ringing frequency?",
      a: "1 ÷ 0.00063 ≈ 1.6 kHz.",
    },
  },

  {
    id: "rlc-resonance",
    unit: "ac",
    classes: ["EE 223"],
    title: "Resonance: picking out one frequency",
    level: "Advanced",
    topic: "Second-order circuits",
    time: "40 min",
    summary: "Sweep a sine wave through a series RLC circuit and find the one frequency it favours.",
    learn: [
      "Why inductor and capacitor effects cancel at one frequency",
      "How to find resonance and bandwidth on the scope",
      "What the quality factor Q tells you",
    ],
    theory: `
      <p>An inductor opposes fast changes more and more as frequency rises; a capacitor opposes them less and less. At one frequency the two oppositions are equal and opposite, and they cancel. The series pair then looks like a plain wire, and the full source voltage appears across the resistor. That frequency is <b>resonance</b>.</p>
      <p>Away from resonance one of the two dominates and the current falls. How sharply it falls is the <b>quality factor</b> Q. This is how a radio selects one station from many.</p>`,
    formula: {
      eq: "f<sub>0</sub> = 1 ÷ (2π √(LC)) &nbsp;·&nbsp; Q = (1 ÷ R) √(L ÷ C) &nbsp;·&nbsp; bandwidth = f<sub>0</sub> ÷ Q",
      note: "100 mH, 0.01 µF and 1 kΩ give f<sub>0</sub> ≈ 5.0 kHz, Q ≈ 3.2 and a bandwidth near 1.6 kHz.",
    },
    parts: ["Signal generator (sine)", "Inductor, 100 mH", "Capacitor, 0.01 µF", "Resistor, 1 kΩ", "Oscilloscope"],
    draw(s) {
      s.part("src", 70, 60, 70, 200, "sine\n1 V");
      s.part("ind", 70, 60, 210, 60, "L 100 mH");
      s.part("cap", 210, 60, 340, 60, "C 0.01 µF");
      s.part("res", 340, 60, 340, 200, "R\n1 kΩ", { side: -1 });
      s.wire([340, 60], [420, 60]).term(420, 60, "Vout");
      s.wire([340, 200], [70, 200]).gnd(200, 200).dot([340, 60], [200, 200]);
    },
    size: [540, 250],
    steps: [
      "Wire the generator, inductor, capacitor and resistor in one series loop, with the resistor last so one end is on ground.",
      "Put scope channel 1 on the generator and channel 2 across the resistor.",
      "Set a 1 V sine wave at 1 kHz and run the simulation. Note the output amplitude.",
      "Raise the frequency in steps: 2, 3, 4, 5, 6, 8 and 12 kHz. Record the output at each.",
      "Fine-tune around the largest reading to find the peak. At the peak, input and output line up with no delay between them.",
      "Find the two frequencies either side of the peak where the output is 0.71 V. Their difference is the bandwidth.",
    ],
    expect: "The output is small at 1 kHz, climbs to nearly the full 1 V around 5 kHz, and falls away again above it. The 0.71 V points sit roughly 1.6 kHz apart.",
    fix: [
      "No clear peak? Check the capacitor is 0.01 µF (10 nF). A larger value moves the peak far lower.",
      "Output never approaches 1 V? The scope is across the wrong part. It must be across the resistor.",
    ],
    next: [
      "Change R to 220 Ω. The peak becomes much sharper: Q has gone up.",
      "At resonance, probe across the capacitor alone. Its voltage is larger than the source. Work out why that does not break any laws.",
    ],
    quiz: {
      q: "You swap the capacitor for one four times larger. What happens to the resonant frequency?",
      a: "It halves, because f<sub>0</sub> depends on 1 ÷ √C.",
    },
  }
);
