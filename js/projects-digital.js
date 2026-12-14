/* More digital logic and microcontroller projects. Loaded after projects.js. */
window.PROJECTS.push(
  {
    id: "half-adder",
    unit: "digital",
    after: "logic-gates",
    classes: ["CPE 271"],
    title: "Adding with gates: the half adder",
    level: "Intermediate",
    topic: "Digital logic",
    time: "30 min",
    summary: "Wire two gates so that a circuit adds two binary digits. This is where computer arithmetic starts.",
    learn: [
      "How binary addition produces a sum and a carry",
      "What an XOR gate does",
      "How a truth table becomes a circuit",
    ],
    theory: `
      <p>Adding two one-bit numbers has four cases: 0+0 = 0, 0+1 = 1, 1+0 = 1 and 1+1 = 10 in binary (two). The result needs two output bits: a <b>sum</b> and a <b>carry</b>.</p>
      <p>Look at each output as its own truth table. The carry is 1 only when both inputs are 1: an AND gate. The sum is 1 when the inputs differ: that is the <b>XOR</b> (exclusive OR) gate. Two gates and you have an adder.</p>`,
    formula: {
      eq: "SUM = A XOR B &nbsp;·&nbsp; CARRY = A AND B",
      note: "It is a “half” adder because it has no input for a carry arriving from a previous column.",
    },
    parts: ["5 V supply (9 V battery and a 5 V regulator)", "XOR gate IC, 74HC86", "AND gate IC, 74HC08", "Slide switch × 2", "Resistor, 10 kΩ × 2", "LED × 2", "Resistor, 470 Ω × 2"],
    draw(s) {
      const x = s.gate("xor", 250, 80, "XOR");
      const a = s.gate("and", 250, 180, "AND");
      s.term(80, 60, "A", "end").term(80, 120, "B", "end");
      s.wire([80, 60], [205, 60], [205, 72], x.a);
      s.wire([80, 120], [205, 120], [205, 88], x.b);
      s.wire([130, 60], [130, 172], a.a).wire([165, 120], [165, 188], a.b);
      s.dot([130, 60], [165, 120]);
      s.wire(x.out, [350, 80]).term(350, 80, "SUM");
      s.wire(a.out, [350, 180]).term(350, 180, "CARRY");
    },
    size: [460, 240],
    steps: [
      "Place the XOR and AND chips across the centre gap. Power each one: its supply pin to +5 V and its ground pin to the − rail.",
      "Make inputs A and B: each a slide switch to +5 V with a 10 kΩ pull-down to ground.",
      "Wire A and B to the two inputs of one XOR gate, and also to the two inputs of one AND gate.",
      "Put an LED and 470 Ω resistor from each gate output to ground. Label them SUM and CARRY.",
      "Run the simulation and try all four switch combinations.",
    ],
    expect: "00 → both LEDs off. 01 and 10 → SUM on. 11 → SUM off and CARRY on: binary 10, which is two.",
    fix: [
      "Outputs never change? The chips have no power. Check the supply and ground pins in the Inspector.",
      "SUM on for 11? You have used an OR gate, not XOR.",
    ],
    next: [
      "Build a full adder: two half adders plus an OR gate, giving a third input for carry-in.",
      "Chain two full adders to add a pair of two-bit numbers.",
    ],
    quiz: {
      q: "A = 1 and B = 1. What are SUM and CARRY, and what number do they represent together?",
      a: "SUM = 0, CARRY = 1. Read as carry then sum that is binary 10, which is two.",
    },
    refs: ["CPE 271 extends this to full adders, ripple-carry adders and the ALU."],
  },

  {
    id: "multiplexer",
    unit: "digital",
    after: "half-adder",
    classes: ["CPE 271"],
    title: "Multiplexer: a switch made of logic",
    level: "Intermediate",
    topic: "Digital logic",
    time: "35 min",
    summary: "Use a select signal to choose which of two inputs reaches the output.",
    learn: [
      "What a multiplexer does and why digital systems are full of them",
      "How to build a function from AND, OR and NOT",
      "How one signal can control the path of another",
    ],
    theory: `
      <p>A <b>multiplexer</b> (mux) is a selector. It has several data inputs, one output, and a select input that decides which data input gets through. Processors use them constantly to route data.</p>
      <p>A two-input mux needs four gates. Each AND gate acts as a door: it passes its data input only when its other input is 1. One door is opened by S, the other by NOT S, so exactly one is open. The OR gate merges the two doors into one output.</p>`,
    formula: {
      eq: "Y = (A AND NOT S) OR (B AND S)",
      note: "S = 0 selects A. S = 1 selects B.",
    },
    parts: ["5 V supply (9 V battery and a 5 V regulator)", "AND gate IC, 74HC08", "OR gate IC, 74HC32", "NOT gate (inverter) IC", "Slide switch × 3", "Resistor, 10 kΩ × 3", "LED and 470 Ω resistor"],
    draw(s) {
      const n = s.gate("not", 160, 110);
      const g1 = s.gate("and", 270, 70);
      const g2 = s.gate("and", 270, 150);
      const o = s.gate("or", 400, 110);
      s.term(70, 62, "A", "end").term(70, 110, "S", "end").term(70, 180, "B", "end");
      s.wire([70, 62], g1.a);
      s.wire([70, 110], n.a);
      s.wire(n.out, [230, 110], [230, 78], g1.b);
      s.wire([120, 110], [120, 142], g2.a).dot([120, 110]);
      s.wire([70, 180], [240, 180], [240, 158], g2.b);
      s.wire(g1.out, [350, 70], [350, 102], o.a);
      s.wire(g2.out, [350, 150], [350, 118], o.b);
      s.wire(o.out, [480, 110]).term(480, 110, "Y");
    },
    size: [560, 220],
    steps: [
      "Place and power the AND, OR and NOT chips.",
      "Make three switch inputs with pull-down resistors: A, B and S.",
      "Wire S into a NOT gate.",
      "First AND gate: inputs A and NOT S. Second AND gate: inputs B and S.",
      "Wire both AND outputs into an OR gate. Its output is Y: add an LED and 470 Ω resistor to ground.",
      "Run the simulation. With S = 0, toggle A and B and see which one the LED follows. Then set S = 1 and repeat.",
    ],
    expect: "With S low, the LED copies switch A and ignores B. With S high, it copies B and ignores A.",
    fix: [
      "LED follows both inputs? S and NOT S are swapped or the same signal feeds both AND gates.",
      "LED never lights? Check each chip's power pins.",
    ],
    next: [
      "Feed A from a slow square wave and B from a fast one. S now picks which blink rate reaches the LED.",
      "Design a four-input mux. How many select lines does it need?",
    ],
    quiz: {
      q: "A = 1, B = 0, S = 1. What is Y?",
      a: "0. S = 1 selects B, and B is 0.",
    },
  },

  {
    id: "d-flip-flop",
    unit: "digital",
    after: "sr-latch",
    classes: ["CPE 271"],
    title: "D flip-flop and the clock divider",
    level: "Advanced",
    topic: "Sequential logic",
    time: "40 min",
    summary: "Meet the memory element behind every register, then make it halve the frequency of a clock signal.",
    learn: [
      "What a clock signal is and what “edge-triggered” means",
      "How a D flip-flop stores one bit",
      "How feeding the output back makes a divide-by-two",
    ],
    theory: `
      <p>The SR latch changes whenever its inputs do. In a real computer that would be chaos, so memory is synchronised to a <b>clock</b>: a steady square wave, the simplest signal from unit 1. A <b>D flip-flop</b> looks at its D input only at the instant the clock rises, copies it to Q, and holds it until the next rising edge.</p>
      <p>Feed Q back to D through a NOT gate and each clock edge loads the opposite of what is stored. Q flips once per clock cycle, so it completes one full cycle for every two of the clock: the frequency is halved. Chain several and you have a binary counter.</p>
      <p>CRUMB's D flip-flop chip is the 74HC273, which holds eight of them sharing one clock. This project uses just one.</p>`,
    formula: {
      eq: "f<sub>Q</sub> = f<sub>clock</sub> ÷ 2",
      note: "Each extra flip-flop in the chain halves the frequency again.",
    },
    parts: ["5 V supply (9 V battery and a 5 V regulator)", "D flip-flop register IC, 74HC273", "NOT gate (inverter) IC", "Clock: signal generator square wave, or a 555 blinker", "LED × 2", "Resistor, 470 Ω × 2", "Scope"],
    draw(s) {
      const u = s.ic(230, 90, 110, "74HC273 (one of 8)", ["D|3", "CLK|11"], ["Q|2"], { pitch: 40 });
      const n = s.gate("not", 120, 110);
      s.wire(n.out, u.D);
      s.wire(u.Q, [384, 110], [384, 40], [90, 40], [90, 110], n.a);
      s.wire([110, 150], u.CLK).term(110, 150, "CLK", "end");
      s.part("res", 384, 110, 480, 110, "470 Ω");
      s.part("led", 480, 110, 480, 180, "", { color: GREEN }).gnd(480, 180);
      s.dot([384, 110]);
      s.text(285, 196, "reset (pin 1) tied to +5 V", "middle", "note");
    },
    size: [560, 230],
    steps: [
      "Place the 74HC273 and connect its power pins: 20 to +5 V, 10 to ground.",
      "Tie its reset pin (pin 1, active-low) to +5 V so the chip is free to store data.",
      "Connect a clock to pin 11: a 0 to 5 V square wave at 2 Hz from the signal generator, or the output of the 555 blinker. Add an LED and 470 Ω resistor on the clock so you can see it.",
      "Place the NOT gate chip and power it. Wire Q (pin 2) to a NOT gate input, and that gate's output to D (pin 3).",
      "Connect Q through 470 Ω to a second LED.",
      "Run the simulation and compare the two LEDs. Then view both signals on the scope.",
    ],
    expect: "The clock LED blinks twice a second. The Q LED blinks once a second, and it changes only at the moments the clock LED turns on.",
    fix: [
      "Q never changes? Reset (pin 1) is being held low, or the clock is not reaching pin 11.",
      "Q copies the clock exactly? D is wired to the clock instead of to the NOT gate.",
      "CRUMB reports a short circuit with the signal generator connected? Two sources are fighting: use the 555 blinker as the clock instead.",
    ],
    next: [
      "Use Q as the clock for a second flip-flop on the same idea (a second chip, since all eight bits of one 74HC273 share a clock). Its output runs at a quarter of the original frequency.",
      "Remove the NOT gate and drive D from a switch. Change D between clock edges and watch Q wait for the edge.",
      "CRUMB also has the 74HC107, a JK flip-flop. Tie J and K high and it toggles on every clock without needing the NOT gate.",
    ],
    quiz: {
      q: "A 1 kHz clock passes through three divide-by-two stages. What is the output frequency?",
      a: "1000 ÷ 2 ÷ 2 ÷ 2 = 125 Hz.",
    },
    refs: ["CPE 271 builds registers, counters and state machines from D flip-flops."],
  },

  /* ───────────────────────── MICROCONTROLLERS ───────────────────────── */
  {
    id: "arduino-button",
    unit: "micro",
    classes: ["CPE 310"],
    title: "Arduino input: button and state",
    level: "Advanced",
    topic: "Microcontrollers",
    time: "40 min",
    summary: "Read a digital signal into a program and make each press toggle an LED.",
    learn: [
      "How a program reads a pin with digitalRead()",
      "How to detect the moment a signal changes, not just its level",
      "How a variable gives a program memory",
    ],
    theory: `
      <p>So far the Arduino has only produced signals. Now it reads one. A pin set as an input reports HIGH or LOW, exactly the digital signal from unit 1. The pull-down resistor makes sure the pin reads LOW when the button is open.</p>
      <p>To toggle on each press, the program must notice the <b>edge</b>: the moment the reading goes from LOW to HIGH. It does that by remembering the previous reading and comparing. That stored value is <b>state</b>, the software version of the latch and flip-flop you built from gates.</p>`,
    formula: {
      eq: "Rising edge: now == HIGH and before == LOW",
      note: "A real button bounces for a few milliseconds. The short delay ignores the bounce.",
    },
    parts: ["Arduino Nano", "9 V battery", "Tactile push-button", "Resistor, 10 kΩ", "LED", "Resistor, 220 Ω"],
    draw(s) {
      const u = s.ic(240, 70, 130, "Arduino Nano", ["5V", "D2", "GND"], ["D8"], { pitch: 50 });
      s.part("btn", 100, 90, 200, 90, "S1");
      s.wire([200, 90], u["5V"]);
      s.wire([100, 90], [100, 140], u.D2);
      s.part("res", 100, 140, 100, 230, "10 kΩ", { side: -1 }).gnd(100, 230);
      s.dot([100, 140]);
      s.wire(u.GND, [200, 190], [200, 230]).gnd(200, 230);
      s.part("res", u.D8[0], 90, 470, 90, "220 Ω");
      s.part("led", 470, 90, 470, 170, "", { color: BLUE }).gnd(470, 170);
      s.text(250, 250, "power: 9 V supply to VIN and GND", "start", "note");
      s.flow(0.5, u["5V"], [100, 90], [100, 230]).amp(114, 200, "0.5 mA", "start");
      s.flow(9, u.D8, [470, 90], [470, 170]).amp(420, 112, "9 mA");
    },
    size: [560, 270],
    flowNote: "Shown with the button pressed and the LED on.",
    code: `// Each press of the button toggles the LED.
const int BUTTON = 2;
const int LED = 8;

bool ledOn = false;      // the state we remember
int before = LOW;        // the previous button reading

void setup() {
  pinMode(BUTTON, INPUT);
  pinMode(LED, OUTPUT);
}

void loop() {
  int now = digitalRead(BUTTON);

  if (now == HIGH && before == LOW) {   // rising edge: just pressed
    ledOn = !ledOn;                     // flip the state
    digitalWrite(LED, ledOn ? HIGH : LOW);
    delay(20);                          // ignore contact bounce
  }

  before = now;
}`,
    steps: [
      "Place the Nano and power it: supply + to VIN, supply − to GND.",
      "Wire the button between the Nano's 5V pin and pin D2.",
      "Add a 10 kΩ pull-down resistor from D2 to ground.",
      "Wire D8 → 220 Ω → LED → ground.",
      "Open the Nano's code editor, paste in the sketch below and save.",
      "Run the simulation. Press the button several times.",
    ],
    expect: "Each press flips the LED: on, off, on. Holding the button down does nothing more, because only the press itself counts.",
    fix: [
      "LED flickers or toggles at random? The pull-down resistor is missing, so D2 floats.",
      "LED only lit while the button is held? The edge test is missing: check the if line.",
      "Compile error? Check the code editor's console for the line number.",
      "Nano not running at all? The board needs real power: check the battery reaches VIN and GND.",
    ],
    next: [
      "Count the presses in a variable and print it with Serial.println(). Open the serial monitor to watch it.",
      "Remove the resistor and use pinMode(BUTTON, INPUT_PULLUP) with the button wired to ground. The logic is now inverted: fix the code to match.",
    ],
    quiz: {
      q: "Why compare the reading with the previous one instead of just checking for HIGH?",
      a: "loop() runs thousands of times while the button is held. Checking only the level would toggle the LED on every pass.",
    },
    refs: ["CPE 310 does the same thing at register level: configuring GPIO direction, reading input bits, and later replacing the polling loop with an interrupt."],
  },

  {
    id: "arduino-analog",
    unit: "micro",
    classes: ["CPE 310"],
    title: "Arduino analog: read a knob, dim an LED",
    level: "Advanced",
    topic: "Microcontrollers",
    time: "45 min",
    summary: "Bring an analog signal into a digital system, process it in code, and send an analog-like signal back out.",
    learn: [
      "How an analog-to-digital converter turns a voltage into a number",
      "How PWM fakes an analog output with a fast digital signal",
      "How to print measurements to the serial monitor",
    ],
    theory: `
      <p>This project closes the loop on the whole course. The potentiometer makes an <b>analog</b> signal. The Arduino's <b>analog-to-digital converter</b> (ADC) measures it and reports a number from 0 (0 V) to 1023 (5 V). Now it is digital data and code can do anything with it.</p>
      <p>To get back out, the Arduino uses <b>pulse-width modulation</b>: a square wave that is HIGH for an adjustable fraction of each cycle. Switch fast enough and an LED, or your eye, responds to the average. A 25% duty cycle looks like a quarter brightness.</p>`,
    formula: {
      eq: "ADC reading = V<sub>in</sub> ÷ 5 V × 1023 &nbsp;·&nbsp; average out = duty × 5 V",
      note: "analogWrite() takes 0 to 255, so the sketch divides the reading by 4.",
    },
    parts: ["Arduino Nano", "9 V battery", "Potentiometer, 10 kΩ", "LED", "Resistor, 220 Ω", "Oscilloscope"],
    draw(s) {
      const u = s.ic(240, 70, 130, "Arduino Nano", ["5V", "A0", "GND"], ["D9"], { pitch: 50 });
      s.part("pot", 110, 60, 110, 220, "10 kΩ\npot", { side: -1 });
      const w = s.wiper(110, 140, 1, 0);
      s.wire(w, u.A0);
      s.wire([110, 60], [190, 60], [190, 90], u["5V"]);
      s.wire(u.GND, [200, 190], [200, 220], [110, 220]).gnd(155, 220).dot([155, 220]);
      s.part("res", u.D9[0], 90, 470, 90, "220 Ω");
      s.part("led", 470, 90, 470, 170, "", { color: YELLOW }).gnd(470, 170);
      s.wire([362, 90], [362, 50]).term(362, 50, "scope").dot([362, 90]);
    },
    size: [560, 270],
    code: `// Read a potentiometer and set LED brightness to match.
const int KNOB = A0;
const int LED = 9;       // D9 supports PWM

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int reading = analogRead(KNOB);       // 0 to 1023
  float volts = reading * 5.0 / 1023;   // back to volts

  analogWrite(LED, reading / 4);        // 0 to 255 duty

  Serial.print("reading ");
  Serial.print(reading);
  Serial.print("  volts ");
  Serial.println(volts);
  delay(200);
}`,
    steps: [
      "Place the Nano and power it: supply + to VIN, supply − to GND.",
      "Wire the potentiometer's outer legs to the Nano's 5V and GND pins, and its wiper to A0.",
      "Wire D9 → 220 Ω → LED → ground.",
      "Paste the sketch into the Nano's code editor and save.",
      "Run the simulation and turn the knob. Watch the LED and the serial monitor.",
      "Probe D9 with the scope. Turn the knob and watch the pulse width change while the frequency stays the same.",
    ],
    expect: "The LED brightness follows the knob. The serial monitor prints a reading from 0 to 1023 and the matching voltage. On the scope, D9 is a square wave whose HIGH time grows as you turn the knob up.",
    fix: [
      "Reading stuck at 0 or 1023? The wiper is on the wrong leg, or an outer leg is not connected.",
      "LED only on or off, never dim? Use a PWM-capable pin such as D9.",
      "No text in the log? Serial.begin(9600) must be in setup().",
    ],
    next: [
      "Add an RC low-pass filter (10 kΩ and 10 µF) on D9 and probe after it. The PWM becomes a smooth, real analog voltage.",
      "Make it a thermostat-style state machine: LED fully on below one reading, off above a higher one, unchanged in between. That gap is hysteresis, as in the Schmitt trigger.",
    ],
    quiz: {
      q: "The knob is set to 2.5 V. What does analogRead() return, and what duty cycle does the LED get?",
      a: "About 512, which gives analogWrite(128): a duty cycle of about 50%.",
    },
    refs: ["CPE 310 covers the ADC, timers and UART that sit behind analogRead(), analogWrite() and Serial."],
  }
);
