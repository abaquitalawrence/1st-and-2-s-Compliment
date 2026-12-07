// Shared binary-complement logic used by the Solver and Practice pages.

function isBinary(s) { return /^[01]+$/.test(s); }
function flip(s) { return [...s].map(b => (b === "1" ? "0" : "1")).join(""); }
function padTo(s, n) { return s.padStart(n, "0"); }
function group(s) { return s.replace(/(.{4})/g, "$1 ").trim(); }
function range(n) { return { min: -(2 ** (n - 1)), max: 2 ** (n - 1) - 1 }; }

function toSigned(s) {
  const u = parseInt(s, 2);
  return s[0] === "1" ? u - 2 ** s.length : u;
}

// Add 1 to a binary string
function addOne(s) {
  const a = [...s];
  let i = a.length - 1;
  while (i >= 0) {
    if (a[i] === "0") { a[i] = "1"; break; }
    a[i] = "0";
    i--;
  }
  return { result: a.join(""), carryOut: i < 0 };
}

// Add two binary strings of the same length
function addBin(a, b) {
  let carry = 0;
  const out = [];
  for (let i = a.length - 1; i >= 0; i--) {
    const s = Number(a[i]) + Number(b[i]) + carry;
    out.unshift(s % 2);
    carry = s >> 1;
  }
  return { result: out.join(""), carryOut: carry === 1 };
}

function parseDec(v) {
  if (!v) return { error: "Please type a number." };
  if (!/^[+-]?\d+$/.test(v)) return { error: "Please type a whole number, like 25 or -25." };
  return { n: parseInt(v, 10) };
}

// Decimal -> 2's complement, with steps
function decToTwos(n, bits) {
  const { min, max } = range(bits);
  if (n < min || n > max) {
    return { error: `${n} does not fit in ${bits} bits. The range for ${bits} bits is ${min} to ${max}.` };
  }
  const steps = [];
  if (n >= 0) {
    const bin = padTo(n.toString(2), bits);
    steps.push(`${n} is not negative, so just write it in binary using ${bits} bits: ${group(bin)}`);
    return { bin, steps };
  }
  const pos = padTo((-n).toString(2), bits);
  steps.push(`${n} is negative. Write ${-n} (without the minus sign) in ${bits}-bit binary: ${group(pos)}`);
  const f = flip(pos);
  steps.push(`Flip every bit (1's complement): ${group(f)}`);
  const t = addOne(f).result;
  steps.push(`Add 1 (2's complement): ${group(f)} + 1 = ${group(t)}`);
  return { bin: t, steps };
}

