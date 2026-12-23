import React from "react";

const PHASES = [
  { key: "30", title: "Days 1–30 · Quick Wins" },
  { key: "60", title: "Days 31–60 · Optimize" },
  { key: "90", title: "Days 61–90 · Lock In & Save" }
];

export default function PlanTab({ data, onToggleAction }) {
  const { completedActions, computed } = data;
  const { actions, unlockedPts } = computed;
  const doneCount = actions.filter((a) => completedActions.includes(a.id)).length;
  const pct = actions.length > 0 ? (doneCount / actions.length) * 100 : 0;

  return (
    <section>
      <div className="card plan-header-card">
        <div>
          <h2>Personalized 30 / 60 / 90-Day Action Plan</h2>
          <p className="muted small" style={{ margin: "2px 0 0" }}>
            Actions are prioritized by <strong>Impact ÷ Effort</strong>. Check off tasks to watch your projected score and savings update live.
          </p>
        </div>
        <div className="plan-progress">
          <div className="plan-progress-top">
            <span>{doneCount} of {actions.length} completed</span>
            <strong className="text-emerald">+{unlockedPts} pts unlocked</strong>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <div className="plan-columns">
        {PHASES.map((ph) => {
          const list = actions.filter((a) => a.phase === ph.key);
          return (
            <div className="phase-col" key={ph.key}>
              <div className="phase-head">
                <h3 style={{ margin: 0 }}>{ph.title}</h3>
                <span className="phase-tag">
                  {list.length} task{list.length === 1 ? "" : "s"}
                </span>
              </div>
              {list.length === 0 ? (
                <p className="muted small">No urgent actions in this window.</p>
              ) : (
                list.map((a) => {
                  const checked = completedActions.includes(a.id);
                  return (
                    <label className={`task-item ${checked ? "done" : ""}`} key={a.id}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleAction(a.id)}
                      />
                      <div>
                        <div className="task-title">{a.title}</div>
                        <div className="task-desc">{a.desc}</div>
                        <div className="task-meta">
                          <span className="tag-mini tag-impact">+{a.points} pts impact</span>
                          <span className="tag-mini">{a.effort} effort</span>
                          <span className="tag-mini">{a.category}</span>
                        </div>
                      </div>
                    </label>
                  );
                })
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
