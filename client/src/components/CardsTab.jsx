import React, { useState } from "react";
import { formatINR } from "../api.js";

export default function CardsTab({ data, onSetTarget, onAddCard, onUpdateCard, onDeleteCard }) {
  const { cards, utilTarget, computed } = data;
  const { utilization } = computed;
  const targetPct = Math.round(utilTarget * 100);

  const [newCard, setNewCard] = useState({ name: "", balance: "", limit: "", billDay: 15 });

  const totalPayNeeded = cards.reduce(
    (sum, c) => sum + Math.max(0, Number(c.balance) - Number(c.limit) * utilTarget),
    0
  );

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newCard.name.trim()) return;
    onAddCard({
      name: newCard.name.trim(),
      balance: Number(newCard.balance) || 0,
      limit: Number(newCard.limit) || 1000,
      billDay: Number(newCard.billDay) || 15
    });
    setNewCard({ name: "", balance: "", limit: "", billDay: 15 });
  };

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h2>Credit Card Utilization Optimizer</h2>
          <p className="muted small" style={{ margin: "2px 0 0" }}>
            Bureaus snapshot your balance on the <strong>statement generation date</strong> — not the due date. Pay the recommended amount 2 days before billing closes.
          </p>
        </div>
        <div className="target-toggle" role="group" aria-label="Target utilization">
          <button
            className={`toggle-btn ${utilTarget === 0.3 ? "active" : ""}`}
            onClick={() => onSetTarget(0.3)}
          >
            Target &lt;30%
          </button>
          <button
            className={`toggle-btn ${utilTarget === 0.1 ? "active" : ""}`}
            onClick={() => onSetTarget(0.1)}
          >
            Optimal &lt;10%
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Statement Balance</div>
          <div className="kpi-val">{formatINR(utilization.totalBalance)}</div>
          <div className="kpi-sub">Across {cards.length} active card(s)</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Credit Limit</div>
          <div className="kpi-val">{formatINR(utilization.totalLimit)}</div>
          <div className="kpi-sub">Combined revolving limit</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Current Utilization</div>
          <div className={`kpi-val ${utilization.pct > 30 ? "text-red" : utilization.pct > 10 ? "text-amber" : "text-emerald"}`}>
            {utilization.pct.toFixed(1)}%
          </div>
          <div className="kpi-sub">Target: &lt;{targetPct}% per card</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Recommended Paydown</div>
          <div className="kpi-val text-primary">{formatINR(totalPayNeeded)}</div>
          <div className="kpi-sub">Pay 2 days before bill date</div>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Card</th>
              <th>Balance (₹)</th>
              <th>Limit (₹)</th>
              <th>Utilization</th>
              <th>Bill Date</th>
              <th>Optimal Pay Before Bill</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {cards.map((card) => {
              const bal = Number(card.balance);
              const lim = Number(card.limit);
              const pct = lim > 0 ? (bal / lim) * 100 : 0;
              const cls = pct > 30 ? "util-high" : pct > 10 ? "util-mid" : "util-low";
              const payNeeded = Math.max(0, bal - lim * utilTarget);

              return (
                <tr key={card.id}>
                  <td><strong>{card.name}</strong></td>
                  <td>
                    <input
                      type="number"
                      className="inline-num"
                      min="0"
                      defaultValue={bal}
                      key={`${card.id}-bal-${bal}`}
                      onBlur={(e) => {
                        const next = Math.max(0, Number(e.target.value) || 0);
                        if (next !== bal) onUpdateCard(card.id, { balance: next });
                      }}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="inline-num"
                      min="1000"
                      defaultValue={lim}
                      key={`${card.id}-lim-${lim}`}
                      onBlur={(e) => {
                        const next = Math.max(1000, Number(e.target.value) || 1000);
                        if (next !== lim) onUpdateCard(card.id, { limit: next });
                      }}
                    />
                  </td>
                  <td><span className={`util-pill ${cls}`}>{pct.toFixed(1)}%</span></td>
                  <td>Day {card.billDay}</td>
                  <td>
                    {payNeeded > 0 ? (
                      <strong className="text-primary">Pay {formatINR(payNeeded)}</strong>
                    ) : (
                      <span className="text-emerald" style={{ fontWeight: 600 }}>Optimal ✓</span>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn btn-ghost btn-sm"
                      disabled={cards.length <= 1}
                      onClick={() => onDeleteCard(card.id)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <form className="add-card-form" onSubmit={handleAdd}>
        <h3>Add a Credit Card</h3>
        <div className="form-row">
          <input
            type="text"
            placeholder="Card name (e.g. ICICI Amazon Pay)"
            value={newCard.name}
            onChange={(e) => setNewCard((p) => ({ ...p, name: e.target.value }))}
            required
          />
          <input
            type="number"
            placeholder="Balance (₹)"
            min="0"
            value={newCard.balance}
            onChange={(e) => setNewCard((p) => ({ ...p, balance: e.target.value }))}
            required
          />
          <input
            type="number"
            placeholder="Credit Limit (₹)"
            min="1000"
            value={newCard.limit}
            onChange={(e) => setNewCard((p) => ({ ...p, limit: e.target.value }))}
            required
          />
          <input
            type="number"
            placeholder="Bill Day (1–28)"
            min="1"
            max="28"
            value={newCard.billDay}
            onChange={(e) => setNewCard((p) => ({ ...p, billDay: e.target.value }))}
            required
          />
          <button type="submit" className="btn btn-primary">
            Add Card
          </button>
        </div>
      </form>
    </section>
  );
}
