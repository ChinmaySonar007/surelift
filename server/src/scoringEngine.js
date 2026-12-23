const MIX_SCORES = {
  single: 48,
  unsecured: 74,
  balanced: 96
};

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function formatINR(num) {
  return "₹" + Math.round(num).toLocaleString("en-IN");
}

function computeUtilization(cards = []) {
  const totalBalance = cards.reduce((sum, c) => sum + Number(c.balance || 0), 0);
  const totalLimit = cards.reduce((sum, c) => sum + Number(c.limit || 0), 0);
  const ratio = totalLimit > 0 ? totalBalance / totalLimit : 0;
  return {
    totalBalance,
    totalLimit,
    ratio,
    pct: Math.round(ratio * 1000) / 10
  };
}

function calculateScore(profile, utilPct) {
  // 1. Payment History (35%)
  const basePay = clamp(((Number(profile.onTimeRate) - 65) / 35) * 100, 0, 100);
  const penalty = Number(profile.missedRecent || 0) * 14;
  const paymentScore = clamp(basePay - penalty, 8, 100);

  // 2. Credit Utilization (30%)
  let utilScore;
  if (utilPct <= 10) utilScore = 100 - utilPct * 0.4;
  else if (utilPct <= 30) utilScore = 96 - (utilPct - 10) * 1.1;
  else if (utilPct <= 50) utilScore = 74 - (utilPct - 30) * 1.4;
  else if (utilPct <= 75) utilScore = 46 - (utilPct - 50) * 1.0;
  else utilScore = Math.max(8, 21 - (utilPct - 75) * 0.5);

  // 3. Credit Age (15%)
  const ageYears = Number(profile.ageYears || 0.5);
  const ageScore = clamp(24 + ageYears * 11.2, 24, 100);

  // 4. Credit Mix (10%)
  const mixScore = MIX_SCORES[profile.mix] || 70;

  // 5. New Credit / Hard Inquiries (10%)
  const inquiries = Number(profile.inquiries || 0);
  const inquiryScore = clamp(100 - inquiries * 14.5, 12, 100);

  const weighted =
    paymentScore * 0.35 +
    utilScore * 0.30 +
    ageScore * 0.15 +
    mixScore * 0.10 +
    inquiryScore * 0.10;

  const score = Math.round(clamp(300 + weighted * 6, 300, 900));

  return {
    score,
    weighted: Math.round(weighted * 10) / 10,
    factors: [
      {
        key: "payment",
        label: "Payment History",
        weight: 35,
        subScore: Math.round(paymentScore),
        metric: `${profile.onTimeRate}% on-time · ${profile.missedRecent} missed (12m)`,
        note:
          profile.missedRecent > 0
            ? "Recent missed payments carry heavy drag. 6+ months of clean streaks help recover fast."
            : "Strong foundation. Keep auto-debit active for full amount due."
      },
      {
        key: "utilization",
        label: "Credit Utilization",
        weight: 30,
        subScore: Math.round(utilScore),
        metric: `${utilPct.toFixed(1)}% used`,
        note:
          utilPct > 30
            ? "Fastest lever! Lowering reported balance below 30% (ideally <10%) reflects in 30–45 days."
            : utilPct > 10
              ? "Good zone. Dropping under 10% can unlock another 8–16 pts."
              : "Optimal utilization tier reported to bureaus."
      },
      {
        key: "age",
        label: "Credit Age",
        weight: 15,
        subScore: Math.round(ageScore),
        metric: `${ageYears.toFixed(1)} yrs avg`,
        note:
          ageYears < 3
            ? "Relatively young profile — avoid closing your oldest zero-fee card."
            : "Healthy history depth contributing steady stability."
      },
      {
        key: "inquiries",
        label: "Hard Inquiries",
        weight: 10,
        subScore: Math.round(inquiryScore),
        metric: `${inquiries} in last 12m`,
        note:
          inquiries >= 3
            ? "Multiple applications signal credit hunger. Pause new applications for 90 days."
            : "Low inquiry velocity — great for upcoming loan underwriting."
      },
      {
        key: "mix",
        label: "Credit Mix",
        weight: 10,
        subScore: Math.round(mixScore),
        metric:
          profile.mix === "balanced"
            ? "Balanced"
            : profile.mix === "unsecured"
              ? "Unsecured only"
              : "Single product",
        note:
          profile.mix === "balanced"
            ? "Healthy combination of secured and unsecured credit lines."
            : "A mix of secured + unsecured credit helps slightly over time — don't borrow just for mix."
      }
    ]
  };
}

