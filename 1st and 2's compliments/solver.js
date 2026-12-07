// Solver page: reads the form, calls solveProblem(), shows the steps and keeps a history.

const TYPES = {
  ones:     { name: "1's complement",          l1: "Binary number",                    ph1: "e.g. 10110100" },
  twos:     { name: "2's complement",          l1: "Binary number",                    ph1: "e.g. 01011010" },
  dec2twos: { name: "Decimal to 2's complement", l1: "Decimal number",                 ph1: "e.g. -25" },
  twos2dec: { name: "2's complement to decimal", l1: "Binary number (2's complement)", ph1: "e.g. 11100111" },
  subtract: { name: "Subtraction (A - B)",     l1: "Number A (decimal)", l2: "Number B (decimal)", ph1: "e.g. 9",   ph2: "e.g. 5",  two: true },
  overflow: { name: "Addition (A + B)",        l1: "Number A (decimal)", l2: "Number B (decimal)", ph1: "e.g. 100", ph2: "e.g. 50", two: true },
};

const form = document.getElementById("solver-form");
const typeEl = document.getElementById("type");
const bitsEl = document.getElementById("bits");
const bitsNote = document.getElementById("bits-note");
const in1 = document.getElementById("in1");
const in2 = document.getElementById("in2");
const second = document.getElementById("second");
const label1 = document.getElementById("label1");
const label2 = document.getElementById("label2");
const result = document.getElementById("result");
const historyEl = document.getElementById("history");

// Change labels depending on the problem type
function applyType() {
  const t = TYPES[typeEl.value];
  label1.textContent = t.l1;
  in1.placeholder = t.ph1;
  second.hidden = !t.two;
  if (t.two) {
    label2.textContent = t.l2;
    in2.placeholder = t.ph2;
  }
  const fixed = typeEl.value === "twos2dec";
  bitsEl.disabled = fixed;
  bitsNote.textContent = fixed ? "The bit length is the number of bits you type." : "";
}

// ----- History (saved in the browser) -----
const KEY = "bitflip-history";

function loadHistory() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch (e) { return []; }
}

function saveHistory(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); }
  catch (e) { /* storage not available, ignore */ }
}

function renderHistory() {
  historyEl.innerHTML = "";
  const list = loadHistory();
  if (list.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No problems solved yet.";
    historyEl.appendChild(li);
    return;
  }
  list.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item.text;
    const span = document.createElement("span");
    span.textContent = item.answer;
    li.appendChild(span);
    historyEl.appendChild(li);
  });
}

// ----- Solve -----
function solve() {
  const type = typeEl.value;
  const bits = Number(bitsEl.value);
  const r = solveProblem(type, in1.value, in2.value, bits);
  renderResult(result, r);

  if (!r.error) {
    const t = TYPES[type];
    const inputs = t.two ? `${in1.value.trim()} and ${in2.value.trim()}` : in1.value.trim();
    const bitsText = type === "twos2dec" ? "" : ` (${bits}-bit)`;
    const list = loadHistory();
    list.unshift({ text: `${t.name}: ${inputs}${bitsText}`, answer: r.answer });
    saveHistory(list.slice(0, 10));
    renderHistory();
  }
}

form.addEventListener("submit", e => {
  e.preventDefault();
  solve();
});

typeEl.addEventListener("change", () => {
  applyType();
  result.innerHTML = "";
});

// Example buttons
document.querySelectorAll(".chip").forEach(chip => {
  chip.addEventListener("click", () => {
    typeEl.value = chip.dataset.type;
    bitsEl.value = chip.dataset.bits;
    applyType();
    in1.value = chip.dataset.v1 || "";
    in2.value = chip.dataset.v2 || "";
    solve();
  });
});

document.getElementById("clear-history").addEventListener("click", () => {
  saveHistory([]);
  renderHistory();
});

applyType();
renderHistory();
