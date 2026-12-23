import React from "react";

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export default function ScoreGauge({ score, projected, tier }) {
  const pct = clamp((score - 300) / 600, 0, 1);
  const projPct = clamp((projected - 300) / 600, 0, 1);

  const cx = 150;
  const cy = 148;
  const r = 112;

  const polar = (p) => {
    const ang = Math.PI + (0 - Math.PI) * p;
    return {
      x: cx + r * Math.cos(ang),
      y: cy - r * Math.sin(ang)
    };
  };

  const start = polar(0);
  const end = polar(1);
  const activeEnd = polar(pct);
  const projPt = polar(projPct);

  return (
    <svg
      viewBox="0 0 300 182"
      width="100%"
      style={{ maxWidth: 300 }}
      role="img"
      aria-label={`Credit score gauge ${score}`}
    >
      <defs>
        <linearGradient id="sureliftGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#dc2626" />
          <stop offset="45%" stopColor="#d97706" />
          <stop offset="72%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>

      <path
        d={`M ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${end.x} ${end.y}`}
        fill="none"
        stroke="#e2e8f0"
        strokeWidth="18"
        strokeLinecap="round"
      />
      <path
        d={`M ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${activeEnd.x} ${activeEnd.y}`}
        fill="none"
        stroke="url(#sureliftGaugeGrad)"
        strokeWidth="18"
        strokeLinecap="round"
      />

      {projected > score && (
        <>
          <circle
            cx={projPt.x}
            cy={projPt.y}
            r="7"
            fill="#059669"
            stroke="#ffffff"
            strokeWidth="2.5"
          />
          <text
            x={projPt.x}
            y={projPt.y - 12}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="#059669"
          >
            {projected}
          </text>
        </>
      )}

      <text
        x={cx}
        y={cy - 30}
        textAnchor="middle"
        fontSize="48"
        fontWeight="800"
        fill="#0f172a"
        letterSpacing="-1.5"
      >
        {score}
      </text>
      <text
        x={cx}
        y={cy - 8}
        textAnchor="middle"
        fontSize="13"
        fontWeight="700"
        fill={tier.color}
      >
        {tier.label} · CIBIL Model
      </text>

      <text x="38" y="170" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#64748b">
        300
      </text>
      <text x="262" y="170" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#64748b">
        900
      </text>
    </svg>
  );
}
