const elements = [
  { symbol: "H", name: "Hydrogen" },
  { symbol: "O", name: "Oxygen" },
  { symbol: "C", name: "Carbon" },
  { symbol: "N", name: "Nitrogen" },
  { symbol: "Na", name: "Sodium" },
  { symbol: "Cl", name: "Chlorine" },
  { symbol: "Ca", name: "Calcium" },
  { symbol: "Fe", name: "Iron" }
];

const quests = [
  { formula: "H₂O", key: "H2O", difficulty: "Beginner", hint: "A compound needed by every living thing.", name: "Water", explanation: "Water is made from two hydrogen atoms and one oxygen atom. It is essential for life." },
  { formula: "CO₂", key: "CO2", difficulty: "Beginner", hint: "A gas we exhale and plants use.", name: "Carbon Dioxide", explanation: "Carbon dioxide contains one carbon atom and two oxygen atoms. Plants use it during photosynthesis." },
  { formula: "NaCl", key: "ClNa", difficulty: "Beginner", hint: "Commonly found on dining tables.", name: "Sodium Chloride", explanation: "Sodium chloride is table salt. It combines sodium and chlorine ions." },
  { formula: "NH₃", key: "H3N", difficulty: "Intermediate", hint: "A compound often used in cleaning products.", name: "Ammonia", explanation: "Ammonia contains one nitrogen atom and three hydrogen atoms." },
  { formula: "CaCO₃", key: "CCaO3", difficulty: "Intermediate", hint: "Found in limestone, shells, and chalk.", name: "Calcium Carbonate", explanation: "Calcium carbonate is made of calcium, carbon, and oxygen. It appears in shells and rocks." },
  { formula: "Fe₂O₃", key: "Fe2O3", difficulty: "Advanced", hint: "A common form of rust.", name: "Iron Oxide", explanation: "Iron oxide forms when iron reacts with oxygen over time, commonly seen as rust." }
];

const STORAGE_KEY = "moleculeQuestDiscoveries";
let currentQuestIndex = 0;
let selected = [];
let discoveries = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

const targetDifficulty = document.querySelector("#targetDifficulty");
const targetFormula = document.querySelector("#targetFormula");
const targetHint = document.querySelector("#targetHint");
const scoreCount = document.querySelector("#scoreCount");
const totalCount = document.querySelector("#totalCount");
const nextQuestBtn = document.querySelector("#nextQuestBtn");
const elementShelf = document.querySelector("#elementShelf");
const selectedAtoms = document.querySelector("#selectedAtoms");
const currentFormula = document.querySelector("#currentFormula");
const testBtn = document.querySelector("#testBtn");
const clearBtn = document.querySelector("#clearBtn");
const liveStatus = document.querySelector("#liveStatus");
const journal = document.querySelector("#journal");

totalCount.textContent = quests.length;

function subscript(number) {
  const map = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉" };
  return String(number).split("").map(digit => map[digit]).join("");
}

function normalizeFormula(list) {
  const counts = list.reduce((acc, symbol) => {
    acc[symbol] = (acc[symbol] || 0) + 1;
    return acc;
  }, {});
  return Object.keys(counts).sort().map(symbol => `${symbol}${counts[symbol] > 1 ? counts[symbol] : ""}`).join("");
}

function displayFormula(list) {
  if (!list.length) return "—";
  const counts = list.reduce((acc, symbol) => {
    acc[symbol] = (acc[symbol] || 0) + 1;
    return acc;
  }, {});
  return Object.keys(counts).sort().map(symbol => `${symbol}${counts[symbol] > 1 ? subscript(counts[symbol]) : ""}`).join("");
}

function setStatus(message, type = "default") {
  liveStatus.textContent = message;
  liveStatus.style.color = type === "success" ? "var(--green)" : type === "error" ? "var(--red)" : "var(--yellow)";
}

function renderElements() {
  elementShelf.innerHTML = "";
  elements.forEach(element => {
    const btn = document.createElement("button");
    btn.className = "element-btn";
    btn.innerHTML = `${element.symbol}<small>${element.name}</small>`;
    btn.addEventListener("click", () => addElement(element.symbol));
    elementShelf.appendChild(btn);
  });
}

function addElement(symbol) {
  if (selected.length >= 6) {
    setStatus("The beaker is full. Test or clear your molecule.", "error");
    return;
  }
  selected.push(symbol);
  renderSelected();
  setStatus(`${symbol} added to the beaker.`);
}

function renderSelected() {
  selectedAtoms.innerHTML = "";
  selected.forEach(symbol => {
    const atom = document.createElement("span");
    atom.className = "selected-atom";
    atom.textContent = symbol;
    selectedAtoms.appendChild(atom);
  });
  currentFormula.textContent = displayFormula(selected);
}

function renderQuest() {
  const quest = quests[currentQuestIndex];
  targetDifficulty.textContent = quest.difficulty;
  targetFormula.textContent = quest.formula;
  targetHint.textContent = quest.hint;
  scoreCount.textContent = discoveries.length;
}

function testMolecule() {
  if (!selected.length) {
    setStatus("Add elements before testing your molecule.", "error");
    return;
  }
  const quest = quests[currentQuestIndex];
  const formulaKey = normalizeFormula(selected);

  if (formulaKey === quest.key) {
    if (!discoveries.includes(quest.key)) {
      discoveries.push(quest.key);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(discoveries));
    }
    setStatus(`Discovery unlocked: ${quest.name}! ${quest.explanation}`, "success");
    renderQuest();
    renderJournal();
  } else {
    setStatus(`Not quite. You made ${displayFormula(selected)}. Read the hint and try again.`, "error");
  }
}

function clearBeaker() {
  selected = [];
  renderSelected();
  setStatus("Beaker cleared. Try a new combination.");
}

function nextQuest() {
  currentQuestIndex = (currentQuestIndex + 1) % quests.length;
  clearBeaker();
  renderQuest();
  setStatus(`New quest loaded: build ${quests[currentQuestIndex].formula}.`);
}

function renderJournal() {
  journal.innerHTML = "";
  quests.forEach(quest => {
    const unlocked = discoveries.includes(quest.key);
    const card = document.createElement("article");
    card.className = `journal-item ${unlocked ? "" : "locked"}`;
    card.innerHTML = unlocked
      ? `<strong>${quest.formula}</strong><h3>${quest.name}</h3><p>${quest.explanation}</p>`
      : `<strong>?</strong><h3>Locked Discovery</h3><p>Complete the ${quest.formula} quest to unlock this explanation.</p>`;
    journal.appendChild(card);
  });
}

nextQuestBtn.addEventListener("click", nextQuest);
testBtn.addEventListener("click", testMolecule);
clearBtn.addEventListener("click", clearBeaker);

renderElements();
renderQuest();
renderSelected();
renderJournal();
