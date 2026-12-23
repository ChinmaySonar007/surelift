import React, { useEffect, useState } from "react";
import { api } from "./api.js";
import OverviewTab from "./components/OverviewTab.jsx";
import SimulatorTab from "./components/SimulatorTab.jsx";
import CardsTab from "./components/CardsTab.jsx";
import PayoffTab from "./components/PayoffTab.jsx";
import PlanTab from "./components/PlanTab.jsx";
import GuardrailsTab from "./components/GuardrailsTab.jsx";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "simulator", label: "Score Simulator" },
  { id: "cards", label: "Card Optimizer" },
  { id: "payoff", label: "Payoff Strategy" },
  { id: "plan", label: "Action Plan" },
  { id: "guardrails", label: "Protection & Disputes" }
];

export default function App() {
  const [personas, setPersonas] = useState([]);
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadInitial = async () => {
    setLoading(true);
    setError("");
    try {
      const [pRes, sRes] = await Promise.all([api.getPersonas(), api.getState()]);
      setPersonas(pRes.personas || []);
      setData(sRes);
    } catch (err) {
      setError(`Unable to load your profile right now (${err.message}). Please start the backend service and retry.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitial();
  }, []);

  const runAction = async (fn) => {
    setError("");
    try {
      const next = await fn();
      setData(next);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">S</div>
          <div>
            <div className="brand-title">
              Sure<span className="accent">Lift</span>
            </div>
            <div className="brand-sub">Smart Credit Health by Sure</div>
          </div>
        </div>

        <div className="persona-bar" role="group" aria-label="Sample Profiles">
          <span className="persona-label">Demo Profile:</span>
          {personas.map((p) => (
            <button
              key={p.id}
              className={`persona-btn ${data && data.personaId === p.id ? "active" : ""}`}
              onClick={() => runAction(() => api.selectPersona(p.id))}
            >
              {p.shortName} · {p.score}
            </button>
          ))}
        </div>

        <div className="topbar-actions">
          <span className="sim-badge" title="Scores are estimates based on standard bureau weighting">
            Estimate · 300–900
          </span>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => runAction(() => api.resetState())}
            disabled={!data}
          >
            Reset
          </button>
        </div>
      </header>

      <nav className="tabs" role="tablist" aria-label="SureLift Sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={activeTab === t.id}
            className={`tab ${activeTab === t.id ? "active" : ""}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="main">
        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <div className="loading-state">Loading your credit dashboard...</div>
        ) : !data ? (
          <div className="card" style={{ textAlign: "center", padding: 36 }}>
            <h3>Service Unavailable</h3>
            <p className="muted small">Please make sure the backend service is running, then retry.</p>
            <button className="btn btn-primary btn-sm" onClick={loadInitial}>
              Retry
            </button>
          </div>
        ) : (
          <>
            <section className="context-strip">
              <div>
                <strong>{data.name}</strong> — {data.headline}
                <div className="context-meta">Goal: {data.goal}</div>
              </div>
              <div className="context-meta">
                Cards: <strong>{data.cards.length}</strong> · Utilization:{" "}
                <strong>{data.computed.utilization.pct.toFixed(1)}%</strong> · Plan Progress:{" "}
                <strong>
                  {data.completedActions.length}/{data.computed.actions.length}
                </strong>
              </div>
            </section>

            {activeTab === "overview" && (
              <OverviewTab data={data} onNavigate={setActiveTab} />
            )}
            {activeTab === "simulator" && (
              <SimulatorTab
                data={data}
                onSaveLoan={(payload) => runAction(() => api.saveLoanAssumptions(payload))}
              />
            )}
            {activeTab === "cards" && (
              <CardsTab
                data={data}
                onSetTarget={(t) => runAction(() => api.setUtilTarget(t))}
                onAddCard={(card) => runAction(() => api.addCard(card))}
                onUpdateCard={(id, patch) => runAction(() => api.updateCard(id, patch))}
                onDeleteCard={(id) => runAction(() => api.deleteCard(id))}
              />
            )}
            {activeTab === "payoff" && <PayoffTab data={data} />}
            {activeTab === "plan" && (
              <PlanTab
                data={data}
                onToggleAction={(id) => runAction(() => api.toggleAction(id))}
              />
            )}
            {activeTab === "guardrails" && (
              <GuardrailsTab
                data={data}
                onToggleGuardrail={(id) => runAction(() => api.toggleGuardrail(id))}
                onAddDispute={(d) => runAction(() => api.addDispute(d))}
                onDeleteDispute={(id) => runAction(() => api.deleteDispute(id))}
              />
            )}
          </>
        )}
      </main>

      <footer className="footer">
        <span><strong>SureLift</strong> · Credit Score Improvement Companion</span>
        <span>Projected scores and loan rates are educational estimates — not official bureau scores.</span>
      </footer>
    </div>
  );
}
