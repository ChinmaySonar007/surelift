import React, { useState } from "react";
import { formatINR } from "../api.js";

function getDisputeSLA(filedAt) {
  const filed = filedAt ? new Date(filedAt) : new Date();
  const today = new Date();
  const diffDays = Math.max(0, Math.floor((today - filed) / (1000 * 60 * 60 * 24)));
  const overdueDays = Math.max(0, diffDays - 30);
  const compensation = overdueDays * 100; // RBI ₹100/day compensation after 30 calendar days
  const daysLeft = Math.max(0, 30 - diffDays);
  return { diffDays, overdueDays, compensation, daysLeft };
}

function buildDisputeTemplate(dispute, userName) {
  const sla = getDisputeSLA(dispute.filedAt);
  return `Subject: Request for Rectification of Credit Report Entry (${dispute.bureau}) — ${dispute.lender}

To the Grievance Redressal Officer (${dispute.lender} / ${dispute.bureau}),

I am writing to formally request correction of an inaccurate entry on my credit report:
- Issue: ${dispute.title}
- Bureau: ${dispute.bureau}
- Date Originally Flagged: ${dispute.filedAt}
- Elapsed Days: ${sla.diffDays} days

Under RBI guidelines on Credit Information Reporting, lenders have 21 calendar days and bureaus 9 calendar days (30 days total) to resolve credit report discrepancies.${
    sla.overdueDays > 0
      ? `\n\nAs this complaint has exceeded 30 calendar days by ${sla.overdueDays} day(s), please also process the mandatory RBI delay compensation of ${formatINR(sla.compensation)} (₹100/calendar day).`
      : ""
  }

Please verify the attached payment/closure proof and update my record in the next fortnightly (15-day) bureau reporting cycle.

Regards,
${userName}`;
}

export default function GuardrailsTab({ data, onToggleGuardrail, onAddDispute, onDeleteDispute }) {
  const { guardrails, disputes, name } = data;
  const [form, setForm] = useState({
    title: "",
    bureau: "CIBIL",
    lender: "",
    severity: "High",
    filedAt: new Date().toISOString().slice(0, 10)
  });
  const [activeDraft, setActiveDraft] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onAddDispute({
      title: form.title.trim(),
      bureau: form.bureau,
      lender: form.lender.trim() || "Bank / NBFC",
      severity: form.severity,
      filedAt: form.filedAt
    });
    setForm({
      title: "",
      bureau: "CIBIL",
      lender: "",
      severity: "High",
      filedAt: new Date().toISOString().slice(0, 10)
    });
  };

  const handleCopyLetter = async (d) => {
    const text = buildDisputeTemplate(d, name);
    setActiveDraft({ id: d.id, title: d.title, text });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(d.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // clipboard fallback handled by visible preview box
    }
  };

  const totalCompensation = disputes.reduce(
    (sum, d) => sum + getDisputeSLA(d.filedAt).compensation,
    0
  );

  return (
    <section>
      <div className="rbi-info-strip">
        <div>
          <strong>Your RBI Credit Rights:</strong> Lenders must report credit updates{" "}
          <strong>every 15 days</strong> (15th &amp; month-end). Credit report disputes must be resolved within{" "}
          <strong>30 calendar days</strong> (21 days bank + 9 days bureau) — otherwise you are entitled to{" "}
          <strong>₹100/day compensation</strong> for the delay.
        </div>
        {totalCompensation > 0 && (
          <span className="comp-pill">Est. Eligible Claim: {formatINR(totalCompensation)}</span>
        )}
      </div>

      <div className="grid-two" style={{ marginTop: 0 }}>
        <div className="card">
          <div className="card-head">
            <div>
              <h2>Score Protection Guardrails</h2>
              <p className="muted small" style={{ margin: "2px 0 0" }}>
                Prevent silent drops before they hit your next 15-day bureau update.
              </p>
            </div>
          </div>
          {guardrails.map((g) => (
            <label className="guardrail-row" key={g.id}>
              <input
                type="checkbox"
                checked={g.enabled}
                onChange={() => onToggleGuardrail(g.id)}
              />
              <div>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>{g.title}</div>
                <div className="muted small">{g.desc}</div>
              </div>
            </label>
          ))}
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h2>RBI 30-Day Dispute Tracker</h2>
              <p className="muted small" style={{ margin: "2px 0 0" }}>
                Track resolution deadlines and claim ₹100/day if a lender or bureau stalls past 30 days.
              </p>
            </div>
          </div>

          {disputes.length === 0 ? (
            <p className="muted small" style={{ margin: "8px 0" }}>
              No active bureau disputes logged. Add any wrong late mark or closed-account error below.
            </p>
          ) : (
            disputes.map((d) => {
              const sla = getDisputeSLA(d.filedAt);
              return (
                <div
                  className={`dispute-card ${sla.overdueDays > 0 ? "dispute-overdue" : ""}`}
                  key={d.id}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>{d.title}</div>
                      <div className="muted small">
                        {d.bureau} · {d.lender || "Bank / NBFC"} · Filed {d.filedAt || "Recently"}
                      </div>
                    </div>
                    <span className={`util-pill ${sla.overdueDays > 0 ? "util-high" : "util-mid"}`}>
                      {sla.overdueDays > 0
                        ? `${sla.overdueDays}d overdue · ${formatINR(sla.compensation)}`
                        : `${sla.daysLeft}d left in 30d SLA`}
                    </span>
                  </div>
                  <div className="dispute-actions">
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => handleCopyLetter(d)}
                    >
                      {copiedId === d.id ? "Copied Email ✓" : "Draft Dispute Email"}
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => onDeleteDispute(d.id)}
                    >
                      Mark Resolved
                    </button>
                  </div>
                </div>
              );
            })
          )}

          {activeDraft && (
            <div className="draft-box">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <strong style={{ fontSize: 12.5 }}>Ready-to-Send Grievance Email</strong>
                <button className="link-btn" onClick={() => setActiveDraft(null)}>Close</button>
              </div>
              <textarea readOnly value={activeDraft.text} rows={9} />
            </div>
          )}

          <form className="stack-form" onSubmit={handleSubmit}>
            <h4>Log New Bureau Discrepancy</h4>
            <input
              type="text"
              placeholder="Issue (e.g. Closed loan still showing active)"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              required
            />
            <div className="form-row-2">
              <input
                type="text"
                placeholder="Lender / Bank (e.g. HDFC Bank)"
                value={form.lender}
                onChange={(e) => setForm((p) => ({ ...p, lender: e.target.value }))}
              />
              <input
                type="date"
                value={form.filedAt}
                onChange={(e) => setForm((p) => ({ ...p, filedAt: e.target.value }))}
                title="Date filed"
              />
            </div>
            <div className="form-row-2">
              <select
                className="select-input"
                value={form.bureau}
                onChange={(e) => setForm((p) => ({ ...p, bureau: e.target.value }))}
              >
                <option value="CIBIL">CIBIL</option>
                <option value="Experian">Experian</option>
                <option value="CRIF High Mark">CRIF High Mark</option>
                <option value="Equifax">Equifax</option>
              </select>
              <select
                className="select-input"
                value={form.severity}
                onChange={(e) => setForm((p) => ({ ...p, severity: e.target.value }))}
              >
                <option value="High">High Impact</option>
                <option value="Medium">Medium Impact</option>
                <option value="Low">Low Impact</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Add to 30-Day SLA Tracker
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
