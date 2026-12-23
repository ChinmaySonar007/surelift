import React, { useMemo, useState } from "react";
import { formatINR } from "../api.js";

function simulateCardPayoff(cards, extraMonthly, strategy) {
  // Typical Indian revolving credit card APR ~39% p.a. (3.25%/mo)
  const monthlyRate = 0.39 / 12;
  const rows = cards
    .map((c) => ({
      id: c.id,
      name: c.name,
      balance: Math.max(0, Number(c.balance) || 0),
      limit: Math.max(1000, Number(c.limit) || 1000),
      utilPct: Number(c.limit) > 0 ? (Number(c.balance) / Number(c.limit)) * 100 : 0
    }))
    .filter((c) => c.balance > 0);

  if (rows.length === 0) {
    return { months: 0, totalInterest: 0, order: [] };
  }

  const order = [...rows].sort((a, b) =>
    strategy === "snowball" ? a.balance - b.balance : b.utilPct - a.utilPct
  );

  let balances = order.map((c) => c.balance);
  const minFloor = (bal) => (bal < 500 ? bal : Math.max(500, bal * 0.05));
  let totalInterest = 0;
  let months = 0;

  while (balances.some((b) => b > 1) && months < 60) {
    months += 1;
    let budget = Math.max(0, extraMonthly);

    // Accrue monthly interest
    for (let i = 0; i < balances.length; i++) {
      if (balances[i] <= 0) continue;
      const interest = balances[i] * monthlyRate;
      totalInterest += interest;
      balances[i] += interest;
    }

    // Pay minimum due on every card
    for (let i = 0; i < balances.length; i++) {
      if (balances[i] <= 0) continue;
      const pay = Math.min(balances[i], minFloor(balances[i]));
      balances[i] -= pay;
    }

    // Direct extra monthly payment based on chosen strategy
    for (let i = 0; i < balances.length && budget > 0; i++) {
      if (balances[i] <= 0) continue;
      const pay = Math.min(balances[i], budget);
      balances[i] -= pay;
      budget -= pay;
    }
  }

  return { months, totalInterest: Math.round(totalInterest), order };
}

export default function PayoffTab({ data }) {
  const [strategy, setStrategy] = useState("utilization");
  const [extraMonthly, setExtraMonthly] = useState(15000);

  const plan = useMemo(
    () => simulateCardPayoff(data.cards, extraMonthly, strategy),
    [data.cards, extraMonthly, strategy]
  );

  const baseline = useMemo(
    () => simulateCardPayoff(data.cards, 0, strategy),
    [data.cards, strategy]
  );

  const interestSaved = Math.max(0, baseline.totalInterest - plan.totalInterest);
  const monthsSaved = Math.max(0, baseline.months - plan.months);
  const totalBalance = data.computed.utilization.totalBalance;

  return (
    <section>
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-head">
          <div>
            <h2>Credit Card Payoff Strategy</h2>
            <p className="muted small" style={{ margin: "2px 0 0" }}>
              Revolving card balances carry ~39% p.a. interest in India. Direct extra monthly cash to the right card first to boost your score faster and cut interest.
            </p>
          </div>
          <div className="target-toggle" role="group" aria-label="Payoff strategy">
            <button
              className={`toggle-btn ${strategy === "utilization" ? "active" : ""}`}
              onClick={() => setStrategy("utilization")}
            >
              Score-First (Highest %)
            </button>
            <button
              className={`toggle-btn ${strategy === "snowball" ? "active" : ""}`}
              onClick={() => setStrategy("snowball")}
            >
              Snowball (Smallest ₹)
            </button>
          </div>
        </div>

        <div className="slider-group" style={{ maxWidth: 460 }}>
          <div className="slider-label-row">
            <label>Extra Monthly Repayment Above Minimum Due</label>
            <strong>{formatINR(extraMonthly)} / mo</strong>
          </div>
          <input
            type="range"
            min="0"
            max="50000"
            step="1000"
            value={extraMonthly}
            onChange={(e) => setExtraMonthly(Number(e.target.value))}
          />
          <div className="slider-hint">
            <span>₹0 (minimum due only)</span>
            <span>₹50,000 / mo</span>
          </div>
        </div>

        <div className="kpi-grid" style={{ marginBottom: 0 }}>
          <div className="kpi-card">
            <div className="kpi-label">Total Card Balance</div>
            <div className="kpi-val">{formatINR(totalBalance)}</div>
            <div className="kpi-sub">Across {plan.order.length} card(s) with balance</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Estimated Debt-Free Time</div>
            <div className="kpi-val text-primary">
              {plan.months === 0 ? "Paid off" : `${plan.months} mo`}
            </div>
            <div className="kpi-sub">
              {monthsSaved > 0 ? `${monthsSaved} mo faster than min due` : "Increase extra payment to accelerate"}
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Estimated Interest Cost</div>
            <div className="kpi-val text-amber">{formatINR(plan.totalInterest)}</div>
            <div className="kpi-sub">At ~39% p.a. typical card APR</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Interest Saved vs. Min Due</div>
            <div className="kpi-val text-emerald">{formatINR(interestSaved)}</div>
            <div className="kpi-sub">Stays in your pocket</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Recommended Payment Order</h2>
          <span className="muted small">
            {strategy === "utilization"
              ? "Targets the highest-utilization card first to unlock score gains sooner"
              : "Clears the smallest balance first for quick momentum"}
          </span>
        </div>

        {plan.order.length === 0 ? (
          <p className="text-emerald" style={{ fontWeight: 600 }}>
            All credit card balances are ₹0. Keep utilization low and autopay on!
          </p>
        ) : (
          <div className="payoff-list">
            {plan.order.map((card, idx) => {
              const cls = card.utilPct > 30 ? "util-high" : card.utilPct > 10 ? "util-mid" : "util-low";
              return (
                <div className="payoff-row" key={card.id}>
                  <div className="payoff-rank">{idx + 1}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{card.name}</div>
                    <div className="muted small">
                      Balance: {formatINR(card.balance)} of {formatINR(card.limit)} limit
                    </div>
                  </div>
                  <span className={`util-pill ${cls}`}>{card.utilPct.toFixed(1)}% used</span>
                  <div className="payoff-badge">
                    {idx === 0 ? "Focus extra cash here" : "Pay minimum due"}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
