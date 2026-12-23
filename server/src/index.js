const express = require("express");
const cors = require("cors");
const { PERSONAS } = require("./data");
const { createInitialState, loadState, saveState } = require("./store");
const {
  clamp,
  computeUtilization,
  calculateScore,
  computeLoanSavings,
  buildEnrichedState
} = require("./scoringEngine");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "surelift-api", timestamp: new Date().toISOString() });
});

// List sample personas for switcher bar
app.get("/api/personas", (_req, res) => {
  const list = Object.values(PERSONAS).map((p) => {
    const util = computeUtilization(p.cards);
    const score = calculateScore(p.profile, util.pct).score;
    return {
      id: p.id,
      name: p.name,
      shortName: p.name.split(" ")[0],
      score
    };
  });
  res.json({ personas: list });
});

// Get enriched current state
app.get("/api/state", (_req, res) => {
  const current = loadState();
  res.json(buildEnrichedState(current));
});

// Switch persona
app.post("/api/personas/:personaId/select", (req, res) => {
  const { personaId } = req.params;
  if (!PERSONAS[personaId]) {
    return res.status(404).json({ error: "Persona not found" });
  }
  const next = saveState(createInitialState(personaId));
  res.json(buildEnrichedState(next));
});

// Reset current persona back to seed data
app.post("/api/reset", (_req, res) => {
  const current = loadState();
  const next = saveState(createInitialState(current.personaId));
  res.json(buildEnrichedState(next));
});

// Stateless What-If Simulator projection endpoint
app.post("/api/simulator/project", (req, res) => {
  const current = loadState();
  const baseUtil = computeUtilization(current.cards);
  const base = calculateScore(current.profile, baseUtil.pct);

  const simProfile = {
    onTimeRate: clamp(Number(req.body.onTimeRate ?? current.profile.onTimeRate), 60, 100),
    missedRecent: clamp(Number(req.body.missedRecent ?? current.profile.missedRecent), 0, 10),
    ageYears: clamp(Number(req.body.ageYears ?? current.profile.ageYears), 0.5, 30),
    inquiries: clamp(Number(req.body.inquiries ?? current.profile.inquiries), 0, 12),
    mix: ["single", "unsecured", "balanced"].includes(req.body.mix)
      ? req.body.mix
      : current.profile.mix
  };
  const simUtilPct = clamp(Number(req.body.utilPct ?? baseUtil.pct), 0, 100);
  const loanAmountLakh = clamp(Number(req.body.loanAmountLakh ?? current.loanAmountLakh), 1, 500);
  const loanTenureYears = clamp(Number(req.body.loanTenureYears ?? current.loanTenureYears), 1, 40);

  const simulated = calculateScore(simProfile, simUtilPct);
  const loanSavings = computeLoanSavings(base.score, simulated.score, loanAmountLakh, loanTenureYears);
  const worseSavings =
    simulated.score < base.score
      ? computeLoanSavings(simulated.score, base.score, loanAmountLakh, loanTenureYears)
      : null;

  res.json({
    baseScore: base.score,
    baseFactors: base.factors,
    simScore: simulated.score,
    simFactors: simulated.factors,
    delta: simulated.score - base.score,
    loanSavings,
    worseSavings
  });
});

// Persist loan assumptions
app.put("/api/loan-assumptions", (req, res) => {
  const current = loadState();
  current.loanAmountLakh = clamp(Number(req.body.loanAmountLakh ?? current.loanAmountLakh), 5, 500);
  current.loanTenureYears = clamp(Number(req.body.loanTenureYears ?? current.loanTenureYears), 3, 30);
  saveState(current);
  res.json(buildEnrichedState(current));
});

// Card Optimizer: update target utilization (0.30 or 0.10)
app.put("/api/cards/target", (req, res) => {
  const current = loadState();
  const target = Number(req.body.target);
  current.utilTarget = target === 0.10 ? 0.10 : 0.30;
  saveState(current);
  res.json(buildEnrichedState(current));
});

// Add card
app.post("/api/cards", (req, res) => {
  const current = loadState();
  const name = String(req.body.name || "").trim();
  if (!name) {
    return res.status(400).json({ error: "Card name is required" });
  }
  const balance = Math.max(0, Number(req.body.balance) || 0);
  const limit = Math.max(1000, Number(req.body.limit) || 1000);
  const billDay = clamp(Number(req.body.billDay) || 15, 1, 28);

  current.cards.push({ id: "c" + Date.now(), name, balance, limit, billDay });
  saveState(current);
  res.status(201).json(buildEnrichedState(current));
});

// Update card
app.patch("/api/cards/:cardId", (req, res) => {
  const current = loadState();
  const card = current.cards.find((c) => c.id === req.params.cardId);
  if (!card) {
    return res.status(404).json({ error: "Card not found" });
  }
  if (req.body.balance !== undefined) {
    card.balance = Math.max(0, Number(req.body.balance) || 0);
  }
  if (req.body.limit !== undefined) {
    card.limit = Math.max(1000, Number(req.body.limit) || 1000);
  }
  if (req.body.billDay !== undefined) {
    card.billDay = clamp(Number(req.body.billDay) || 15, 1, 28);
  }
  saveState(current);
  res.json(buildEnrichedState(current));
});

// Delete card
app.delete("/api/cards/:cardId", (req, res) => {
  const current = loadState();
  if (current.cards.length <= 1) {
    return res.status(400).json({ error: "At least one card must remain in the profile" });
  }
  current.cards = current.cards.filter((c) => c.id !== req.params.cardId);
  saveState(current);
  res.json(buildEnrichedState(current));
});

// Toggle Action Plan item
app.post("/api/actions/:actionId/toggle", (req, res) => {
  const current = loadState();
  const { actionId } = req.params;
  if (current.completedActions.includes(actionId)) {
    current.completedActions = current.completedActions.filter((id) => id !== actionId);
  } else {
    current.completedActions.push(actionId);
  }
  saveState(current);
  res.json(buildEnrichedState(current));
});

// Toggle Guardrail
app.post("/api/guardrails/:guardrailId/toggle", (req, res) => {
  const current = loadState();
  const g = current.guardrails.find((item) => item.id === req.params.guardrailId);
  if (!g) {
    return res.status(404).json({ error: "Guardrail not found" });
  }
  g.enabled = !g.enabled;
  saveState(current);
  res.json(buildEnrichedState(current));
});

// Add Dispute
app.post("/api/disputes", (req, res) => {
  const current = loadState();
  const title = String(req.body.title || "").trim();
  if (!title) {
    return res.status(400).json({ error: "Dispute description is required" });
  }
  const bureau = String(req.body.bureau || "CIBIL");
  const lender = String(req.body.lender || "Lender / Bank").trim() || "Lender / Bank";
  const severity = String(req.body.severity || "Medium");
  const filedAt = req.body.filedAt || new Date().toISOString().slice(0, 10);
  current.disputes.push({
    id: "d" + Date.now(),
    title,
    bureau,
    lender,
    severity,
    status: "Submitted",
    filedAt
  });
  saveState(current);
  res.status(201).json(buildEnrichedState(current));
});

// Resolve / delete Dispute
app.delete("/api/disputes/:disputeId", (req, res) => {
  const current = loadState();
  current.disputes = current.disputes.filter((d) => d.id !== req.params.disputeId);
  saveState(current);
  res.json(buildEnrichedState(current));
});

app.listen(PORT, () => {
  console.log(`SureLift API running on http://localhost:${PORT}`);
});
