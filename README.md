# SureLift — Credit Score Improvement Companion (React + Node.js)

Full-stack prototype built for the **Sure (Vittancial Technovations Pvt. Ltd.)** Full Stack Developer / Product Engineer Intern task:

> *"Create a solution that helps users improve their credit score."*

## Project Structure
```text
Vitto/
├── server/                 # Node.js + Express REST API (port 4000)
│   ├── package.json
│   └── src/
│       ├── index.js        # Express routes & CRUD endpoints
│       ├── scoringEngine.js# CIBIL-weighted model, EMI savings, action plan generator
│       ├── data.js         # 4 sample user personas + default guardrails
│       └── store.js        # Persistent JSON store (server/data/store.json)
├── client/                 # React 18 + Vite frontend (port 5173)
│   ├── package.json
│   ├── vite.config.js      # Proxies /api -> http://localhost:4000
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── api.js
│       ├── styles.css
│       └── components/     # ScoreGauge, TrajectoryChart, and 6 tab views
├── PRESENTATION.md         # 4-minute interview pitch, architecture & Q&A
└── index.html / styles.css / app.js  # Backup zero-build static version
```

## How to Run Locally (Two Terminals)

### 1. Start the Node.js API (`http://localhost:4000`)
```powershell
Vittancial Technovations Private Limited- Sure Financials updates as follows. 

Students registered for Full stack developer role are to complete following task by 24th Dec. 2026 till 12noon.  Based on your performance in task assignment further shortlisting will be done and shortlisted students will be called for interview at company venue.  List of students is attached. 

------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
Subject: Your Sure interview: what to prepare

Dear Candidate,

Ahead of your Product Engineer Intern interview at Sure, please prepare a response to the following task:

"Create a solution that helps users improve their credit score."

Please come ready to present your solution, as your interview will be based on this task. Bonus points will be awarded if you have a developed, working solution.

Please note that your scheduled interview time remains unchanged.
```

### 2. Start the React App (`http://localhost:5173`)
Open a second terminal:
```powershell
cd c:\Users\Chinmay\Desktop\Vitto\client
npm install
npm run dev
```

Then open **http://localhost:5173** in your browser. Vite automatically proxies all `/api/*` requests to the Node.js backend on port `4000`.

## Key API Endpoints
- `GET  /api/health` — API health check
- `GET  /api/personas` — List sample personas with calculated scores
- `GET  /api/state` — Full enriched profile, score breakdown, action plan & loan savings
- `POST /api/personas/:personaId/select` — Switch persona (`priya`, `rohan`, `ananya`, `vikram`)
- `POST /api/reset` — Reset active persona to seed data
- `POST /api/simulator/project` — Stateless What-If projection + EMI savings
- `PUT  /api/loan-assumptions` — Save loan amount & tenure
- `PUT  /api/cards/target` — Set utilization target (`0.30` or `0.10`)
- `POST /api/cards` · `PATCH /api/cards/:cardId` · `DELETE /api/cards/:cardId` — Manage cards
- `POST /api/actions/:actionId/toggle` — Toggle 30/60/90-day plan task
- `POST /api/guardrails/:guardrailId/toggle` — Toggle alert guardrail
- `POST /api/disputes` · `DELETE /api/disputes/:disputeId` — Track bureau disputes

> **Backup:** If anything blocks `npm install` right before your interview, you can still double-click the root [index.html](index.html) directly for the identical standalone prototype.
