import React, { useEffect, useState } from "react";
import { api, formatINR } from "../api.js";

export default function SimulatorTab({ data, onSaveLoan }) {
  const [inputs, setInputs] = useState({
    onTimeRate: data.profile.onTimeRate,
    missedRecent: data.profile.missedRecent,
    utilPct: Math.round(data.computed.utilization.pct),
    ageYears: data.profile.ageYears,
    inquiries: data.profile.inquiries,
    mix: data.profile.mix,
    loanAmountLakh: data.loanAmountLakh,
    loanTenureYears: data.loanTenureYears
  });
  const [projection, setProjection] = useState(null);

  // Sync when persona or cards change
  useEffect(() => {
    setInputs({
      onTimeRate: data.profile.onTimeRate,
      missedRecent: data.profile.missedRecent,
      utilPct: Math.round(data.computed.utilization.pct),
      ageYears: data.profile.ageYears,
      inquiries: data.profile.inquiries,
      mix: data.profile.mix,
      loanAmountLakh: data.loanAmountLakh,
      loanTenureYears: data.loanTenureYears
    });
  }, [
    data.personaId,
    data.computed.utilization.pct,
    data.profile.onTimeRate,
    data.profile.missedRecent,
    data.profile.ageYears,
    data.profile.inquiries,
    data.profile.mix,
    data.loanAmountLakh,
    data.loanTenureYears
  ]);

  // Call Node.js backend projection endpoint whenever sliders move
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      api
        .projectSimulator(inputs)
        .then((res) => {
          if (!cancelled) setProjection(res);
        })
        .catch(() => {});
    }, 60);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [inputs]);

  const updateField = (key, value) => setInputs((prev) => ({ ...prev, [key]: value }));

  const resetToCurrent = () => {
    setInputs({
      onTimeRate: data.profile.onTimeRate,
      missedRecent: data.profile.missedRecent,
      utilPct: Math.round(data.computed.utilization.pct),
      ageYears: data.profile.ageYears,
      inquiries: data.profile.inquiries,
      mix: data.profile.mix,
      loanAmountLakh: data.loanAmountLakh,
      loanTenureYears: data.loanTenureYears
    });
  };

  const applyScenario = (scenario) => {
    if (scenario === "paydown") updateField("utilPct", 8);
    if (scenario === "autopay") setInputs((p) => ({ ...p, onTimeRate: 100, missedRecent: 0 }));
    if (scenario === "freeze") updateField("inquiries", 0);
    if (scenario === "ideal") {
      setInputs((p) => ({
        ...p,
        onTimeRate: 100,
        missedRecent: 0,
        utilPct: 7,
        ageYears: Math.max(5, p.ageYears),
        inquiries: 0,
        mix: "balanced"
      }));
    }
  };

  const delta = projection ? projection.delta : 0;

  return (
    <section className="grid-two sim-grid">
      <div className="card">
        <div className="card-head">
          <div>
            <h2>Interactive Score Simulator</h2>
            <p className="muted small" style={{ margin: "2px 0 0" }}>
              Drag any slider to see how changes in your habits shift your credit score and loan rates.
            </p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={resetToCurrent}>
            Match Current
          </button>
        </div>

        <div className="slider-group">
          <div className="slider-label-row">
            <label>On-Time Payment Rate <span className="weight-pill">35%</span></label>
            <strong>{inputs.onTimeRate}%</strong>
          </div>
          <input
            type="range"
            min="60"
            max="100"
            step="1"
            value={inputs.onTimeRate}
            onChange={(e) => updateField("onTimeRate", Number(e.target.value))}
          />
          <div className="slider-hint"><span>Late EMIs hurt sharply</span><span>100% ideal</span></div>
        </div>

        <div className="slider-group">
          <div className="slider-label-row">
            <label>Missed Payments (Last 12 mo) <span className="weight-pill">Penalty</span></label>
            <strong>{inputs.missedRecent}</strong>
          </div>
          <input
            type="range"
            min="0"
            max="5"
            step="1"
            value={inputs.missedRecent}
            onChange={(e) => updateField("missedRecent", Number(e.target.value))}
          />
          <div className="slider-hint"><span>0 missed</span><span>5+ serious delinquency</span></div>
        </div>

        <div className="slider-group">
          <div className="slider-label-row">
            <label>Credit Card Utilization <span className="weight-pill">30%</span></label>
            <strong>{inputs.utilPct}%</strong>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={inputs.utilPct}
            onChange={(e) => updateField("utilPct", Number(e.target.value))}
          />
          <div className="slider-hint"><span>Under 10% optimal</span><span>&gt;30% drags score</span></div>
        </div>

        <div className="slider-group">
          <div className="slider-label-row">
            <label>Average Credit Age (Years) <span className="weight-pill">15%</span></label>
            <strong>{Number(inputs.ageYears).toFixed(1)} yrs</strong>
          </div>
          <input
            type="range"
            min="0.5"
            max="15"
            step="0.5"
            value={inputs.ageYears}
            onChange={(e) => updateField("ageYears", Number(e.target.value))}
          />
          <div className="slider-hint"><span>Thin file</span><span>7+ yrs seasoned</span></div>
        </div>

        <div className="slider-group">
          <div className="slider-label-row">
            <label>Hard Inquiries (Last 12 mo) <span className="weight-pill">10%</span></label>
            <strong>{inputs.inquiries}</strong>
          </div>
          <input
            type="range"
            min="0"
            max="8"
            step="1"
            value={inputs.inquiries}
            onChange={(e) => updateField("inquiries", Number(e.target.value))}
          />
          <div className="slider-hint"><span>0–1 ideal</span><span>4+ signals credit hunger</span></div>
        </div>

        <div className="slider-group">
          <div className="slider-label-row">
            <label>Active Credit Mix <span className="weight-pill">10%</span></label>
            <strong>
              {inputs.mix === "balanced" ? "Balanced" : inputs.mix === "unsecured" ? "Unsecured" : "Single"}
            </strong>
          </div>
          <select
            className="select-input"
            value={inputs.mix}
            onChange={(e) => updateField("mix", e.target.value)}
          >
            <option value="single">Single product (only 1 card or 1 loan)</option>
            <option value="unsecured">Unsecured only (cards / personal loan)</option>
            <option value="balanced">Balanced (secured + unsecured)</option>
          </select>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Simulated Outcome</h2>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            {projection && (
              <span className="goal-pill">
                {projection.simScore >= 780
                  ? "Best Rate Tier Unlocked ✓"
                  : projection.simScore >= 750
                    ? `${780 - projection.simScore} pts to 780`
                    : `${750 - projection.simScore} pts to 750 Prime`}
              </span>
            )}
            <span className={`tier-badge ${delta > 0 ? "tier-excellent" : delta < 0 ? "tier-poor" : "tier-good"}`}>
              {delta >= 0 ? "+" : ""}{delta} pts
            </span>
          </div>
        </div>

        <div className="sim-compare">
          <div className="sim-box">
            <span className="mini-label">Current Score</span>
            <div className="big-num">{projection ? projection.baseScore : data.computed.score}</div>
          </div>
          <div className="sim-arrow" aria-hidden="true">→</div>
          <div className="sim-box sim-box-highlight">
            <span className="mini-label">Simulated Score</span>
            <div className="big-num text-emerald">{projection ? projection.simScore : "—"}</div>
          </div>
        </div>

        <div className="sim-breakdown">
          {projection &&
            projection.simFactors.map((f, idx) => {
              const diff = f.subScore - projection.baseFactors[idx].subScore;
              const cls = diff > 0 ? "text-emerald" : diff < 0 ? "text-red" : "muted";
              return (
                <div className="sim-bd-row" key={f.key}>
                  <span>
                    {f.label} <span className="muted">({f.weight}%)</span>
                  </span>
                  <strong className={cls}>
                    {f.subScore}/100 {diff !== 0 ? `(${diff > 0 ? "+" : ""}${diff})` : ""}
                  </strong>
                </div>
              );
            })}
        </div>

        <div className="loan-calc">
          <h3>Why This Matters for Your Loans (Sure Synergy)</h3>
          <div className="loan-inputs">
            <label>
              <span>Loan Amount (₹ Lakh)</span>
              <input
                type="number"
                min="5"
                max="500"
                step="5"
                value={inputs.loanAmountLakh}
                onChange={(e) => {
                  const val = Number(e.target.value) || 5;
                  updateField("loanAmountLakh", val);
                }}
                onBlur={() =>
                  onSaveLoan({
                    loanAmountLakh: inputs.loanAmountLakh,
                    loanTenureYears: inputs.loanTenureYears
                  })
                }
              />
            </label>
            <label>
              <span>Tenure (Years)</span>
              <input
                type="number"
                min="3"
                max="30"
                step="1"
                value={inputs.loanTenureYears}
                onChange={(e) => {
                  const val = Number(e.target.value) || 3;
                  updateField("loanTenureYears", val);
                }}
                onBlur={() =>
                  onSaveLoan({
                    loanAmountLakh: inputs.loanAmountLakh,
                    loanTenureYears: inputs.loanTenureYears
                  })
                }
              />
            </label>
          </div>
          <div className="loan-impact-box">
            {projection && projection.simScore > projection.baseScore && projection.loanSavings.totalInterestDiff > 0 ? (
              <>
                Moving from <strong>{projection.baseScore}</strong> ({projection.loanSavings.baseTier.apr.toFixed(2)}%) →{" "}
                <strong>{projection.simScore}</strong> ({projection.loanSavings.targetTier.apr.toFixed(2)}%) cuts monthly EMI by{" "}
                <strong>{formatINR(projection.loanSavings.emiDiff)}</strong>.
                <br />
                <strong>Total estimated interest saved: {formatINR(projection.loanSavings.totalInterestDiff)}</strong> over{" "}
                {inputs.loanTenureYears} years.
              </>
            ) : projection && projection.worseSavings ? (
              <>
                A drop to <strong>{projection.simScore}</strong> could cost an extra{" "}
                <strong>{formatINR(projection.worseSavings.totalInterestDiff)}</strong> in interest over{" "}
                {inputs.loanTenureYears} years.
              </>
            ) : (
              <>
                Adjust any slider above to estimate how score changes impact your ₹{inputs.loanAmountLakh}L (
                {inputs.loanTenureYears} yr) loan rate and total interest.
              </>
            )}
          </div>
        </div>

        <div>
          <span className="muted small">Try one-click scenarios:</span>
          <div className="preset-row">
            <button className="btn btn-outline btn-sm" onClick={() => applyScenario("paydown")}>
              Pay cards to &lt;10%
            </button>
            <button className="btn btn-outline btn-sm" onClick={() => applyScenario("autopay")}>
              Zero missed (12 mo)
            </button>
            <button className="btn btn-outline btn-sm" onClick={() => applyScenario("freeze")}>
              Stop new inquiries
            </button>
            <button className="btn btn-outline btn-sm" onClick={() => applyScenario("ideal")}>
              Prime Target (790+)
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
