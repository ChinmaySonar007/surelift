const fs = require("fs");
const path = require("path");
const { PERSONAS, DEFAULT_GUARDRAILS } = require("./data");

const DATA_DIR = path.join(__dirname, "..", "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function createInitialState(personaId = "priya") {
  const persona = deepClone(PERSONAS[personaId] || PERSONAS.priya);
  return {
    personaId: persona.id,
    name: persona.name,
    headline: persona.headline,
    goal: persona.goal,
    loanAmountLakh: persona.loanAmountLakh,
    loanTenureYears: persona.loanTenureYears,
    profile: persona.profile,
    bureauOffsets: persona.bureauOffsets || { cibil: 0, experian: 10, crif: -5, equifax: 4 },
    cards: persona.cards,
    disputes: persona.disputes,
    utilTarget: 0.30,
    completedActions: [],
    guardrails: deepClone(DEFAULT_GUARDRAILS)
  };
}

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialState("priya");
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.personaId || !PERSONAS[parsed.personaId]) {
      return createInitialState("priya");
    }
    return parsed;
  } catch {
    return createInitialState("priya");
  }
}

function saveState(nextState) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(nextState, null, 2), "utf8");
  return nextState;
}

module.exports = {
  createInitialState,
  loadState: ensureStore,
  saveState
};
