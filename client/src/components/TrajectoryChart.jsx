import React from "react";

export default function TrajectoryChart({ baseScore, targetScore }) {
  const months = ["Now", "Mo 1", "Mo 2", "Mo 3", "Mo 4", "Mo 5", "Mo 6"];
  const gain = Math.max(0, targetScore - baseScore);
  const planPoints = [
    baseScore,
    Math.round(baseScore + gain * 0.22),
    Math.round(baseScore + gain * 0.45),
    Math.round(baseScore + gain * 0.66),
    Math.round(baseScore + gain * 0.8),
    Math.round(baseScore + gain * 0.92),
    Math.round(targetScore)
  ];
  const passivePoints = months.map((_, i) => Math.min(900, baseScore + Math.round(i * 1.3)));

  const minY = Math.max(300, Math.floor((Math.min(...planPoints, ...passivePoints) - 25) / 25) * 25);
  const maxY = Math.min(900, Math.ceil((Math.max(...planPoints, 760) + 20) / 25) * 25);

  const W = 680;
  const H = 220;
  const padL = 44;
  const padR = 26;
  const padT = 18;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xPos = (i) => padL + (i / (months.length - 1)) * plotW;
  const yPos = (v) => padT + ((maxY - v) / Math.max(1, maxY - minY)) * plotH;

  const planPath = planPoints
    .map((v, i) => `${i === 0 ? "M" : "L"} ${xPos(i).toFixed(1)} ${yPos(v).toFixed(1)}`)
    .join(" ");
  const passivePath = passivePoints
    .map((v, i) => `${i === 0 ? "M" : "L"} ${xPos(i).toFixed(1)} ${yPos(v).toFixed(1)}`)
    .join(" ");
  const areaPath = `${planPath} L ${xPos(6).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${xPos(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  const gridVals = [0, 1, 2, 3, 4].map((i) => Math.round(minY + ((maxY - minY) / 4) * i));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="6-month credit score projection chart">
      <defs>
        <linearGradient id="sureliftAreaFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#059669" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#059669" stopOpacity="0.01" />
        </linearGradient>
      </defs>

      {gridVals.map((v) => (
        <g key={v}>
          <line x1={padL} y1={yPos(v)} x2={W - padR} y2={yPos(v)} stroke="#e2e8f0" strokeDasharray="3 3" />
          <text x={padL - 8} y={yPos(v) + 4} textAnchor="end" fontSize="11" fill="#64748b">
            {v}
          </text>
        </g>
      ))}

      {750 >= minY && 750 <= maxY && (
        <g>
          <line
            x1={padL}
            y1={yPos(750)}
            x2={W - padR}
            y2={yPos(750)}
            stroke="#1d4ed8"
            strokeWidth="1"
            strokeDasharray="5 4"
            opacity="0.55"
          />
          <text x={W - padR} y={yPos(750) - 5} textAnchor="end" fontSize="10.5" fontWeight="600" fill="#1d4ed8">
            750 Prime Refinance Threshold
          </text>
        </g>
      )}

      <path d={areaPath} fill="url(#sureliftAreaFill)" />
      <path d={passivePath} fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 5" />
      <path d={planPath} fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      {planPoints.map((v, i) => (
        <g key={months[i]}>
          <circle
            cx={xPos(i)}
            cy={yPos(v)}
            r={i === 0 || i === 6 ? 5.5 : 4}
            fill="#ffffff"
            stroke="#059669"
            strokeWidth="2.5"
          />
          <text x={xPos(i)} y={yPos(v) - 10} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
            {v}
          </text>
          <text x={xPos(i)} y={H - 10} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#64748b">
            {months[i]}
          </text>
        </g>
      ))}
    </svg>
  );
}
