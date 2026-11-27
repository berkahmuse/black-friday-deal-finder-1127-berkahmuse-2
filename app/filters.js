// Filtering and sorting for the deal board. Pure functions over the deal
// list, so the list view and the counts stay in agreement.

export function percentOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function saved(d) {
  return Math.round((d.was - d.price) * 100) / 100;
}

export function verdictRank(d) {
  return d.verdict === "new-low" ? 0 : d.verdict === "strong" ? 1 : 2;
}

// state: { query, category, store, minDiscount, sort }
export function applyFilters(deals, state) {
  const q = (state.query || "").trim().toLowerCase();
  const min = Number(state.minDiscount || 0);
  let out = deals.filter((d) => {
    if (state.category && state.category !== "All" && d.category !== state.category) return false;
    if (state.store && state.store !== "All" && d.store !== state.store) return false;
    if (percentOff(d) < min) return false;
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const sort = state.sort || "best";
  const by = {
    best: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
    saving: (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a),
    price: (a, b) => a.price - b.price || percentOff(b) - percentOff(a),
    verdict: (a, b) => verdictRank(a) - verdictRank(b) || percentOff(b) - percentOff(a),
  };
  return out.sort(by[sort] || by.best);
}

export function totals(deals) {
  const totalSaved = deals.reduce((s, d) => s + (d.was - d.price), 0);
  const best = deals.reduce((m, d) => (percentOff(d) > percentOff(m) ? d : m), deals[0]);
  const newLows = deals.filter((d) => d.verdict === "new-low").length;
  return {
    count: deals.length,
    stores: new Set(deals.map((d) => d.store)).size,
    totalSaved: Math.round(totalSaved),
    bestDiscount: percentOff(best),
    newLows,
  };
}