function getTier(score) {
  if (score >= 780) return { label: "Excellent", cls: "tier-excellent", color: "#059669", apr: 8.45 };
  if (score >= 750) return { label: "Very Good", cls: "tier-excellent", color: "#059669", apr: 8.65 };
  if (score >= 700) return { label: "Good", cls: "tier-good", color: "#1d4ed8", apr: 9.10 };
  if (score >= 650) return { label: "Fair", cls: "tier-fair", color: "#d97706", apr: 9.75 };
  return { label: "Needs Work", cls: "tier-poor", color: "#dc2626", apr: 10.60 };
}

function monthlyEMI(principal, annualRatePct, years) {
  const r = annualRatePct / 12 / 100;
  const n = years * 12;
  if (r === 0 || n === 0) return n > 0 ? principal / n : 0;
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

function computeLoanSavings(baseScore, targetScore, loanLakh, tenureYears) {
  const principal = Math.max(1, Number(loanLakh) || 50) * 100000;
  const years = clamp(Number(tenureYears) || 20, 1, 40);
  const baseTier = getTier(baseScore);
  const targetTier = getTier(targetScore);
  const baseEmi = monthlyEMI(principal, baseTier.apr, years);
  const targetEmi = monthlyEMI(principal, targetTier.apr, years);
  const emiDiff = Math.max(0, baseEmi - targetEmi);
  const totalInterestDiff = emiDiff * years * 12;
  return { baseTier, targetTier, baseEmi, targetEmi, emiDiff, totalInterestDiff };
}

function generateActionPlan(state, utilObj) {
  const actions = [];

  if (utilObj.pct > 30) {
    const payFor30 = Math.max(0, utilObj.totalBalance - utilObj.totalLimit * 0.30);
    actions.push({
      id: "act-util-30",
      phase: "30",
      title: "Bring overall utilization under 30%",
      desc: `Pay ${formatINR(payFor30)} at least 2 days before your next card statement closes so bureaus snapshot a healthier balance.`,
      points: utilObj.pct > 55 ? 34 : 24,
      effort: "Medium",
      category: "Utilization"
    });
  }

  if (utilObj.pct > 10) {
    const payFor10 = Math.max(0, utilObj.totalBalance - utilObj.totalLimit * 0.10);
    actions.push({
      id: "act-util-10",
      phase: "60",
      title: "Optimize to the <10% prime utilization band",
      desc: `Target ${formatINR(payFor10)} extra repayment or request a soft credit limit increase on your primary card.`,
      points: 14,
      effort: "Medium",
      category: "Utilization"
    });
  }

  actions.push({
    id: "act-autopay",
    phase: "30",
    title: "Turn on Auto-Debit (Total Amount Due)",
    desc: "Automate full statement payment for all active cards & EMIs to eliminate accidental late marks.",
    points: state.profile.missedRecent > 0 ? 18 : 8,
    effort: "Low",
    category: "Payment History"
  });

  if (state.profile.missedRecent > 0) {
    actions.push({
      id: "act-streak",
      phase: "90",
      title: "Build a 3-month zero-delinquency streak",
      desc: "Recency fades quickly — 3 consecutive on-time cycles begin repairing recent late-payment damage.",
      points: 22,
      effort: "High",
      category: "Payment History"
    });
  }

  if (state.profile.inquiries >= 2) {
    actions.push({
      id: "act-freeze",
      phase: "60",
      title: "Pause new loan & card applications (90 days)",
      desc: `You have ${state.profile.inquiries} inquiries in 12 months. Use pre-approved soft checks only.`,
      points: state.profile.inquiries >= 3 ? 12 : 7,
      effort: "Low",
      category: "Inquiries"
    });
  }

  if (state.disputes.length > 0) {
    actions.push({
      id: "act-dispute",
      phase: "30",
      title: `Resolve ${state.disputes.length} bureau report discrepanc${state.disputes.length === 1 ? "y" : "ies"}`,
      desc: `File formal correction with ${state.disputes[0].bureau} using lender closure/payment proof.`,
      points: 15,
      effort: "Medium",
      category: "Report Accuracy"
    });
  }

  actions.push({
    id: "act-old-card",
    phase: "60",
    title: "Preserve your oldest zero-fee credit card",
    desc: "Put one small recurring utility or OTT subscription on it so your average credit age keeps climbing.",
    points: 6,
    effort: "Low",
    category: "Credit Age"
  });

  actions.push({
    id: "act-refi-check",
    phase: "90",
    title: "Run a Sure Loan Refinance Readiness Check",
    desc: "Once projected score crosses 750+, compare your current loan rate against market benchmarks to cut overpayment.",
    points: 5,
    effort: "Low",
    category: "Sure Synergy"
  });

  return actions;
}

function getNextRbiReportingDate(now = new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();
  const lastDayOfMonth = new Date(year, month + 1, 0).getDate();

  let cutoffDate;
  if (day <= 15) {
    cutoffDate = new Date(year, month, 15);
  } else {
    cutoffDate = new Date(year, month, lastDayOfMonth);
  }
  const daysToCutoff = Math.max(0, Math.ceil((cutoffDate - new Date(year, month, day)) / (1000 * 60 * 60 * 24)));
  const bureauSyncDate = new Date(cutoffDate);
  bureauSyncDate.setDate(bureauSyncDate.getDate() + 7); // RBI allows 7 calendar days after fortnightly cutoff

  return {
    cutoffLabel: cutoffDate.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    syncByLabel: bureauSyncDate.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    daysToCutoff
  };
}

function getApprovalOdds(score) {
  const pct = (v) => clamp(Math.round(v), 12, 98);
  return [
    {
      product: "Home Loan / Refinance",
      odds: score >= 780 ? 96 : score >= 750 ? 90 : score >= 700 ? 74 : score >= 650 ? 48 : 22,
      note: score >= 750 ? "Eligible for lowest bank spreads" : "Cross 750 for best refinancing rate"
    },
    {
      product: "Balance Transfer",
      odds: score >= 760 ? 94 : score >= 720 ? 82 : score >= 675 ? 58 : 28,
      note: score >= 720 ? "Strong lender competition" : "Paydown utilization to improve terms"
    },
    {
      product: "Prime Credit Card",
      odds: pct(score >= 760 ? 92 : score >= 720 ? 78 : score >= 670 ? 45 : 18),
      note: score >= 720 ? "Pre-approved offers likely" : "Focus on streak before applying"
    }
  ];
}

function buildEnrichedState(state) {
  const utilization = computeUtilization(state.cards);
  const scoring = calculateScore(state.profile, utilization.pct);
  const tier = getTier(scoring.score);
  const actions = generateActionPlan(state, utilization);

  const unlockedPts = actions
    .filter((a) => state.completedActions.includes(a.id))
    .reduce((sum, a) => sum + a.points, 0);
  const totalActionPts = actions.reduce((sum, a) => sum + a.points, 0);

  const projectedWithAll = Math.min(900, scoring.score + Math.round(totalActionPts * 0.85));
  const projectedActive = Math.min(
    900,
    scoring.score + Math.round(totalActionPts * 0.65) + Math.round(unlockedPts * 0.25)
  );

  const loanSavings = computeLoanSavings(
    scoring.score,
    projectedActive,
    state.loanAmountLakh,
    state.loanTenureYears
  );

  const offsets = state.bureauOffsets || { cibil: 0, experian: 10, crif: -5, equifax: 4 };
  const bureaus = [
    { key: "cibil", name: "CIBIL", score: clamp(scoring.score + (offsets.cibil || 0), 300, 900) },
    { key: "experian", name: "Experian", score: clamp(scoring.score + (offsets.experian || 0), 300, 900) },
    { key: "crif", name: "CRIF High Mark", score: clamp(scoring.score + (offsets.crif || 0), 300, 900) },
    { key: "equifax", name: "Equifax", score: clamp(scoring.score + (offsets.equifax || 0), 300, 900) }
  ];

  const reportingCycle = getNextRbiReportingDate();
  const approvalOdds = getApprovalOdds(scoring.score);

  return {
    ...state,
    computed: {
      utilization,
      score: scoring.score,
      weighted: scoring.weighted,
      factors: scoring.factors,
      tier,
      actions,
      unlockedPts,
      totalActionPts,
      projectedActive,
      projectedWithAll,
      loanSavings,
      bureaus,
      reportingCycle,
      approvalOdds
    }
  };
}

module.exports = {
  clamp,
  computeUtilization,
  calculateScore,
  getTier,
  computeLoanSavings,
  generateActionPlan,
  buildEnrichedState
};
