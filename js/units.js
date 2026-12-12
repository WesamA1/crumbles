/* Course structure: units appear on the home page in this order. */
window.CLASSES = ["EE 221", "EE 223", "EE 251", "EE 355", "CPE 271", "CPE 310"];

window.UNITS = [
  { id: "signals", title: "1 · Signals",
    blurb: "Start here. What a signal is, how to see one, and the difference between analog and digital." },
  { id: "dc", title: "2 · DC foundations",
    blurb: "Voltage, current and resistance, and the laws that let you predict any resistor circuit." },
  { id: "ac", title: "3 · Signals that change: capacitors, inductors and AC",
    blurb: "Circuits with memory: charging, timing, filtering, ringing and resonance." },
  { id: "opamp", title: "4 · Op-amps: making signals bigger",
    blurb: "One chip and two resistors let you amplify, add or compare signals." },
  { id: "diode", title: "5 · Diodes: one-way signals",
    blurb: "The first non-linear part. Learn its curve, then use it to rectify, regulate and compute." },
  { id: "transistor", title: "6 · Transistors: signals controlling signals",
    blurb: "BJTs and MOSFETs as switches and amplifiers, and how logic gates are built from them." },
  { id: "digital", title: "7 · Digital logic: signals as ones and zeros",
    blurb: "From single gates to adders, memory, counters and displays." },
  { id: "micro", title: "8 · Microcontrollers: signals from code",
    blurb: "Replace hardware with code: outputs, inputs, analog readings and state machines." },
];
