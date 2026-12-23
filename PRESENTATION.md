# SureLift — Product & Engineering Presentation Guide
**Prepared for:** Full Stack Developer / Product Engineer Intern Interview — **Sure (Vittancial Technovations Pvt. Ltd.)**  
**Prompt:** *"Create a solution that helps users improve their credit score."*

---

## 1. 30-Second Elevator Pitch
> "Sure helps Indians stop overpaying on loans through debt tracking, rate benchmarking, and refinancing. **SureLift** solves the biggest blocker to refinancing: users who want a lower interest rate but have a sub-750 credit score. Instead of showing a static 3-digit number with generic tips, SureLift diagnoses the exact drag factors, quantifies the **₹ interest cost** of a low score, gives a **per-card pre-billing paydown calculator**, and turns that into a live **30/60/90-day action plan** that automatically feeds into Sure's refinancing flow once the user hits 750+."

---

## 2. Why Existing Credit Score Apps Fail
1. **Static score, vague advice:** Most apps tell users *"pay on time"* or *"lower utilization"* without telling them **which card**, **how much ₹**, or **by what date**.
2. **Hidden timing trap:** Users think paying on the *due date* keeps utilization low. In reality, bureaus snapshot balances on the **statement generation date** (billing close).
3. **No financial urgency:** A score of `668` feels abstract until the user sees that reaching `750+` on a ₹50L, 20-year home loan saves **thousands per month and lakhs in lifetime interest**.
4. **Trust gap:** Aggressive cross-selling of new loans triggers **hard inquiries** that actively hurt the user's score.

---

## 3. Core Product Loop (Demo Walkthrough — 3 to 4 Minutes)
1. **Start on `Overview` with Priya (668):**
   - Show the **Credit Health Gauge**, **Factor Breakdown** (sorted worst-first so the biggest drag jumps out immediately), and the **6-Month Trajectory Chart**.
   - Point out the green **Sure Refinance Upside** banner translating the score jump into real ₹ EMI & lifetime interest savings.
2. **Switch to `What-If Simulator`:**
   - Click *"Pay cards to <10%"* or drag sliders live.
   - Show real-time delta calculation and how the ₹50L home loan EMI calculator updates instantly.
   - Explain why we explicitly label this an *educational simulation model* (honesty & compliance).
3. **Open `Card Optimizer`:**
   - Explain the **statement date vs. due date** insight.
   - Toggle between `<30%` and `<10%` target, edit a card balance inline, or add a new card — show how the recommended pre-billing paydown updates immediately.
4. **Open `30/60/90-Day Plan`:**
   - Check off 1–2 actions and show the progress bar, unlocked points, and how the Overview chart updates.
5. **Briefly show `Guardrails & Disputes` and switch persona to Rohan (594):**
   - Demonstrates edge-case product thinking: recovery from missed payments, hard-inquiry cooldowns, and disputing erroneous bureau marks.
6. **Close on `Product & Tech Brief`:**
   - Ties the prototype back to Sure's business model (refinancing eligibility unlock).

---

## 4. Production Full-Stack Architecture (How I'd Ship This at Sure)

### High-Level Stack
- **Frontend:** Next.js / React + TypeScript + Tailwind CSS (responsive web + PWA)
- **Backend API:** Node.js (Express or NestJS) with Zod validation & REST endpoints
- **Database:** PostgreSQL (relational ledger of users, accounts, score snapshots, action items, consent logs) + Redis (rate limiting, session cache, reminder queues)
- **Async Workers:** BullMQ / cron jobs for T−2 day pre-billing alerts, autopay checks, and monthly score-refresh digests
- **Integrations:**
  - **RBI Account Aggregator (e.g., Setu / Finvu):** consent-based cashflow & repayment balance pulls
  - **Credit Bureau APIs (CIBIL / Experian / CRIF / Equifax):** soft-pull only for monitoring
  - **Notifications:** WhatsApp / Push / Email reminders for T−2 statement paydown & EMI dates

### Core API Endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/consents` | Store explicit, timestamped DPDP consent before any bureau/AA pull |
| `GET` | `/api/profile/score` | Latest score snapshot + 5-factor breakdown + historical trend |
| `POST` | `/api/simulator/project` | Stateless What-If projection + loan EMI savings calculation |
| `GET/POST/PATCH` | `/api/cards` | CRUD credit cards + return optimal pre-billing paydown amounts |
| `GET/PATCH` | `/api/plan/actions` | Personalized 30/60/90-day action items & completion tracking |
| `POST` | `/api/disputes` | Log and track bureau error dispute lifecycle |

### Minimal PostgreSQL Schema
- `users(id, email, phone, created_at)`
- `consents(id, user_id, provider, scope, granted_at, expires_at, revoked_at)`
- `score_snapshots(id, user_id, bureau, score, payment_pct, util_pct, age_years, inquiries_12m, captured_at)`
- `credit_accounts(id, user_id, type, issuer_name, balance, credit_limit, bill_day, due_day, opened_at)`
- `action_items(id, user_id, phase_days, category, title, est_points, status, completed_at)`
- `disputes(id, user_id, bureau, account_ref, issue, severity, status, filed_at)`

---

## 5. Security, Privacy & Compliance
- **Soft pulls only:** Never trigger hard inquiries during monitoring.
- **DPDP Act 2023:** Granular, revocable consent records with clear purpose limitation.
- **Encryption:** TLS 1.3 in transit, AES-256 at rest for sensitive identifiers (PAN/bureau tokens), zero PII in logs.
- **Regulatory honesty:** Clearly label projected scores as estimates — never guarantee a specific bureau score increase.

---

## 6. Success Metrics (KPIs)
- **North Star:** `% of active users improving score by ≥ +25 points within 90 days`
- **Activation:** `% of users completing their first What-If simulation or Card Optimizer check`
- **Retention:** Weekly action-plan completion rate & T−2 billing alert open rate
- **Business Impact (Sure):** Refinancing eligibility unlock rate (crossing `750+`) & average `₹ interest saved` per user

---

## 7. Likely Interview Q&A
**Q: Is your scoring formula the exact CIBIL algorithm?**  
> "No — bureau algorithms are proprietary. My prototype uses a deterministic, transparent weighted model based on the 5 publicly documented pillars (35% payment history, 30% utilization, 15% age, 10% mix, 10% inquiries) so users can intuitively learn the levers. In production, we'd calibrate uplift ranges against anonymized historical user outcomes."

**Q: Why focus on statement date instead of due date?**  
> "Because most lenders report card balances to bureaus on the statement generation date. Even someone who pays in full every month on the due date can look like they have 70% utilization if they don't pay down before billing closes."

**Q: How does this make money for Sure?**  
> "It's a high-trust acquisition and activation wedge. Users who improve from ~670 to 750+ directly qualify for better refinancing spreads on Sure — lowering their loan overpayment and increasing conversion on Sure's core loan-optimization business."
