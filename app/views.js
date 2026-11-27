// HTML for every page of the deal board, built from the deal data. Every
// value is escaped before it goes into the page.

import { percentOff, saved } from "./filters.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) =>
  "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const day = (iso) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" }) + " UTC";

export const VERDICT_LABEL = {
  "new-low": "NEW LOW",
  strong: "STRONG DEAL",
  routine: "ROUTINE — CHECK FIRST",
};

export function verdictBadge(d) {
  return `<span class="verdict verdict-${d.verdict}">${VERDICT_LABEL[d.verdict]}</span>`;
}

function storeChip(d) {
  return `<span class="store store-${d.store.toLowerCase().replace(/[^a-z]/g, "")}">${escape(d.store)}</span>`;
}

export function dealCard(d) {
  return `<article class="card">
  <div class="card-top">${storeChip(d)}<span class="cat">${escape(d.category)}</span>${verdictBadge(d)}</div>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="prices"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="evidence">${escape(d.evidence)}</p>
  ${d.alsoAt ? `<p class="also">Also at ${escape(d.alsoAt)}</p>` : ""}
  <p class="meta">Checked ${day(d.checked)} · ${escape(d.source)}</p>
  <p class="cta"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a>
  <a class="details" href="#/deal/${encodeURIComponent(d.id)}">Why this is a deal →</a></p>
</article>`;
}

export function board(deals, state, total) {
  const cards = deals.map(dealCard).join("\n");
  const empty = deals.length === 0
    ? `<p class="empty">No deal matches those filters. <a href="#/">Clear the filters</a> to see all ${total.count} deals.</p>`
    : "";
  return `<section class="stats" aria-label="Sale summary">
  <div><strong>${total.count}</strong><span>verified deals</span></div>
  <div><strong>${total.stores}</strong><span>stores</span></div>
  <div><strong>${usd(total.totalSaved)}</strong><span>total savings</span></div>
  <div><strong>${total.bestDiscount}%</strong><span>biggest cut</span></div>
  <div><strong>${total.newLows}</strong><span>new lows</span></div>
</section>
<section class="filters" aria-label="Search and filters">
  <label class="search">Search <input id="q" type="search" placeholder="Try “AirPods”, “TV”, “Dyson”…" value="${escape(state.query || "")}"></label>
  <label>Category
    <select id="category">
      <option value="All">All categories</option>
      ${state.categories.map((c) => `<option${c === state.category ? " selected" : ""}>${escape(c)}</option>`).join("")}
    </select>
  </label>
  <label>Store
    <select id="store">
      <option value="All">All stores</option>
      ${state.stores.map((s) => `<option${s === state.store ? " selected" : ""}>${escape(s)}</option>`).join("")}
    </select>
  </label>
  <label>Min. discount
    <select id="minDiscount">
      ${[0, 20, 30, 40, 50].map((n) => `<option value="${n}"${Number(state.minDiscount) === n ? " selected" : ""}>${n === 0 ? "Any discount" : n + "% off or more"}</option>`).join("")}
    </select>
  </label>
  <label>Sort by
    <select id="sort">
      <option value="best"${state.sort === "best" ? " selected" : ""}>Biggest discount</option>
      <option value="saving"${state.sort === "saving" ? " selected" : ""}>Biggest saving ($)</option>
      <option value="price"${state.sort === "price" ? " selected" : ""}>Lowest price</option>
      <option value="verdict"${state.sort === "verdict" ? " selected" : ""}>New lows first</option>
    </select>
  </label>
</section>
<p class="count" id="count">Showing ${deals.length} of ${total.count} deals · sorted by ${{ best: "biggest discount", saving: "biggest saving", price: "lowest price", verdict: "new lows first" }[state.sort || "best"]}</p>
<div class="grid" id="grid">${cards}</div>
${empty}
<section class="method">
  <h2>How every deal was checked</h2>
  <p>Each price on this board was read by the maker on <strong>Nov 27, 2026</strong>, at the store or in a deals roundup that names the store — never copied from another deal site's list. The verdict on each card says whether the price is a genuine low: <strong>NEW LOW</strong> means the lowest price ever tracked, <strong>STRONG DEAL</strong> a deep cut at or near its lowest, and <strong>ROUTINE</strong> a small cut worth comparing before you buy. Prices change fast in Black Friday week; the store page is the final word.</p>
</section>`;
}

export function dealPage(d) {
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top">${storeChip(d)}<span class="cat">${escape(d.category)}</span>${verdictBadge(d)}</div>
  <h1>${escape(d.title)}</h1>
  <p class="prices big"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))} (${percentOff(d)}% off the usual ${usd(d.was)})</p>
  <h2>Is it really a deal?</h2>
  <p>${escape(d.evidence)}</p>
  ${d.alsoAt ? `<p class="also">Price check across stores: also at ${escape(d.alsoAt)} — compare before you buy.</p>` : ""}
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Checked</dt><dd>${day(d.checked)}</dd>
    <dt>Price read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p class="cta"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">Buy it at ${escape(d.store)} ↗</a></p>
  <p class="note">Prices were checked Nov 27, 2026 and can change. The store page shows the live price.</p>
</article>`;
}

export function missing(id) {
  return `<h1>Deal not found</h1>
<p>There is no deal called “${escape(id)}” on this board. <a href="#/">See all deals</a>.</p>`;
}
