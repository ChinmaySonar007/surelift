async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data && data.error) msg = data.error;
    } catch {
      // ignore json parse error
    }
    throw new Error(msg);
  }
  return res.json();
}

export const api = {
  getPersonas: () => request("/api/personas"),
  getState: () => request("/api/state"),
  selectPersona: (personaId) =>
    request(`/api/personas/${personaId}/select`, { method: "POST" }),
  resetState: () => request("/api/reset", { method: "POST" }),
  projectSimulator: (payload) =>
    request("/api/simulator/project", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  saveLoanAssumptions: (payload) =>
    request("/api/loan-assumptions", {
      method: "PUT",
      body: JSON.stringify(payload)
    }),
  setUtilTarget: (target) =>
    request("/api/cards/target", {
      method: "PUT",
      body: JSON.stringify({ target })
    }),
  addCard: (card) =>
    request("/api/cards", {
      method: "POST",
      body: JSON.stringify(card)
    }),
  updateCard: (cardId, patch) =>
    request(`/api/cards/${cardId}`, {
      method: "PATCH",
      body: JSON.stringify(patch)
    }),
  deleteCard: (cardId) =>
    request(`/api/cards/${cardId}`, { method: "DELETE" }),
  toggleAction: (actionId) =>
    request(`/api/actions/${actionId}/toggle`, { method: "POST" }),
  toggleGuardrail: (guardrailId) =>
    request(`/api/guardrails/${guardrailId}/toggle`, { method: "POST" }),
  addDispute: (dispute) =>
    request("/api/disputes", {
      method: "POST",
      body: JSON.stringify(dispute)
    }),
  deleteDispute: (disputeId) =>
    request(`/api/disputes/${disputeId}`, { method: "DELETE" })
};

export function formatINR(num) {
  return "₹" + Math.round(Number(num) || 0).toLocaleString("en-IN");
}
