import React from "react";
import ScoreGauge from "./ScoreGauge.jsx";
import TrajectoryChart from "./TrajectoryChart.jsx";
import { formatINR } from "../api.js";

function getDaysUntilBillDay(billDay) {
  const today = new Date();
  const currentDay = today.getDate();
  if (billDay >= currentDay) return billDay - currentDay;
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  return daysInMonth - currentDay + billDay;
}

export default function OverviewTab({ data, onNavigate }) {
  const { computed, profile, cards, loanAmountLakh, loanTenureYears, completedActions } = data;
  const {
    score,
    tier,
    utilization,
    factors,
    actions,
    projectedActive,
    projectedWithAll,
    loanSavings,
    bureaus = [],
    reportingCycle,
    approvalOdds = []
  } = computed;

  const payTo30 = Math.max(0, utilization.totalBalance - utilization.totalLimit * 0.3);
  const sortedFactors = [...factors].sort((a, b) => a.subScore - b.subScore);
  const remaining = actions
    .filter((a) => !completedActions.includes(a.id))
    .sort((a, b) => b.points - a.points)
    .slice(0, 3);

  const upcomingBills = [...cards]
    .map((c) => {
      const daysLeft = getDaysUntilBillDay(Number(c.billDay) || 15);
      const payNeeded = Math.max(0, Number(c.balance) - Number(c.limit) * 0.3);
      return { ...c, daysLeft, payNeeded };
    })
    .sort((a, b) => a.daysLeft - b.daysLeft);

  return (
    <section>
      <div className="grid-hero">
        <div className="card">
          <div className="card-head">
            <h2>Credit Health Score</h2>
            <span className={`tier-badge ${tier.cls}`}>{tier.label}</span>
          </div>
          <div className="gauge-wrap">
            <ScoreGauge score={score} projected={projectedActive} tier={tier} />
          </div>
          <div className="score-summary-row">
            <div className="mini-stat">
              <span className="mini-label">Current</span>
              <strong>{score}</strong>
            </div>
            <div className="mini-stat">
              <span className="mini-label">Projected (6 mo)</span>
              <strong className="text-emerald">{projectedActive}</strong>
            </div>
            <div className="mini-stat">
              <span className="mini-label">Potential Upside</span>
              <strong className="text-primary">+{Math.max(0, projectedWithAll - score)} pts</strong>
            </div>
          </div>
          <p className="muted small footnote">
            Weighted on standard bureau pillars: Payment History (35%), Utilization (30%), Credit Age (15%), Credit Mix (10%), New Inquiries (10%).
          </p>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h2>6-Month Score Trajectory</h2>
              <p className="muted small" style={{ margin: "2px 0 0" }}>
                Compare your passive path against executing your active SureLift plan
              </p>
            </div>
            <div className="legend">
              <span><i className="dot dot-emerald" /> With SureLift Plan</span>
              <span><i className="dot dot-slate" /> Do Nothing</span>
            </div>
          </div>
          <div className="chart-wrap">
            <TrajectoryChart baseScore={score} targetScore={projectedActive} />
          </div>
          <div className="impact-banner">
            {loanSavings.totalInterestDiff > 1000 ? (
              <>
                <span>
                  <strong>Sure Refinance Upside:</strong> On a ₹{loanAmountLakh}L ({loanTenureYears} yr) loan, reaching{" "}
                  <strong>{projectedActive}</strong> ({loanSavings.targetTier.apr.toFixed(2)}% vs{" "}
                  {loanSavings.baseTier.apr.toFixed(2)}%) could save ~<strong>{formatINR(loanSavings.emiDiff)}/mo</strong>.
                </span>
                <strong>{formatINR(loanSavings.totalInterestDiff)} lifetime savings</strong>
              </>
            ) : (
              <>
                <span>
                  <strong>Prime Tier Unlocked:</strong> You qualify for top-tier spreads (~{loanSavings.baseTier.apr.toFixed(2)}%). Explore refinancing on Sure to lock in minimal interest overpayment.
                </span>
                <strong>Well positioned</strong>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Aggregate Utilization</div>
          <div className={`kpi-val ${utilization.pct > 30 ? "text-red" : utilization.pct > 10 ? "text-amber" : "text-emerald"}`}>
            {utilization.pct.toFixed(1)}%
          </div>
          <div className="kpi-sub">
            {formatINR(utilization.totalBalance)} / {formatINR(utilization.totalLimit)}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Pay Before Next Bill (&lt;30%)</div>
          <div className={`kpi-val ${payTo30 > 0 ? "text-primary" : "text-emerald"}`}>{formatINR(payTo30)}</div>
          <div className="kpi-sub">{payTo30 > 0 ? "Fastest 30-day lever" : "Already below 30%"}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Missed Payments (12 mo)</div>
          <div className={`kpi-val ${profile.missedRecent > 0 ? "text-red" : "text-emerald"}`}>{profile.missedRecent}</div>
          <div className="kpi-sub">{profile.onTimeRate}% on-time history</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Next RBI Bureau Sync</div>
          <div className="kpi-val text-primary">
            {reportingCycle ? reportingCycle.cutoffLabel : "15-day"}
          </div>
          <div className="kpi-sub">
            {reportingCycle
              ? `Cutoff in ${reportingCycle.daysToCutoff}d · Live by ${reportingCycle.syncByLabel}`
              : "Fortnightly updates"}
          </div>
        </div>
      </div>

      {/* Multi-Bureau Comparison + Loan Approval Odds */}
      <div className="grid-two" style={{ marginTop: 0, marginBottom: 18 }}>
        <div className="card">
          <div className="card-head">
            <div>
              <h2>Multi-Bureau Snapshot</h2>
              <p className="muted small" style={{ margin: "2px 0 0" }}>
                Scores vary slightly across bureaus due to different lender reporting cycles.
              </p>
            </div>
          </div>
          <div className="bureau-grid">
            {bureaus.map((b) => {
              const cls = b.score >= 750 ? "text-emerald" : b.score >= 700 ? "text-primary" : b.score >= 650 ? "text-amber" : "text-red";
              return (
                <div className="bureau-card" key={b.key}>
                  <span className="mini-label">{b.name}</span>
                  <strong className={`bureau-score ${cls}`}>{b.score}</strong>
                  <span className="muted small">{b.score >= 750 ? "Prime" : b.score >= 700 ? "Good" : "Building"}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h2>Estimated Approval Odds</h2>
              <p className="muted small" style={{ margin: "2px 0 0" }}>
                Indicative lender appetite based on your current {score} score tier.
              </p>
            </div>
          </div>
          <div className="odds-list">
            {approvalOdds.map((item) => {
              const color = item.odds >= 80 ? "#059669" : item.odds >= 55 ? "#1d4ed8" : "#d97706";
              return (
                <div className="odds-row" key={item.product}>
                  <div className="factor-top" style={{ marginBottom: 4 }}>
                    <strong style={{ fontSize: 13 }}>{item.product}</strong>
                    <strong style={{ color, fontSize: 13 }}>{item.odds}%</strong>
                  </div>
                  <div className="factor-track">
                    <div className="factor-fill" style={{ width: `${item.odds}%`, background: color }} />
                  </div>
                  <div className="muted small" style={{ marginTop: 3 }}>{item.note}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid-two">
        <div className="card">
          <div className="card-head">
            <h2>Score Factor Breakdown</h2>
            <span className="muted small">Biggest drag shown first</span>
          </div>
          {sortedFactors.map((f) => {
            const color =
              f.subScore >= 80 ? "#059669" : f.subScore >= 60 ? "#1d4ed8" : f.subScore >= 40 ? "#d97706" : "#dc2626";
            return (
              <div className="factor-row" key={f.key}>
                <div className="factor-top">
                  <div className="factor-title">
                    <span>{f.label}</span>
                    <span className="weight-pill">{f.weight}% weight</span>
                  </div>
                  <strong style={{ color, fontVariantNumeric: "tabular-nums" }}>
                    {f.metric} · {f.subScore}/100
                  </strong>
                </div>
                <div className="factor-track">
                  <div className="factor-fill" style={{ width: `${f.subScore}%`, background: color }} />
                </div>
                <div className="factor-note">{f.note}</div>
              </div>
            );
          })}
        </div>

        <div className="card">
          <div className="card-head">
            <h2>Highest-Impact Next Moves</h2>
            <button className="link-btn" onClick={() => onNavigate("plan")}>
              View full plan →
            </button>
          </div>
          {remaining.length === 0 ? (
            <p className="text-emerald" style={{ fontWeight: 600 }}>
              All current plan actions completed! Your projected path is maxed out.
            </p>
          ) : (
            remaining.map((a) => (
              <div className="action-preview" key={a.id}>
                <span className="pts-chip">+{a.points} pts</span>
                <div>
                  <div className="action-preview-title">{a.title}</div>
                  <div className="action-preview-meta">
                    {a.phase}-day window · {a.effort} effort · {a.category}
                  </div>
                </div>
              </div>
            ))
          )}

          <div style={{ marginTop: 22, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
            <div className="card-head" style={{ marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 14.5 }}>Upcoming Statement Dates</h3>
              <button className="link-btn" onClick={() => onNavigate("cards")}>
                Optimize cards →
              </button>
            </div>
            <div className="alert-list">
              {upcomingBills.slice(0, 3).map((b) => {
                const urgent = b.payNeeded > 0 && b.daysLeft <= 7;
                return (
                  <div className={`alert-item ${urgent ? "alert-item-urgent" : ""}`} key={b.id}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{b.name}</div>
                      <div className="muted small">
                        Statement in <strong>{b.daysLeft === 0 ? "today" : `${b.daysLeft} day${b.daysLeft === 1 ? "" : "s"}`}</strong> (Day {b.billDay})
                      </div>
                    </div>
                    <div style={{ textAlign: "right", fontSize: 12.5 }}>
                      {b.payNeeded > 0 ? (
                        <strong className="text-primary">Pay {formatINR(b.payNeeded)}</strong>
                      ) : (
                        <span className="text-emerald" style={{ fontWeight: 600 }}>Under 30% ✓</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
