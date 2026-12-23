import React from "react";

export default function PitchTab() {
  return (
    <section>
      <div className="card pitch-hero">
        <span className="sim-badge">Interview Presentation Brief · Sure (Vittancial Technovations)</span>
        <h2>Why SureLift Fits Inside Sure Financials</h2>
        <p className="lead">
          Sure helps Indians stop overpaying on loans through debt tracking, rate benchmarking, and refinancing.{" "}
          <strong>SureLift closes the biggest conversion gap in refinancing:</strong> users who want lower loan interest
          rates but are blocked by a sub-750 credit score.
        </p>
      </div>

      <div className="grid-three">
        <div className="card">
          <h3>1. Core User Problem</h3>
          <ul className="clean-list">
            <li>Users only see a static 3-digit score with generic advice like "pay on time."</li>
            <li>
              They don&apos;t know <em>which</em> card to pay down, <em>when</em> bureaus snapshot balances (statement date vs. due date), or the exact <strong>₹ cost</strong> of a low score.
            </li>
            <li>Result: anxiety, random credit applications (hard inquiries), and higher home/personal loan APRs.</li>
          </ul>
        </div>
        <div className="card">
          <h3>2. Product Loop</h3>
          <ul className="clean-list">
            <li><strong>Diagnose:</strong> Pull consent-based bureau + AA data and decompose into 5 weighted factors.</li>
            <li><strong>Quantify:</strong> Translate score gap into real ₹ EMI interest savings on their existing loans.</li>
            <li><strong>Act:</strong> Generate a prioritized 30/60/90-day plan with pre-billing payment nudges.</li>
            <li><strong>Convert:</strong> Once score hits 750+, trigger Sure&apos;s loan refinancing workflow automatically.</li>
          </ul>
        </div>
        <div className="card">
          <h3>3. North Star Metrics</h3>
          <ul className="clean-list">
            <li><strong>Primary:</strong> % of active users improving score by ≥ +25 pts within 90 days.</li>
            <li><strong>Engagement:</strong> Weekly action-plan completion rate &amp; simulator sessions.</li>
            <li><strong>Business:</strong> Refinancing eligibility unlock rate &amp; average ₹ interest saved per user.</li>
            <li><strong>Trust:</strong> Zero unauthorized pulls, dispute resolution turnaround time.</li>
          </ul>
        </div>
      </div>

      <div className="grid-two">
        <div className="card">
          <h3>4. Full-Stack Architecture (Running Now)</h3>
          <div className="arch-box">
            <div className="arch-row"><strong>Frontend</strong><span>React 18 + Vite · SVG Charts · Clean REST API Client</span></div>
            <div className="arch-row"><strong>Backend API</strong><span>Node.js + Express · Modular scoringEngine.js &amp; REST endpoints</span></div>
            <div className="arch-row"><strong>Persistence</strong><span>JSON store now (zero setup) → PostgreSQL + Redis in production</span></div>
            <div className="arch-row"><strong>Next Integrations</strong><span>RBI Account Aggregator (Setu/Finvu) · Bureau Soft-Pull · WhatsApp T−2 alerts</span></div>
          </div>
        </div>

        <div className="card">
          <h3>5. Privacy, Security &amp; Compliance</h3>
          <ul className="clean-list">
            <li><strong>DPDP Act 2023:</strong> Explicit, granular, revocable consent logs before every bureau or AA pull.</li>
            <li><strong>Soft Inquiries Only:</strong> Score monitoring never triggers hard inquiries that hurt the user&apos;s score.</li>
            <li><strong>Data Protection:</strong> TLS 1.3 in transit, AES-256 at rest for PAN/bureau tokens, strict RBAC &amp; PII redaction.</li>
            <li><strong>Explainability:</strong> Clearly label simulated projections as estimates — never guarantee bureau scores.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
