// The deal board: hash routes, live search and filters, no network.
//
//   #/                 the board, with search and filters
//   #/deal/<id>        one deal, with its verdict and evidence
//
// Filter state also reads from the query string (?q=, ?cat=, ?store=,
// ?min=, ?sort=) so any filtered view has its own address. The board
// re-renders in place as the shopper types or picks a filter.
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, CATEGORIES, STORES } from "./deals.js";
import { applyFilters, totals } from "./filters.js";
import { board, dealCard, dealPage, missing } from "./views.js";

const app = document.getElementById("app");
const total = totals(deals);
const SORT_LABELS = {
  best: "biggest discount",
  saving: "biggest saving",
  price: "lowest price",
  verdict: "new lows first",
};

function readState() {
  const params = new URLSearchParams(location.search);
  return {
    query: params.get("q") || "",
    category: params.get("cat") || "All",
    store: params.get("store") || "All",
    minDiscount: params.get("min") || "0",
    sort: params.get("sort") || "best",
    categories: CATEGORIES,
    stores: STORES,
  };
}

function renderBoard() {
  const state = readState();
  app.innerHTML = board(applyFilters(deals, state), state, total);
  const grid = app.querySelector("#grid");
  const count = app.querySelector("#count");

  const refresh = () => {
    const now = readState();
    const shown = applyFilters(deals, now);
    grid.innerHTML = shown.map((d) => dealCard(d)).join("");
    count.textContent = `Showing ${shown.length} of ${total.count} deals · sorted by ${SORT_LABELS[now.sort] || SORT_LABELS.best}`;
  };

  const onFilter = (event) => {
    const params = new URLSearchParams(location.search);
    const field = event.target.id;
    const value = event.target.value;
    const key = { q: "q", category: "cat", store: "store", minDiscount: "min", sort: "sort" }[field];
    const isDefault =
      (field === "q" && value === "") ||
      ((field === "category" || field === "store") && value === "All") ||
      (field === "minDiscount" && Number(value) === 0) ||
      (field === "sort" && value === "best");
    if (isDefault) params.delete(key);
    else params.set(key, value);
    const next = params.toString();
    history.replaceState(null, "", next ? `${location.pathname}?${next}${location.hash}` : `${location.pathname}${location.hash}`);
    refresh();
  };

  app.querySelector("#q").addEventListener("input", onFilter);
  for (const id of ["category", "store", "minDiscount", "sort"]) {
    app.querySelector(`#${id}`).addEventListener("change", onFilter);
  }
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const id = decodeURIComponent(match[1]);
    const found = deals.find((d) => d.id === id);
    document.title = `${found ? found.title : "Not found"} | Deal Beacon`;
    app.innerHTML = found ? dealPage(found) : missing(id);
  } else {
    document.title = "Deal Beacon — Black Friday 2026 deal finder";
    renderBoard();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
