const PERSONAS = {
  priya: {
    id: "priya",
    name: "Priya Mehta",
    headline: "Salaried engineer with high credit card utilization before statement date",
    goal: "Reach 750+ before applying for a ₹50L home loan in 6 months",
    loanAmountLakh: 50,
    loanTenureYears: 20,
    profile: {
      onTimeRate: 97,
      missedRecent: 0,
      ageYears: 3.5,
      inquiries: 2,
      mix: "unsecured"
    },
    bureauOffsets: { cibil: 0, experian: 14, crif: -8, equifax: 6 },
    cards: [
      { id: "c1", name: "HDFC Regalia", balance: 62000, limit: 100000, billDay: 14 },
      { id: "c2", name: "ICICI Amazon Pay", balance: 48000, limit: 75000, billDay: 21 },
      { id: "c3", name: "Axis Ace", balance: 9500, limit: 50000, billDay: 8 }
    ],
    disputes: [
      {
        id: "d1",
        title: "Old employer corporate card still listed as active",
        bureau: "CIBIL",
        lender: "HDFC Bank",
        severity: "Medium",
        status: "Pending Lender Update",
        filedAt: "2026-11-18"
      }
    ]
  },
  rohan: {
    id: "rohan",
    name: "Rohan Kulkarni",
    headline: "Rebuilding credit after 2 missed EMI payments during a job switch",
    goal: "Stabilize payment streak and cross 700+ within 6–9 months",
    loanAmountLakh: 25,
    loanTenureYears: 15,
    profile: {
      onTimeRate: 84,
      missedRecent: 2,
      ageYears: 4.0,
      inquiries: 4,
      mix: "balanced"
    },
    bureauOffsets: { cibil: 0, experian: -6, crif: 12, equifax: -4 },
    cards: [
      { id: "c1", name: "SBI SimplyCLICK", balance: 39000, limit: 50000, billDay: 12 },
      { id: "c2", name: "Kotak League", balance: 18500, limit: 40000, billDay: 25 }
    ],
    disputes: [
      {
        id: "d1",
        title: "Duplicate late payment flag on March EMI",
        bureau: "Experian",
        lender: "Kotak Mahindra Bank",
        severity: "High",
        status: "Submitted",
        filedAt: "2026-11-10"
      }
    ]
  },
  ananya: {
    id: "ananya",
    name: "Ananya Iyer",
    headline: "First-time borrower / student building a credit footprint from scratch",
    goal: "Build a reliable 760+ profile early with zero interest paid",
    loanAmountLakh: 15,
    loanTenureYears: 10,
    profile: {
      onTimeRate: 100,
      missedRecent: 0,
      ageYears: 1.0,
      inquiries: 2,
      mix: "single"
    },
    bureauOffsets: { cibil: 0, experian: 18, crif: -12, equifax: 9 },
    cards: [
      { id: "c1", name: "OneCard (FD-Backed)", balance: 11200, limit: 30000, billDay: 18 }
    ],
    disputes: []
  },
  vikram: {
    id: "vikram",
    name: "Vikram Nair",
    headline: "Near-prime borrower optimizing the last 30 points for best loan spread",
    goal: "Unlock 780+ tier to refinance an existing ₹75L home loan with Sure",
    loanAmountLakh: 75,
    loanTenureYears: 20,
    profile: {
      onTimeRate: 99,
      missedRecent: 0,
      ageYears: 6.5,
      inquiries: 3,
      mix: "balanced"
    },
    bureauOffsets: { cibil: 0, experian: 11, crif: 4, equifax: 8 },
    cards: [
      { id: "c1", name: "HDFC Infinia", balance: 96000, limit: 250000, billDay: 16 },
      { id: "c2", name: "Amex MRCC", balance: 28000, limit: 120000, billDay: 10 },
      { id: "c3", name: "ICICI Coral", balance: 12000, limit: 80000, billDay: 22 }
    ],
    disputes: []
  }
};

const DEFAULT_GUARDRAILS = [
  {
    id: "g1",
    title: "Enable Auto-Debit (Total Amount Due)",
    desc: "Prevents accidental 1-day late marks on cards and EMIs (35% weight).",
    enabled: true
  },
  {
    id: "g2",
    title: "Pre-Statement Alert (T−2 Days)",
    desc: "Pay down balances before billing closes so the fortnightly RBI bureau sync reflects low utilization.",
    enabled: false
  },
  {
    id: "g3",
    title: "Hard-Inquiry Cooldown (90 Days)",
    desc: "Pause new card or loan applications to avoid credit-hunger flags during underwriting.",
    enabled: false
  },
  {
    id: "g4",
    title: "Keep Oldest Zero-Fee Card Active",
    desc: "Put one small recurring bill on your oldest card to preserve credit history length.",
    enabled: true
  },
  {
    id: "g5",
    title: "Fortnightly Soft-Pull Monitoring",
    desc: "Track updates across all 4 bureaus after every 15-day lender reporting cycle (zero score impact).",
    enabled: false
  }
];

module.exports = { PERSONAS, DEFAULT_GUARDRAILS };
