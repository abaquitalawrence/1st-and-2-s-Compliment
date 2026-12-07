// Home page demo: tap the bits and see the 1's and 2's complement update.

const bits = [0, 1, 0, 1, 1, 0, 1, 0];   // starting 8-bit number

const originalEl = document.getElementById("original");
const onesEl = document.getElementById("ones");
const twosEl = document.getElementById("twos");
const valueEl = document.getElementById("value");

// Build the buttons and output boxes once
const buttons = bits.map((_, i) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "bit";
  btn.addEventListener("click", () => {
    bits[i] = bits[i] === 1 ? 0 : 1;
    update();
  });
  originalEl.appendChild(btn);
  return btn;
});

const onesBoxes = makeBoxes(onesEl);
const twosBoxes = makeBoxes(twosEl);

function makeBoxes(container) {
  return bits.map(() => {
    const span = document.createElement("span");
    span.className = "out-bit";
    container.appendChild(span);
    return span;
  });
}

// Add 1 to a bit array (most significant bit first)
function addOne(arr) {
  const result = [...arr];
  for (let i = result.length - 1; i >= 0; i--) {
    if (result[i] === 0) {
      result[i] = 1;
      break;
    }
    result[i] = 0;   // 1 + 1 = 0, carry 1 to the next bit
  }
  return result;
}

// Read a bit array as a signed 2's complement number
function toSigned(arr) {
  const unsigned = parseInt(arr.join(""), 2);
  return arr[0] === 1 ? unsigned - 2 ** arr.length : unsigned;
}

function update() {
  const ones = bits.map(b => (b === 1 ? 0 : 1));
  const twos = addOne(ones);

  buttons.forEach((btn, i) => {
    btn.textContent = bits[i];
    btn.setAttribute("aria-pressed", bits[i] === 1);
    btn.setAttribute("aria-label", `Bit ${bits.length - 1 - i} is ${bits[i]}. Press to flip.`);
  });

  ones.forEach((b, i) => {
    onesBoxes[i].textContent = b;
    onesBoxes[i].classList.toggle("flipped", b !== bits[i]);
  });

  twos.forEach((b, i) => {
    twosBoxes[i].textContent = b;
    twosBoxes[i].classList.toggle("flipped", b !== bits[i]);
  });

  valueEl.textContent =
    `As an 8-bit signed number: ${toSigned(bits)} and its 2's complement is ${toSigned(twos)}.`;
}

update();