// Main solver. Returns { steps, answer } or { error }
function solveProblem(type, v1, v2, bits) {
  v1 = (v1 || "").replace(/\s+/g, "");
  v2 = (v2 || "").replace(/\s+/g, "");

  if (type === "ones" || type === "twos") {
    if (!v1) return { error: "Please type a binary number." };
    if (!isBinary(v1)) return { error: "Binary numbers can only contain 0 and 1." };
    if (v1.length > bits) return { error: `Your number has ${v1.length} bits, but the bit length is ${bits}. Choose a longer bit length.` };
    const s = padTo(v1, bits);
    const steps = [v1.length < bits
      ? `Write the number using ${bits} bits (add zeros on the left): ${group(s)}`
      : `Original number: ${group(s)}`];
    const f = flip(s);
    steps.push(`Flip every bit (0 becomes 1, 1 becomes 0): ${group(f)}`);
    if (type === "ones") return { steps, answer: `1's complement = ${group(f)}` };
    const t = addOne(f);
    steps.push(`Add 1 to the 1's complement: ${group(f)} + 1 = ${group(t.result)}`);
    if (t.carryOut) steps.push("There was a carry out of the leftmost bit. Ignore it.");
    return { steps, answer: `2's complement = ${group(t.result)}` };
  }

  if (type === "dec2twos") {
    const p = parseDec(v1);
    if (p.error) return p;
    const r = decToTwos(p.n, bits);
    if (r.error) return r;
    return { steps: r.steps, answer: `${p.n} in ${bits}-bit 2's complement = ${group(r.bin)}` };
  }

  if (type === "twos2dec") {
    if (!v1) return { error: "Please type a binary number." };
    if (!isBinary(v1)) return { error: "Binary numbers can only contain 0 and 1." };
    const steps = [`The number has ${v1.length} bits, so it is read as a ${v1.length}-bit 2's complement number: ${group(v1)}`];
    if (v1[0] === "0") {
      steps.push("The leftmost bit is 0, so the number is positive.");
      const val = parseInt(v1, 2);
      steps.push(`Convert to decimal: ${group(v1)} = ${val}`);
      return { steps, answer: `Decimal value = ${val}` };
    }
    steps.push("The leftmost bit is 1, so the number is negative.");
    const f = flip(v1);
    steps.push(`Flip every bit: ${group(f)}`);
    const t = addOne(f).result;
    steps.push(`Add 1: ${group(f)} + 1 = ${group(t)}`);
    const mag = parseInt(t, 2);
    steps.push(`Convert to decimal: ${group(t)} = ${mag}`);
    steps.push(`Put a minus sign in front: -${mag}`);
    return { steps, answer: `Decimal value = ${-mag}` };
  }

  if (type === "subtract" || type === "overflow") {
    const pa = parseDec(v1), pb = parseDec(v2);
    if (pa.error) return { error: `Number A: ${pa.error}` };
    if (pb.error) return { error: `Number B: ${pb.error}` };
    const a = pa.n, b = pb.n;
    const { min, max } = range(bits);
    const A = decToTwos(a, bits), B = decToTwos(b, bits);
    if (A.error) return { error: `Number A: ${A.error}` };
    if (B.error) return { error: `Number B: ${B.error}` };
    const steps = [
      `A = ${a} in ${bits}-bit binary: ${group(A.bin)}`,
      `B = ${b} in ${bits}-bit binary: ${group(B.bin)}`,
    ];
    let second = B.bin;
    if (type === "subtract") {
      if (b === min) return { error: `-B (${-b}) does not fit in ${bits} bits. Try a different B or a longer bit length.` };
      const nf = flip(B.bin);
      second = addOne(nf).result;
      steps.push(`To subtract B, add the 2's complement of B instead. Flip B: ${group(nf)}, then add 1: ${group(second)} (this is ${-b})`);
    }
    const sum = addBin(A.bin, second);
    steps.push(`Add: ${group(A.bin)} + ${group(second)} = ${group(sum.result)}`);
    if (sum.carryOut) steps.push("Ignore the carry out of the leftmost bit.");
    const sa = A.bin[0], ss = second[0], sr = sum.result[0];
    const overflow = sa === ss && sr !== sa;
    steps.push(overflow
      ? "Both numbers added have the same sign bit, but the result has a different sign bit. This means overflow."
      : "No overflow: the sign bits do not show a wrong sign in the result.");
    const exact = type === "subtract" ? a - b : a + b;
    const sign = type === "subtract" ? "-" : "+";
    return {
      steps,
      answer: overflow
        ? `Overflow! ${a} ${sign} ${b} = ${exact} does not fit in ${bits} bits (range ${min} to ${max}).`
        : `${a} ${sign} ${b} = ${toSigned(sum.result)}  (binary ${group(sum.result)})`,
    };
  }

  return { error: "Unknown problem type." };
}

function renderResult(box, r) {
  box.innerHTML = "";
  if (r.error) {
    const p = document.createElement("p");
    p.className = "error";
    p.textContent = r.error;
    box.appendChild(p);
    return;
  }
  const h = document.createElement("h3");
  h.textContent = "Solution";
  const ol = document.createElement("ol");
  ol.className = "steps";
  r.steps.forEach(s => {
    const li = document.createElement("li");
    li.textContent = s;
    ol.appendChild(li);
  });
  const ans = document.createElement("p");
  ans.className = "answer";
  ans.textContent = r.answer;
  box.append(h, ol, ans);
}
