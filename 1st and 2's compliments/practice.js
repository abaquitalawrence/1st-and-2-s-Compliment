// Practice page: random questions, checks the answer, shows the full solution.

const bitsEl = document.getElementById("pbits");
const scoreEl = document.getElementById("score");
const questionEl = document.getElementById("question");
const answerEl = document.getElementById("answer");
const feedbackEl = document.getElementById("feedback");
const explainEl = document.getElementById("explain");
const checkBtn = document.getElementById("check");
const nextBtn = document.getElementById("next");

let current = null;
let answered = false;
let score = 0;
let total = 0;

function rand(n) { return Math.floor(Math.random() * n); }

function randBits(n) {
  let s = "";
  for (let i = 0; i < n; i++) s += rand(2);
  return s;
}

function newQuestion() {
  const bits = Number(bitsEl.value);
  const type = ["ones", "twos", "dec2twos", "twos2dec"][rand(4)];
  const { min, max } = range(bits);

  if (type === "ones") {
    const v1 = randBits(bits);
    current = { type, v1, bits, expected: flip(v1), numeric: false,
      text: `Find the 1's complement of ${group(v1)}.` };
  } else if (type === "twos") {
    const v1 = randBits(bits);
    current = { type, v1, bits, expected: addOne(flip(v1)).result, numeric: false,
      text: `Find the 2's complement of ${group(v1)}.` };
  } else if (type === "dec2twos") {
    const n = min + rand(max - min + 1);
    current = { type, v1: String(n), bits, expected: decToTwos(n, bits).bin, numeric: false,
      text: `Write ${n} as a ${bits}-bit 2's complement number.` };
  } else {
    const v1 = randBits(bits);
    current = { type, v1, bits, expected: toSigned(v1), numeric: true,
      text: `What is the decimal value of the ${bits}-bit 2's complement number ${group(v1)}?` };
  }

  answered = false;
  questionEl.textContent = current.text;
  answerEl.value = "";
  answerEl.focus();
  feedbackEl.hidden = true;
  explainEl.innerHTML = "";
}

function checkAnswer() {
  if (!current || answered) return;
  const raw = answerEl.value.replace(/\s+/g, "");
  if (!raw) {
    feedbackEl.hidden = false;
    feedbackEl.className = "feedback wrong";
    feedbackEl.textContent = "Type your answer first.";
    return;
  }

  const correct = current.numeric
    ? /^[+-]?\d+$/.test(raw) && parseInt(raw, 10) === current.expected
    : raw === current.expected;

  answered = true;
  total++;
  if (correct) score++;
  scoreEl.textContent = `Score: ${score} / ${total}`;

  feedbackEl.hidden = false;
  feedbackEl.className = "feedback " + (correct ? "correct" : "wrong");
  feedbackEl.textContent = correct
    ? "Correct!"
    : `Not quite. The correct answer is ${current.numeric ? current.expected : group(current.expected)}.`;

  renderResult(explainEl, solveProblem(current.type, current.v1, "", current.bits));
}

checkBtn.addEventListener("click", checkAnswer);
nextBtn.addEventListener("click", newQuestion);
bitsEl.addEventListener("change", newQuestion);
answerEl.addEventListener("keydown", e => {
  if (e.key === "Enter") checkAnswer();
});

newQuestion();
