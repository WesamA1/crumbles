/* The original course projects (more in projects-analog/devices/digital.js). Club-made projects live in js/club-projects.js. */
const RED = "#ff5a4f", GREEN = "#4fd08a", YELLOW = "#f0b014", BLUE = "#5aa9ff";

window.PROJECTS = [
  /* ───────────────────────── BEGINNER ───────────────────────── */
  {
    id: "led-resistor",
    unit: "dc",
    classes: ["EE 221"],
    title: "Light an LED",
    level: "Beginner",
    topic: "Ohm's law",
    time: "15 min",
    summary: "Build the simplest useful circuit and learn why every LED needs a resistor.",
    learn: [
      "What voltage, current and resistance are",
      "How to use Ohm's law to pick a resistor",
      "Why LEDs only work one way round",
    ],
    theory: `
      <p>A circuit is a loop. Current leaves the supply's + terminal, flows through the parts, and returns to the − terminal. Break the loop anywhere and everything stops.</p>
      <p>An LED uses up about <b>2 V</b> and is happy with roughly <b>10–20 mA</b>. A 9 V supply would push far more current than that through it, so we add a resistor to soak up the extra 7 V and set the current.</p>
      <p>LEDs are <b>polarised</b>: the long leg (anode) faces +, the short leg (cathode) faces −. Backwards, it simply stays dark.</p>`,
    formula: {
      eq: "R = (V<sub>supply</sub> − V<sub>LED</sub>) ÷ I",
      note: "(9 V − 2 V) ÷ 0.015 A ≈ 470 Ω. That is the resistor we use.",
    },
    parts: ["9 V battery", "Resistor, 470 Ω", "LED (red)", "Breadboard and jumper wires"],
    draw(s) {
      s.part("bat", 70, 60, 70, 180, "9 V", { side: -1 });
      s.part("res", 70, 60, 360, 60, "R1\n470 Ω");
      s.part("led", 360, 60, 360, 180, "LED", { color: RED });
      s.wire([360, 180], [70, 180]);
      s.flow(15, [70, 180], [70, 60], [360, 60], [360, 180], [70, 180]).amp(215, 86, "15 mA");
    },
    size: [460, 240],
    steps: [
      "Start a new circuit and place a breadboard and a 9 V supply.",
      "Wire supply + to the breadboard's red (+) rail and supply − to the blue (−) rail.",
      "Place the 470 Ω resistor with one leg in the + rail and the other leg in an empty row. Select it and set its resistance to 470 in the Inspector.",
      "Place the LED with its anode (long leg) in the same row as the resistor's free leg, and its cathode in a new row.",
      "Add a jumper wire from the LED's cathode row to the − rail.",
      "Run the simulation.",
    ],
    expect: "The LED glows steadily. With Current View on, you should see about 15 mA flowing around the loop.",
    fix: [
      "LED dark? It is probably backwards. Select it and flip its polarity.",
      "Still dark? Check that both legs of each part sit in different rows, since legs in the same row are shorted together.",
      "LED failed with a red outline? The resistor is missing or set far too low.",
    ],
    next: [
      "Change the resistor to 1 kΩ, then 10 kΩ. What happens to the brightness and the current?",
      "Use the multimeter on DCV to measure the voltage across the resistor and across the LED. Do they add up to 9 V?",
    ],
    quiz: {
      q: "You swap the 9 V supply for a 5 V supply and want the same 15 mA. What resistor do you need?",
      a: "(5 − 2) ÷ 0.015 = 200 Ω. The nearest common value, 220 Ω, works well.",
    },
  },

  {
    id: "series-parallel",
    unit: "dc",
    classes: ["EE 221"],
    title: "Series vs parallel",
    level: "Beginner",
    topic: "Circuit layout",
    time: "20 min",
    summary: "Wire two LEDs two different ways and see how voltage and current are shared.",
    learn: [
      "The difference between series and parallel connections",
      "Voltage is shared in series; current is shared in parallel",
      "Why house lights are wired in parallel",
    ],
    theory: `
      <p>In <b>series</b>, parts sit one after another on a single path. The same current flows through all of them, and they split the supply voltage between them. Remove one and the whole loop is broken.</p>
      <p>In <b>parallel</b>, each part has its own branch across the supply. Every branch gets the full voltage, and the supply supplies the sum of all the branch currents. Remove one and the others carry on.</p>`,
    formula: {
      eq: "Series: R<sub>total</sub> = R1 + R2 &nbsp;·&nbsp; Parallel: 1/R<sub>total</sub> = 1/R1 + 1/R2",
      note: "Series adds resistance. Parallel adds paths, so total resistance drops.",
    },
    parts: ["9 V battery", "Resistor, 470 Ω × 2", "LED × 2", "Breadboard and jumper wires"],
    draw(s) {
      s.text(150, 28, "SERIES", "middle", "rail");
      s.part("bat", 50, 60, 50, 200, "9 V", { side: -1 });
      s.part("res", 50, 60, 250, 60, "470 Ω");
      s.part("led", 250, 60, 250, 130, "LED 1", { color: RED });
      s.part("led", 250, 130, 250, 200, "LED 2", { color: RED });
      s.wire([250, 200], [50, 200]);

      s.text(480, 28, "PARALLEL", "middle", "rail");
      s.part("bat", 380, 60, 380, 200, "9 V", { side: -1 });
      s.wire([380, 60], [570, 60]).wire([380, 200], [570, 200]);
      s.part("res", 470, 60, 470, 130, "470 Ω", { side: -1 });
      s.part("led", 470, 130, 470, 200, "", { color: GREEN });
      s.part("res", 570, 60, 570, 130, "470 Ω", { side: -1 });
      s.part("led", 570, 130, 570, 200, "", { color: GREEN });
      s.dot([470, 60], [470, 200]);
      s.flow(10.6, [50, 200], [50, 60], [250, 60], [250, 200], [50, 200]).amp(150, 86, "10.6 mA");
      s.flow(29.8, [470, 200], [380, 200], [380, 60], [470, 60]).amp(425, 52, "29.8 mA");
      s.flow(14.9, [470, 60], [470, 200]);
      s.flow(14.9, [470, 60], [570, 60], [570, 200], [470, 200]).amp(520, 52, "14.9 mA each");
    },
    size: [640, 250],
    steps: [
      "Build the series version first: supply + → 470 Ω resistor → LED 1 → LED 2 → supply −. Each LED's cathode feeds the next part.",
      "Run the simulation and note the brightness. Measure the voltage across each LED with the multimeter.",
      "Pull out LED 1 (or delete one wire). Watch what happens to LED 2.",
      "Now rebuild as parallel: connect one 470 Ω resistor and LED from the + rail to the − rail, then add a second resistor and LED as a separate branch between the same rails.",
      "Run the simulation, then remove one LED again and compare.",
    ],
    expect: "In series both LEDs are a little dimmer (about 10 mA) and both go out if one is removed. In parallel each LED is at full brightness (about 15 mA each) and they work independently.",
    fix: [
      "Both series LEDs dark? Check that they face the same direction: anode toward +.",
      "Parallel LEDs uneven? Each branch needs its own resistor. Sharing one resistor splits the current unevenly.",
    ],
    next: [
      "Add a third LED in series. Does it still light? Work out why from the LED voltages (3 × 2 V).",
      "Turn on Current View and compare the supply current in both builds.",
    ],
    quiz: {
      q: "Two 470 Ω resistors in parallel behave like one resistor of what value?",
      a: "235 Ω. Two equal resistors in parallel give half the value.",
    },
  },

  {
    id: "push-button",
    unit: "dc",
    classes: ["EE 221"],
    title: "Push-button switch",
    level: "Beginner",
    topic: "Switches",
    time: "15 min",
    summary: "Add a button so the LED lights only while you press it.",
    learn: [
      "Open and closed circuits",
      "How a tactile button connects its legs",
      "The difference between momentary and latching switches",
    ],
    theory: `
      <p>A switch is a controlled break in the loop. <b>Open</b> means the path is broken and no current flows. <b>Closed</b> means the path is complete.</p>
      <p>A tactile push-button is <b>momentary</b>: it closes only while pressed. A slide switch is <b>latching</b>: it stays where you leave it. It does not matter where in the loop the switch goes, because breaking a series loop anywhere stops the current everywhere.</p>`,
    formula: {
      eq: "Open switch: I = 0 &nbsp;·&nbsp; Closed switch: I = (9 V − 2 V) ÷ 470 Ω ≈ 15 mA",
      note: "A closed switch is close to 0 Ω, so it barely changes the maths.",
    },
    parts: ["9 V battery", "Tactile push-button", "Resistor, 470 Ω", "LED", "Breadboard and jumper wires"],
    draw(s) {
      s.part("bat", 70, 60, 70, 180, "9 V", { side: -1 });
      s.part("btn", 70, 60, 200, 60, "S1");
      s.part("res", 200, 60, 370, 60, "R1\n470 Ω");
      s.part("led", 370, 60, 370, 180, "LED", { color: GREEN });
      s.wire([370, 180], [70, 180]);
      s.flow(15, [70, 180], [70, 60], [370, 60], [370, 180], [70, 180]).amp(285, 86, "15 mA");
    },
    flowNote: "Shown with the button held down.",
    size: [470, 240],
    steps: [
      "Build the LED circuit from the first LED project, but leave out the wire from the + rail to the resistor.",
      "Place a tactile button across the centre gap of the breadboard so its two sides sit in different rows.",
      "Wire the + rail to one side of the button.",
      "Wire the other side of the button to the free leg of the resistor.",
      "Run the simulation and click the button.",
    ],
    expect: "The LED is off until you press the button, lights while it is held, and goes off when released.",
    fix: [
      "LED always on? Both wires are on the same side of the button. Move one to the opposite side.",
      "LED never on? Check the LED polarity and that the button legs are in rows, not in the power rail.",
    ],
    next: [
      "Swap the button for a slide switch so the LED stays on.",
      "Put two buttons in series: the LED needs both pressed. Then put them in parallel: either one works. You have just built AND and OR logic.",
    ],
    quiz: {
      q: "Does it matter whether the button goes before the resistor or after the LED?",
      a: "No. In a single series loop, a break anywhere stops the current in the whole loop.",
    },
  },

  {
    id: "voltage-divider",
    unit: "dc",
    classes: ["EE 221"],
    title: "Voltage divider",
    level: "Beginner",
    topic: "Resistor networks",
    time: "20 min",
    summary: "Use two resistors to make a smaller voltage, then turn a potentiometer into a dimmer.",
    learn: [
      "How two resistors split a voltage",
      "How to measure a voltage in the simulator",
      "How a potentiometer works as an adjustable divider",
    ],
    theory: `
      <p>Two resistors in series share the supply voltage in proportion to their resistance. The point between them sits at a voltage somewhere between 0 V and the supply. This is a <b>voltage divider</b>, and it appears in almost every circuit, from sensors to volume knobs.</p>
      <p>A <b>potentiometer</b> is a divider in one part: a resistive track with a sliding contact (the wiper). Turning the knob changes the ratio, so the wiper voltage sweeps smoothly from 0 V to the supply.</p>`,
    formula: {
      eq: "V<sub>out</sub> = V<sub>in</sub> × R2 ÷ (R1 + R2)",
      note: "With R1 = R2 = 10 kΩ, V<sub>out</sub> = 9 V × ½ = 4.5 V.",
    },
    parts: ["9 V battery", "Resistor, 10 kΩ × 2", "Potentiometer, 10 kΩ", "Multimeter", "Breadboard and jumper wires"],
    draw(s) {
      s.part("bat", 70, 50, 70, 210, "9 V", { side: -1 });
      s.wire([70, 50], [240, 50]).wire([70, 210], [240, 210]);
      s.part("res", 240, 50, 240, 130, "R1\n10 kΩ", { side: -1 });
      s.part("res", 240, 130, 240, 210, "R2\n10 kΩ", { side: -1 });
      s.wire([240, 130], [340, 130]).dot([240, 130], [240, 210]);
      s.term(340, 130, "Vout (measure here)");
      s.wire([240, 210], [340, 210]);
      s.term(340, 210, "0 V");
      s.flow(0.45, [70, 210], [70, 50], [240, 50], [240, 210], [70, 210]).amp(155, 42, "0.45 mA");
    },
    flowNote: "Measuring Vout takes no current from the divider.",
    size: [500, 260],
    steps: [
      "Connect the supply to the power rails.",
      "Place R1 (10 kΩ) from the + rail to an empty row. Place R2 (10 kΩ) from that same row to the − rail.",
      "Measure the voltage at the row between the two resistors, relative to the − rail. Use the multimeter on DCV with COM on the − rail.",
      "Run the simulation and read the voltage.",
      "Change R2 to 4.7 kΩ, predict the new reading with the formula, then check it.",
      "Replace both resistors with a 10 kΩ potentiometer: outer legs to + and −, middle leg (wiper) is the new output. Turn the knob while watching the reading.",
    ],
    expect: "With two 10 kΩ resistors the output reads 4.5 V. With R2 = 4.7 kΩ it reads about 2.9 V. With the potentiometer, the reading sweeps from 0 V to 9 V as you turn it.",
    fix: [
      "Reads 9 V or 0 V? You are measuring on a rail instead of the middle row.",
      "Reading does not change with the pot? You are measuring an outer leg. Move it to the middle leg.",
    ],
    next: [
      "Make a dimmer: wire the pot's wiper and one outer leg in series with a 470 Ω resistor and an LED.",
      "Find two resistor values that give 3 V from 9 V.",
    ],
    quiz: {
      q: "R1 = 20 kΩ and R2 = 10 kΩ on a 9 V supply. What is V<sub>out</sub>?",
      a: "9 × 10 ÷ (20 + 10) = 3 V.",
    },
  },

  /* ─────────────────────── INTERMEDIATE ─────────────────────── */
  {
    id: "transistor-switch",
    unit: "transistor",
    classes: ["EE 251", "EE 355"],
    title: "Transistor as a switch",
    level: "Intermediate",
    topic: "Transistors",
    time: "25 min",
    summary: "Use a tiny current to control a bigger one: the idea behind every digital chip.",
    learn: [
      "The three terminals of a BJT: base, collector, emitter",
      "How a small base current switches a larger collector current",
      "Why the base needs its own resistor",
    ],
    theory: `
      <p>An NPN transistor is an electrically controlled switch. A small current into the <b>base</b> lets a much larger current flow from <b>collector</b> to <b>emitter</b>. No base current, no collector current.</p>
      <p>The ratio between them is the gain (h<sub>FE</sub>), typically 100 or more. Here about 0.8 mA at the base is enough to switch the 15 mA the LED needs. The 10 kΩ base resistor limits that control current; without it the base would draw too much and the transistor would fail.</p>`,
    formula: {
      eq: "I<sub>B</sub> = (9 V − 0.7 V) ÷ 10 kΩ ≈ 0.83 mA &nbsp;·&nbsp; I<sub>C</sub> ≤ h<sub>FE</sub> × I<sub>B</sub>",
      note: "The base-emitter junction drops about 0.7 V when it is conducting.",
    },
    parts: ["9 V battery", "NPN transistor (e.g. 2N2222 or BC547)", "Resistor, 10 kΩ", "Resistor, 470 Ω", "LED", "Tactile push-button"],
    draw(s) {
      s.part("bat", 60, 50, 60, 250, "9 V", { side: -1 });
      s.wire([60, 50], [400, 50]).wire([60, 250], [400, 250]);
      s.part("led", 400, 50, 400, 110, "LED", { color: RED });
      s.part("res", 400, 110, 400, 170, "R2\n470 Ω");
      const q = s.npn(390, 200, "Q1 NPN");
      s.wire(q.E, [400, 250]);
      s.wire([150, 50], [150, 200]).dot([150, 50]);
      s.part("btn", 150, 200, 240, 200, "S1");
      s.part("res", 240, 200, 360, 200, "R1\n10 kΩ");
      s.text(352, 190, "B", "end", "num").text(416, 172, "C", "start", "num").text(416, 240, "E", "start", "num");
      s.flow(14.5, [60, 250], [60, 50], [400, 50], [400, 250], [60, 250]).amp(390, 144, "14.5 mA", "end");
      s.flow(0.83, [150, 50], [150, 200], [372, 200]).amp(300, 226, "0.83 mA");
    },
    flowNote: "Shown with S1 pressed. The small base current switches the large collector current.",
    size: [520, 290],
    steps: [
      "Connect the supply to the power rails.",
      "Place the NPN transistor so its three legs are in three separate rows. Hover over the legs to see which is base, collector and emitter.",
      "Wire the emitter to the − rail.",
      "Connect the LED's anode to the + rail, its cathode to the 470 Ω resistor, and the resistor's other leg to the collector.",
      "Connect the 10 kΩ resistor to the base. Wire its other leg to one side of the push-button, and the button's other side to the + rail.",
      "Run the simulation and press the button.",
    ],
    expect: "Pressing the button turns the LED on. Current View shows under 1 mA through the button but about 15 mA through the LED.",
    fix: [
      "LED always on? Collector and emitter may be swapped, or the base resistor goes straight to +.",
      "LED never on? Check the transistor is NPN, not PNP, and the emitter really goes to −.",
    ],
    next: [
      "Change R1 to 1 MΩ. The LED dims because the transistor is no longer fully on.",
      "Replace the button with the voltage divider from the divider project and find the base voltage where the LED starts to glow.",
    ],
    quiz: {
      q: "Why not connect the base directly to +9 V?",
      a: "The base-emitter junction acts like a diode with only 0.7 V across it. Without a resistor the current would be huge and destroy the transistor.",
    },
  },

  {
    id: "rc-timing",
    unit: "ac",
    classes: ["EE 223"],
    title: "Capacitor charge and discharge",
    level: "Intermediate",
    topic: "Capacitors",
    time: "30 min",
    summary: "Store energy in a capacitor, release it through an LED, and watch the curve on the scope.",
    learn: [
      "How a capacitor stores and releases charge",
      "What the RC time constant means",
      "How to read a voltage curve on the oscilloscope",
    ],
    theory: `
      <p>A capacitor is like a small rechargeable tank. Connect it to a supply through a resistor and its voltage rises quickly at first, then more slowly as it fills. Disconnect the supply and it holds that voltage until something gives the charge a path out.</p>
      <p>The speed is set by the <b>time constant</b> τ = R × C. After one τ the capacitor reaches about 63% of the supply voltage; after five it is effectively full. Bigger R or bigger C means slower.</p>`,
    formula: {
      eq: "τ = R × C &nbsp;·&nbsp; V(t) = V<sub>s</sub> × (1 − e<sup>−t/RC</sup>)",
      note: "1 kΩ × 1000 µF = 1 second. After 1 s the capacitor is at about 5.7 V.",
    },
    parts: ["9 V battery", "Capacitor, 1000 µF", "Resistor, 1 kΩ × 2", "LED", "Tactile push-button × 2", "Oscilloscope"],
    draw(s) {
      s.part("bat", 60, 60, 60, 240, "9 V", { side: -1 });
      s.part("btn", 60, 60, 170, 60, "S1 charge");
      s.part("res", 170, 60, 290, 60, "R1\n1 kΩ");
      s.part("cap", 290, 60, 290, 240, "C1\n1000 µF");
      s.part("btn", 290, 60, 430, 60, "S2 discharge");
      s.wire([430, 60], [500, 60]);
      s.part("res", 500, 60, 500, 150, "R2\n1 kΩ", { side: -1 });
      s.part("led", 500, 150, 500, 240, "", { color: YELLOW });
      s.wire([500, 240], [60, 240]).dot([290, 60], [290, 240]);
      s.mode("Charging (S1 held)").flow(9, [60, 60], [290, 60], [290, 240], [60, 240], [60, 60]).amp(230, 86, "9 mA, fading");
      s.mode("Discharging (S2 held)").flow(7, [290, 240], [290, 60], [500, 60], [500, 240], [290, 240]).amp(362, 86, "7 mA, fading");
      s.cm = null;
    },
    size: [580, 290],
    flowNote: "Each current is largest at first and fades as the capacitor fills or empties.",
    steps: [
      "Connect the supply to the power rails.",
      "Wire the + rail to button S1, then S1 to R1 (1 kΩ), then R1 to an empty row. Call this row the capacitor row.",
      "Place the 1000 µF capacitor from the capacitor row to the − rail. If it is polarised, the + leg goes to the capacitor row.",
      "From the capacitor row, wire button S2, then R2 (1 kΩ), then the LED down to the − rail.",
      "Open the scope and add the capacitor to it. Set TIME/DIV to about 1 s.",
      "Run the simulation. Hold S1 for five seconds, release, then hold S2.",
    ],
    expect: "Holding S1, the scope trace curves upward and flattens near 9 V. Holding S2, the LED lights brightly then fades out over a couple of seconds as the trace curves back down.",
    fix: [
      "Trace jumps instantly? R1 is missing or bypassed, so the capacitor charges with no resistance.",
      "LED never lights? Check the LED direction and that S2 connects to the capacitor row, not the + rail.",
    ],
    next: [
      "Swap C1 for 100 µF. Everything happens ten times faster.",
      "Change R1 to 10 kΩ and time how long the capacitor takes to reach 5.7 V.",
    ],
    quiz: {
      q: "What is the time constant of a 10 kΩ resistor with a 100 µF capacitor?",
      a: "10,000 × 0.0001 = 1 second. The same as 1 kΩ with 1000 µF.",
    },
  },

  {
    id: "timer-555",
    unit: "ac",
    classes: ["CPE 271"],
    title: "555 timer blinker",
    level: "Intermediate",
    topic: "Timers",
    time: "35 min",
    summary: "Wire up the classic 555 chip to blink an LED on its own, with no code.",
    learn: [
      "How to read an IC's pin numbers",
      "How the 555 uses a charging capacitor to make a clock",
      "How R and C values set the blink rate",
    ],
    theory: `
      <p>The 555 timer watches the voltage on a capacitor. In <b>astable</b> mode, the capacitor charges through R1 and R2 until it reaches ⅔ of the supply; the chip then flips its output low and discharges the capacitor through R2 until it falls to ⅓. Then the cycle repeats, forever.</p>
      <p>This is the capacitor timing project running on a loop: the same RC charging curve, with the chip doing the button-pressing for you. The output on pin 3 is a square wave.</p>`,
    formula: {
      eq: "f = 1.44 ÷ ((R1 + 2 × R2) × C)",
      note: "1.44 ÷ ((10 kΩ + 94 kΩ) × 10 µF) ≈ 1.4 blinks per second.",
    },
    parts: ["9 V battery", "555 timer IC", "Resistor, 10 kΩ", "Resistor, 47 kΩ", "Resistor, 470 Ω", "Capacitor, 10 µF", "LED"],
    draw(s) {
      s.part("bat", 60, 40, 60, 300, "9 V", { side: -1 });
      s.wire([60, 40], [410, 40]).wire([60, 300], [520, 300]);
      const u = s.ic(260, 70, 110, "555", ["DIS|7", "THR|6", "TRIG|2"], ["VCC|8", "RESET|4", "OUT|3", "GND|1"]);
      s.part("res", 150, 40, 150, 90, "R1\n10 kΩ", { side: -1 });
      s.part("res", 150, 90, 150, 180, "R2\n47 kΩ", { side: -1 });
      s.part("cap", 150, 180, 150, 300, "C1\n10 µF", { side: -1 });
      s.wire([150, 90], u.DIS);
      s.wire([150, 180], [210, 180], [210, 114], u.THR);
      s.wire([210, 138], u.TRIG);
      s.wire(u.VCC, [410, 90], [410, 40]);
      s.wire(u.RESET, [410, 114], [410, 90]);
      s.wire(u.GND, [430, 162], [430, 300]);
      s.part("res", u.OUT[0], 138, 520, 138, "R3 470 Ω");
      s.part("led", 520, 138, 520, 300, "LED", { color: RED, side: -1 });
      s.dot([150, 40], [150, 90], [150, 180], [150, 300], [210, 138], [410, 40], [410, 90], [430, 300]);
      s.mode("Output high: C1 charging").flow(0.08, [60, 40], [150, 40], [150, 300]).amp(158, 150, "0.08 mA", "start")
        .flow(11, u.OUT, [520, 138], [520, 300]).amp(468, 160, "11 mA");
      s.mode("Output low: C1 discharging").flow(0.1, [150, 180], [150, 90], u.DIS).amp(158, 150, "0.1 mA", "start");
      s.cm = null;
    },
    size: [580, 340],
    flowNote: "C1 charges slowly through R1 and R2, then empties through R2 into pin 7. The LED is lit only while the output is high.",
    steps: [
      "Place the 555 across the centre gap of the breadboard. Pin 1 is next to the notch or dot; pins count down one side and back up the other.",
      "Power: wire pin 8 (VCC) and pin 4 (RESET) to the + rail, and pin 1 (GND) to the − rail.",
      "Place R1 (10 kΩ) from the + rail to pin 7.",
      "Place R2 (47 kΩ) from pin 7 to pin 6.",
      "Add a jumper wire joining pin 6 to pin 2.",
      "Place C1 (10 µF) from pin 2 to the − rail, with its + leg on pin 2.",
      "Wire pin 3 to the 470 Ω resistor, then the LED, then the − rail. Leave pin 5 unconnected.",
      "Run the simulation.",
    ],
    expect: "The LED blinks about 1.4 times per second, on slightly longer than off. Probe pin 3 with the scope to see a square wave, and pin 2 to see the capacitor ramping between 3 V and 6 V.",
    fix: [
      "LED stuck on or off? Pins 2 and 6 are probably not joined, or pin 4 is not tied to +.",
      "Blinking too fast to see? Check C1 is 10 µF, not 10 nF.",
      "Cannot find the chip? Search the toolbox for “555” or “timer”.",
    ],
    next: [
      "Swap R2 for 100 kΩ, predict the new rate with the formula, then check.",
      "Replace R2 with a potentiometer to make the speed adjustable.",
    ],
    quiz: {
      q: "You want a slower blink. Should you make C1 bigger or smaller?",
      a: "Bigger. A larger capacitor takes longer to charge, so the frequency drops.",
    },
  },

  {
    id: "logic-gates",
    unit: "digital",
    classes: ["CPE 271", "EE 251"],
    title: "Logic gates",
    level: "Intermediate",
    topic: "Digital logic",
    time: "30 min",
    summary: "Test AND, OR, NAND and XOR chips with two buttons and fill in their truth tables.",
    learn: [
      "What logic HIGH and LOW mean as voltages",
      "How AND, OR, NAND and XOR behave",
      "Why inputs need pull-down resistors",
    ],
    theory: `
      <p>Digital circuits use only two voltage levels: <b>HIGH</b> (near the supply, logic 1) and <b>LOW</b> (near 0 V, logic 0). A logic gate looks at its inputs and sets its output by a fixed rule.</p>
      <table class="truth">
        <tr><th>A</th><th>B</th><th>AND</th><th>OR</th><th>NAND</th><th>XOR</th></tr>
        <tr><td>0</td><td>0</td><td>0</td><td>0</td><td>1</td><td>0</td></tr>
        <tr><td>0</td><td>1</td><td>0</td><td>1</td><td>1</td><td>1</td></tr>
        <tr><td>1</td><td>0</td><td>0</td><td>1</td><td>1</td><td>1</td></tr>
        <tr><td>1</td><td>1</td><td>1</td><td>1</td><td>0</td><td>0</td></tr>
      </table>
      <p>An input left unconnected “floats” and can read as either level. A <b>pull-down resistor</b> holds it at LOW until the button connects it to HIGH.</p>`,
    formula: {
      eq: "AND: Y = A · B &nbsp;·&nbsp; OR: Y = A + B &nbsp;·&nbsp; NAND: Y = ¬(A · B) &nbsp;·&nbsp; XOR: Y = A ⊕ B",
      note: "Logic chips want 5 V, not 9 V. Use a 9 V battery feeding a 5 V voltage regulator.",
    },
    parts: ["5 V supply (9 V battery and a 5 V regulator)", "Quad AND gate IC (74HC08)", "OR (74HC32), NAND (74HC00), XOR (74HC86) to compare", "Resistor, 10 kΩ × 2", "Resistor, 330 Ω", "LED", "Tactile push-button × 2"],
    draw(s) {
      s.part("bat", 50, 40, 50, 260, "5 V", { side: -1 });
      s.wire([50, 40], [210, 40]).wire([50, 260], [470, 260]);
      const g = s.gate("and", 300, 120, "¼ 74HC08");
      s.part("btn", 130, 40, 130, 112, "A", { side: -1 });
      s.part("res", 130, 112, 130, 260, "10 kΩ", { side: -1 });
      s.part("btn", 210, 40, 210, 128, "B");
      s.part("res", 210, 128, 210, 260, "10 kΩ");
      s.wire([130, 112], g.a).wire([210, 128], g.b);
      s.part("res", g.out[0], 120, 470, 120, "330 Ω");
      s.part("led", 470, 120, 470, 260, "Y", { color: GREEN });
      s.dot([130, 40], [130, 112], [210, 128], [130, 260], [210, 260]);
      s.text(292, 106, "1", "end", "num").text(292, 142, "2", "end", "num").text(346, 112, "3", "start", "num");
    },
    size: [540, 300],
    steps: [
      "Set up a 5 V supply on the power rails.",
      "Place the AND chip across the centre gap. Wire pin 14 to + and pin 7 to −. The chip will not work without power.",
      "Button A: wire one side to the + rail and the other side to pin 1. Add a 10 kΩ resistor from pin 1 to the − rail.",
      "Button B: do the same on pin 2 with the second 10 kΩ resistor.",
      "Wire pin 3 (the output) to the 330 Ω resistor, then the LED, then the − rail.",
      "Run the simulation. Try all four button combinations and write down when the LED lights.",
      "Swap the chip for the OR, NAND and XOR versions. They share the same pin layout, so no rewiring is needed.",
    ],
    expect: "With the AND chip the LED lights only when both buttons are held. Each other chip matches its column in the truth table above.",
    fix: [
      "Output does nothing? Pins 14 and 7 are the usual culprit: the chip needs power.",
      "Output flickers or is random? A pull-down resistor is missing, leaving an input floating.",
      "Different chip names in your version? Search the toolbox for “AND”, “NAND”, or “74”.",
    ],
    next: [
      "Build a NOT gate from a NAND by joining its two inputs together.",
      "Use three NAND gates to make an OR gate. NAND is “universal”: any logic can be built from it.",
    ],
    quiz: {
      q: "Which gate lights the LED when exactly one button is pressed, but not both?",
      a: "XOR, the “exclusive or”.",
    },
  },

  /* ───────────────────────── ADVANCED ───────────────────────── */
  {
    id: "sr-latch",
    unit: "digital",
    classes: ["CPE 271"],
    title: "A one-bit memory (SR latch)",
    level: "Advanced",
    topic: "Flip-flops",
    time: "35 min",
    summary: "Cross-couple two NAND gates so the circuit remembers which button was pressed last.",
    learn: [
      "How feedback turns logic gates into memory",
      "What set, reset and hold mean",
      "Why this circuit is the root of every flip-flop and RAM cell",
    ],
    theory: `
      <p>So far, outputs depended only on the inputs right now. Feed each gate's output back into the other gate and something new happens: the circuit has two stable states and <b>stays</b> in whichever one it was last pushed into. That is one bit of memory.</p>
      <p>This NAND latch has active-low inputs. Both rest HIGH through pull-up resistors. Pulling SET low forces Q to 1. Pulling RESET low forces Q to 0. With both released, the latch holds. Pressing both together is not allowed: both outputs go HIGH and the result on release is unpredictable.</p>`,
    formula: {
      eq: "Q = ¬(S̅ · Q′) &nbsp;·&nbsp; Q′ = ¬(R̅ · Q)",
      note: "Each output is an input of the other gate. That loop is the memory.",
    },
    parts: ["5 V supply (9 V battery and a 5 V regulator)", "Quad NAND gate IC (74HC00)", "Resistor, 10 kΩ × 2", "Resistor, 330 Ω × 2", "LED × 2", "Tactile push-button × 2"],
    draw(s) {
      const g1 = s.gate("nand", 330, 90), g2 = s.gate("nand", 330, 210);
      s.text(346, 60, "½ 74HC00", "middle", "note");
      // SET input
      s.vcc(220, 38).part("res", 220, 38, 220, 82, "10 kΩ");
      s.part("btn", 130, 82, 220, 82, "SET").gnd(130, 82);
      s.wire([220, 82], g1.a);
      // RESET input
      s.vcc(220, 174).part("res", 220, 174, 220, 218, "10 kΩ");
      s.part("btn", 130, 218, 220, 218, "RESET").gnd(130, 218);
      s.wire([220, 218], g2.b);
      // cross coupling
      s.wire([400, 90], [400, 130], [300, 170], [300, 202], g2.a);
      s.wire([400, 210], [400, 170], [300, 130], [300, 98], g1.b);
      // outputs
      s.part("res", g1.out[0], 90, 500, 90, "Q   330 Ω");
      s.part("led", 500, 90, 500, 160, "", { color: GREEN }).gnd(500, 160);
      s.part("res", g2.out[0], 210, 500, 210, "Q′   330 Ω");
      s.part("led", 500, 210, 500, 280, "", { color: RED }).gnd(500, 280);
      s.dot([220, 82], [220, 218], [400, 90], [400, 210]);
    },
    size: [580, 320],
    steps: [
      "Set up 5 V on the power rails. Place the NAND chip and wire pin 14 to + and pin 7 to −.",
      "SET input: 10 kΩ resistor from the + rail to pin 1. Button from pin 1 to the − rail.",
      "RESET input: 10 kΩ resistor from the + rail to pin 5. Button from pin 5 to the − rail.",
      "Cross-couple the gates: jumper wire from pin 3 (gate 1 output) to pin 4, and another from pin 6 (gate 2 output) to pin 2.",
      "Q output: pin 3 → 330 Ω → green LED → − rail.",
      "Q′ output: pin 6 → 330 Ω → red LED → − rail.",
      "Run the simulation. Tap SET, release, then tap RESET.",
    ],
    expect: "Tapping SET lights the green LED and it stays lit after you let go. Tapping RESET switches to the red LED, which also stays. The two LEDs are always opposite.",
    fix: [
      "LEDs follow the buttons but do not stay? The cross-coupling wires (3→4 and 6→2) are missing.",
      "Both LEDs on? You are holding both buttons, or a pull-up resistor is missing.",
    ],
    next: [
      "Use the two spare NAND gates in the chip to add an “enable” input, making a gated latch.",
      "Find a D flip-flop in the toolbox and compare: it stores its D input on each clock edge.",
    ],
    quiz: {
      q: "With both buttons released, what determines the state of Q?",
      a: "Whichever button was pressed last. The feedback loop holds that state. This is what “memory” means.",
    },
  },

  {
    id: "binary-counter",
    unit: "digital",
    classes: ["CPE 271"],
    title: "4-bit binary counter",
    level: "Advanced",
    topic: "Counters",
    time: "40 min",
    summary: "Feed your 555 clock into a counter chip and watch four LEDs count from 0 to 15 in binary.",
    learn: [
      "How binary numbers work",
      "What a clock signal does in a digital circuit",
      "How to connect one chip's output to another's input",
    ],
    theory: `
      <p>A counter chip is a row of flip-flops (see the latch and flip-flop projects) wired so the stored number goes up by one on every clock pulse. With four outputs it counts 0000 to 1111, which is 0 to 15, then rolls over to zero.</p>
      <p>Each output is one binary digit with a weight: QA = 1, QB = 2, QC = 4, QD = 8. Add the weights of the lit LEDs to read the number. Notice that QA toggles on every pulse, QB at half that rate, QC at a quarter: each output divides the frequency by two.</p>`,
    formula: {
      eq: "Value = 8·QD + 4·QC + 2·QB + 1·QA",
      note: "LEDs showing on-off-on-on (QD…QA) mean 8 + 0 + 2 + 1 = 11.",
    },
    parts: ["5 V supply (9 V battery and a 5 V regulator)", "555 blinker from the 555 project", "4-bit binary counter IC (74HC161)", "Resistor, 330 Ω × 4", "LED × 4"],
    draw(s) {
      const c = s.ic(60, 60, 80, "555", [], ["OUT|3"], { sub: "clock (555 project)" });
      const u = s.ic(270, 60, 130, "74HC161",
        ["CLK|2", "CLR|1", "LOAD|9", "ENP|7", "ENT|10"], ["QA|14", "QB|13", "QC|12", "QD|11"], { pitch: 40 });
      s.wire(c.OUT, u.CLK);
      s.wire(u.CLR, [210, 120], [210, 270]);
      s.wire(u.LOAD, [210, 160]).wire(u.ENP, [210, 200]).wire(u.ENT, [210, 240]);
      s.dot([210, 160], [210, 200], [210, 240]);
      s.text(210, 288, "+5 V", "middle", "rail");
      const names = ["1", "2", "4", "8"];
      ["QA", "QB", "QC", "QD"].forEach((k, i) => {
        const y = u[k][1];
        s.part("res", u[k][0], y, 510, y, "");
        s.part("led", 510, y, 590, y, "", { color: [GREEN, GREEN, YELLOW, RED][i] });
        s.text(604, y + 4, "= " + names[i], "start", "rail");
      });
      s.text(462, 54, "4 × 330 Ω", "middle");
      s.wire([590, 80], [590, 230]).gnd(590, 230).dot([590, 120], [590, 160], [590, 200]);
    },
    size: [660, 310],
    steps: [
      "Rebuild the 555 blinker from the 555 project on a 5 V supply. Check it still blinks.",
      "Place the counter chip. Wire pin 16 to + and pin 8 to −.",
      "Wire the 555's pin 3 to the counter's pin 2 (CLK).",
      "Wire pins 1 (CLR), 9 (LOAD), 7 (ENP) and 10 (ENT) all to the + rail. This tells the chip: do not clear, do not load, do count.",
      "From each output (pins 14, 13, 12, 11) add a 330 Ω resistor and an LED to the − rail. Line the LEDs up with pin 11 (QD) on the left so the number reads normally.",
      "Run the simulation.",
    ],
    expect: "The LEDs count up in binary, one step per blink of the 555: 0000, 0001, 0010, 0011 … 1111, then back to 0000.",
    fix: [
      "Stuck at zero? CLR (pin 1) is not tied to +, or the clock is not reaching pin 2.",
      "Not counting? ENP and ENT must both be HIGH.",
      "No 74HC161 in your toolbox? Any 4-bit binary counter works. Hover over its pins to find clock, reset and the four outputs.",
    ],
    next: [
      "Wire a button from CLR to the − rail (with a 10 kΩ pull-up to +) to make a reset button.",
      "Speed up the 555 and probe QA to QD with the scope to see the frequency halve at each stage.",
    ],
    quiz: {
      q: "The LEDs for 8 and 2 are lit, and the others are off. What number is that?",
      a: "8 + 2 = 10, or 1010 in binary.",
    },
  },

  {
    id: "seven-segment",
    unit: "digital",
    classes: ["CPE 271"],
    title: "Seven-segment display",
    level: "Advanced",
    topic: "Displays",
    time: "35 min",
    summary: "Light the segments of a numeric display by hand and work out the code for every digit.",
    learn: [
      "How a seven-segment display is built from LEDs",
      "The difference between common cathode and common anode",
      "How digits are encoded as segment patterns",
    ],
    theory: `
      <p>A seven-segment display is just seven bar-shaped LEDs, named <b>a</b> to <b>g</b>, in one package. In a <b>common cathode</b> display all the cathodes are joined to one pin that goes to ground, and you light a segment by sending it current through a resistor.</p>
      <table class="truth">
        <tr><th>Digit</th><th>Segments on</th><th>Digit</th><th>Segments on</th></tr>
        <tr><td>0</td><td>a b c d e f</td><td>5</td><td>a c d f g</td></tr>
        <tr><td>1</td><td>b c</td><td>6</td><td>a c d e f g</td></tr>
        <tr><td>2</td><td>a b d e g</td><td>7</td><td>a b c</td></tr>
        <tr><td>3</td><td>a b c d g</td><td>8</td><td>all</td></tr>
        <tr><td>4</td><td>b c f g</td><td>9</td><td>a b c d f g</td></tr>
      </table>
      <p>Each segment is its own LED, so each needs its own resistor.</p>`,
    formula: {
      eq: "R = (5 V − 2 V) ÷ 0.009 A ≈ 330 Ω per segment",
      note: "One shared resistor would make the display dimmer as more segments light.",
    },
    parts: ["5 V supply (9 V battery and a 5 V regulator)", "Seven-segment display (common cathode)", "Resistor, 330 Ω × 7", "DIP switch (8-way) or 7 slide switches"],
    draw(s) {
      const segs = ["a", "b", "c", "d", "e", "f", "g"];
      const u = s.ic(390, 50, 110, "7-SEG", segs, ["COM"], { pitch: 34 });
      s.vcc(110, 46);
      s.wire([110, 46], [110, 274]);
      segs.forEach((k, i) => {
        const y = u[k][1];
        s.part("sw", 110, y, 210, y, "");
        s.part("res", 210, y, u[k][0], y, "");
        if (i > 0 && i < 6) s.dot([110, y]);
      });
      s.text(160, 302, "DIP switch", "middle").text(292, 46, "7 × 330 Ω", "middle");
      s.wire(u.COM, [540, 70], [540, 96]).gnd(540, 96);
      // segment map
      const ox = 588, oy = 160;
      s.add(`<g class="segmap" transform="translate(${ox},${oy})"><path d="M0,0 H40 M44,4 V40 M44,48 V84 M0,88 H40 M-4,48 V84 M-4,4 V40 M0,44 H40"/></g>`);
      [["a", 20, -8], ["b", 56, 26], ["c", 56, 70], ["d", 20, 106], ["e", -16, 70], ["f", -16, 26], ["g", 20, 38]]
        .forEach(([t, x, y]) => s.text(ox + x, oy + y, t, "middle", "rail"));
    },
    size: [680, 320],
    steps: [
      "Set up 5 V on the power rails and place the display across the centre gap.",
      "Hover over the display's pins to find segments a to g and the common pin. Wire the common pin (or both, if it has two) to the − rail.",
      "Place the DIP switch. Wire one side of seven of its switches to the + rail.",
      "From the other side of each switch, add a 330 Ω resistor to one segment pin: switch 1 to a, switch 2 to b, and so on.",
      "Run the simulation. Flip the switches one at a time to learn which is which.",
      "Use the table to show each digit from 0 to 9.",
    ],
    expect: "Each switch lights one segment. Switches b and c together show “1”; all seven show “8”.",
    fix: [
      "Nothing lights? You may have a common anode display. Swap it: common pin to +, switches to −.",
      "Wrong segment lights? Pin layouts vary between displays. Trust the pin labels in CRUMB over the order on the breadboard.",
    ],
    next: [
      "Work out the patterns for the letters A, b, C, d, E and F and spell a word.",
      "CRUMB has no BCD-to-seven-segment decoder chip, so drive the seven segments from seven Arduino pins and write code that shows the digits 0 to 9.",
    ],
    quiz: {
      q: "Which single segment do you turn off to change an 8 into a 0?",
      a: "Segment g, the middle bar.",
    },
  },

  {
    id: "arduino-traffic-light",
    unit: "micro",
    classes: ["CPE 310"],
    title: "Arduino traffic light",
    level: "Advanced",
    topic: "Microcontrollers",
    time: "45 min",
    summary: "Write your first program and let an Arduino Nano run a red-yellow-green light sequence.",
    learn: [
      "What a microcontroller is and how its pins work",
      "The setup() and loop() structure of an Arduino sketch",
      "How software replaces hardware timing chips",
    ],
    theory: `
      <p>A microcontroller is a small computer on a chip. Instead of choosing resistors and capacitors to set behaviour, you write a program. Its pins can be set HIGH (5 V) or LOW (0 V) by code, so each one can drive an LED through a resistor exactly as a logic gate did.</p>
      <p>An Arduino sketch has two parts. <code>setup()</code> runs once at power-on. <code>loop()</code> then runs again and again forever. Compare this to the 555 blinker: changing the blink speed there meant swapping parts; here you change one number.</p>`,
    formula: {
      eq: "R = (5 V − 2 V) ÷ 0.014 A ≈ 220 Ω per LED",
      note: "Keep each pin under 20 mA. Never connect an LED to a pin without a resistor.",
    },
    parts: ["Arduino Nano", "9 V battery", "Resistor, 220 Ω × 3", "LED: red, yellow, green"],
    draw(s) {
      const u = s.ic(210, 60, 130, "Arduino Nano", ["VIN", "GND"], ["D2", "D3", "D4"], { pitch: 40 });
      s.part("bat", 90, 80, 90, 200, "9 V", { side: -1 });
      s.wire([90, 80], u.VIN);
      s.wire(u.GND, [150, 120], [150, 200], [90, 200]);
      const cols = [RED, YELLOW, GREEN], names = ["red", "yellow", "green"];
      ["D2", "D3", "D4"].forEach((k, i) => {
        const y = u[k][1];
        s.part("res", u[k][0], y, 440, y, "");
        s.part("led", 440, y, 520, y, "", { color: cols[i] });
        s.text(534, y + 4, names[i], "start", "rail");
      });
      s.text(398, 54, "3 × 220 Ω", "middle");
      s.wire([520, 80], [520, 200]).gnd(520, 200).dot([520, 120], [520, 160]);
    },
    size: [600, 250],
    code: `// Traffic light: red -> green -> yellow -> red ...
const int RED = 2;
const int YELLOW = 3;
const int GREEN = 4;

void setup() {
  pinMode(RED, OUTPUT);
  pinMode(YELLOW, OUTPUT);
  pinMode(GREEN, OUTPUT);
}

void show(int pin, int ms) {
  digitalWrite(pin, HIGH);  // turn this light on
  delay(ms);                // wait
  digitalWrite(pin, LOW);   // turn it off again
}

void loop() {
  show(RED, 3000);
  show(GREEN, 3000);
  show(YELLOW, 1000);
}`,
    steps: [
      "Place an Arduino Nano across the centre gap of the breadboard.",
      "Power it: supply + to the VIN pin, supply − to a GND pin. Also wire GND to the − rail.",
      "Wire pin D2 → 220 Ω resistor → red LED → − rail.",
      "Repeat for D3 with the yellow LED and D4 with the green LED.",
      "Select the Nano, create a new sketch, and open the code editor.",
      "Replace the sample code with the sketch below and save. It compiles and loads automatically.",
      "Run the simulation.",
    ],
    expect: "Red for 3 seconds, green for 3 seconds, yellow for 1 second, then the sequence repeats.",
    fix: [
      "Nothing happens? Check the code editor's console for a compile error. A missing semicolon is the usual cause.",
      "One LED never lights? Check its direction and that its pin number matches the code.",
      "The code editor menus differ between CRUMB versions. Look for “Edit” or “Script Editor” with the Nano selected.",
    ],
    next: [
      "Add a button on D5 (with a 10 kΩ pull-down) as a pedestrian request that shortens the green.",
      "Rewrite the 555 blinker in code: blink one LED and change the speed with a single number.",
      "Make the yellow LED flash three times before red using a for loop.",
    ],
    quiz: {
      q: "How would you make the red light stay on for 5 seconds?",
      a: "Change show(RED, 3000) to show(RED, 5000). The delay is in milliseconds.",
    },
  },
];
