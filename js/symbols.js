/* Symbol reference on the guide page, drawn with the same kit as the schematics. */
(function () {
  const root = document.getElementById("symbols");
  if (!root || !window.Sch) return;
  const two = (type) => (s) => s.part(type, 14, 36, 106, 36, "");
  const LIST = [
    ["Resistor", "Limits current. The bigger the value, the less current flows.", two("res")],
    ["Potentiometer", "A resistor with a sliding contact (the arrow), so you can tap off any fraction of it.", (s) => { s.part("pot", 60, 8, 60, 64, ""); const w = s.wiper(60, 36, 1, 0); s.wire(w, [104, 36]); }],
    ["Capacitor", "Stores charge. Blocks steady current but lets changes through.", two("cap")],
    ["Inductor", "A coil that resists changes in current.", two("ind")],
    ["Battery or DC supply", "The long plate is +. Supplies a steady voltage.", (s) => s.part("bat", 60, 8, 60, 64, "")],
    ["Signal generator", "Supplies a voltage that keeps changing, such as a sine wave.", (s) => s.part("src", 60, 6, 60, 66, "")],
    ["Switch", "Stays open or closed until you flip it.", two("sw")],
    ["Push-button", "Connects only while you hold it down.", two("btn")],
    ["Diode", "Lets current through one way only, in the direction the triangle points.", two("diode")],
    ["Zener diode", "A diode made to hold a fixed voltage when connected backwards.", two("zener")],
    ["LED", "A diode that lights up. The arrows are the light leaving it.", (s) => s.part("led", 14, 42, 106, 42, "", { color: "#e5484d" })],
    ["NPN transistor", "A small current into the base (left) controls a larger one from collector to emitter.", (s) => s.npn(56, 36)],
    ["N-channel MOSFET", "A voltage on the gate (left) switches the path from drain to source.", (s) => s.mos("n", 58, 36)],
    ["P-channel MOSFET", "Like the N-channel type but turns on when the gate is pulled low. The circle marks it.", (s) => s.mos("p", 58, 36)],
    ["Op-amp", "Amplifies the difference between its + and − inputs.", (s) => s.opamp(32, 36, "", true)],
    ["AND gate", "Output is 1 only when both inputs are 1.", (s) => s.gate("and", 36, 36)],
    ["OR gate", "Output is 1 when either input is 1.", (s) => s.gate("or", 36, 36)],
    ["NOT gate", "Flips its input. The small circle always means “inverted”.", (s) => s.gate("not", 36, 36)],
    ["NAND gate", "An AND gate with its output inverted.", (s) => s.gate("nand", 36, 36)],
    ["XOR gate", "Output is 1 when the inputs differ.", (s) => s.gate("xor", 36, 36)],
    ["Chip (IC)", "A box with labelled pins. Small blue numbers are the pin numbers on the real part.", (s) => s.ic(38, 12, 44, "", ["A", "B"], ["Y"], { pitch: 22 })],
    ["Ground", "The 0 V point every voltage is measured from. Connect it to the − side of the supply.", (s) => s.wire([60, 12], [60, 34]).gnd(60, 34)],
    ["Supply rail", "A connection to the + side of the supply, drawn this way to avoid long wires.", (s) => s.vcc(60, 40, "+5 V").wire([60, 40], [60, 64])],
    ["Joined wires", "A dot means the wires are connected.", (s) => s.wire([20, 36], [100, 36]).wire([60, 10], [60, 62]).dot([60, 36])],
    ["Crossing wires", "No dot means they pass over each other without connecting.", (s) => s.wire([20, 36], [100, 36]).wire([60, 10], [60, 62])],
    ["Terminal", "A named point to measure at or connect to, such as Vout.", (s) => s.wire([20, 36], [56, 36]).term(56, 36, "Vout")],
  ];
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  root.innerHTML = LIST.map(([name, what, draw]) => {
    const s = new window.Sch(120, 72, name + " symbol");
    draw(s);
    return `<div class="sym-row"><span class="sym-fig">${s.svg()}</span><span><b>${esc(name)}</b>${esc(what)}</span></div>`;
  }).join("");
})();
