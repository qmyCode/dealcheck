// DealCheck boot — builds the filter controls, wires every control to the
// filter state, and re-renders the grid on any change. The initial state
// can be set from the URL hash (e.g. #cat=TVs&min=50) so a filtered view
// is linkable and screenshot-able.

import { DEALS, CATEGORIES, STORES } from "./deals-data.js";
import { VERDICTS } from "./deal-score.js";
import { DISCOUNT_TIERS, SORTS, defaultState, applyFilters, compareGroups } from "./filters.js";
import { renderDeals, renderCompare, renderEmpty, renderPodium, createDealModal } from "./render.js";

const state = defaultState();
const modal = createDealModal();
let modalDealFromHash = null;

// Optional starting view from the hash: #q=…&cat=…&store=…&min=50&verdict=…&sort=…
(function stateFromHash() {
  const params = new URLSearchParams(location.hash.replace(/^#/, ""));
  if (params.get("q")) state.query = params.get("q");
  if (CATEGORIES.includes(params.get("cat"))) state.category = params.get("cat");
  if (STORES.includes(params.get("store"))) state.store = params.get("store");
  if (VERDICTS[params.get("verdict")]) state.verdict = params.get("verdict");
  if (SORTS.some((s) => s.key === params.get("sort"))) state.sort = params.get("sort");
  const tier = DISCOUNT_TIERS.find((t) => t.key === params.get("tier") || t.min === Number(params.get("min")));
  if (tier) state.tier = tier.key;
  // Capture-only density for the cover screenshot (#shot=cover): same page,
  // same data, tighter chrome so more complete cards fit in one frame.
  // Without the hash the site renders exactly as before.
  if (params.get("shot") === "cover") document.body.classList.add("shot-compact");
  // #deal=<exact product name> opens that deal's detail modal on load —
  // used for the phone screenshot; harmless for any visitor who has it.
  if (params.get("deal")) {
    modalDealFromHash = DEALS.find((d) => d.name === params.get("deal")) ?? null;
  }
})();

const grid = document.querySelector("#deal-grid");
const emptyBox = document.querySelector("#empty");
const countLine = document.querySelector("#results-count");
const searchInput = document.querySelector("#search");
const chipsBox = document.querySelector("#category-chips");
const storeSelect = document.querySelector("#store-filter");
const tierSelect = document.querySelector("#tier-filter");
const verdictSelect = document.querySelector("#verdict-filter");
const sortSelect = document.querySelector("#sort");

function fillSelect(select, options, value) {
  select.replaceChildren(
    ...options.map((opt) => {
      const node = document.createElement("option");
      node.value = opt.key;
      node.textContent = opt.label;
      return node;
    }),
  );
  select.value = value;
}

function buildChips() {
  const counts = new Map(CATEGORIES.map((c) => [c, DEALS.filter((d) => d.category === c).length]));
  const options = [{ key: "all", label: `All categories · ${DEALS.length}` }];
  for (const c of CATEGORIES) options.push({ key: c, label: `${c} · ${counts.get(c)}` });
  chipsBox.replaceChildren(
    ...options.map((opt) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip" + (state.category === opt.key ? " is-active" : "");
      chip.textContent = opt.label;
      chip.setAttribute("aria-pressed", String(state.category === opt.key));
      chip.addEventListener("click", () => {
        state.category = opt.key;
        buildChips();
        render();
      });
      return chip;
    }),
  );
}

function render() {
  const deals = applyFilters(DEALS, state);
  countLine.textContent =
    deals.length === DEALS.length
      ? `Showing all ${DEALS.length} deals`
      : `Showing ${deals.length} of ${DEALS.length} deals`;
  if (deals.length === 0) {
    grid.replaceChildren();
    renderEmpty(emptyBox, clearFilters);
    emptyBox.hidden = false;
  } else {
    emptyBox.hidden = true;
    emptyBox.replaceChildren();
    renderDeals(grid, deals, (deal) => modal.open(deal));
  }
}

function clearFilters() {
  Object.assign(state, defaultState());
  searchInput.value = "";
  storeSelect.value = state.store;
  tierSelect.value = state.tier;
  verdictSelect.value = state.verdict;
  sortSelect.value = state.sort;
  buildChips();
  render();
}

searchInput.value = state.query;
searchInput.addEventListener("input", () => {
  state.query = searchInput.value.trim();
  render();
});

fillSelect(storeSelect, [{ key: "all", label: "All stores" }, ...STORES.map((s) => ({ key: s, label: s }))], state.store);
storeSelect.addEventListener("change", () => {
  state.store = storeSelect.value;
  render();
});

fillSelect(tierSelect, DISCOUNT_TIERS.map((t) => ({ key: t.key, label: t.label })), state.tier);
tierSelect.addEventListener("change", () => {
  state.tier = tierSelect.value;
  render();
});

fillSelect(
  verdictSelect,
  [
    { key: "all", label: "Any verdict" },
    ...Object.entries(VERDICTS).map(([key, v]) => ({ key, label: v.label })),
  ],
  state.verdict,
);
verdictSelect.addEventListener("change", () => {
  state.verdict = verdictSelect.value;
  render();
});

fillSelect(sortSelect, SORTS, state.sort);
sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value;
  render();
});

buildChips();
// The podium is the catalogue sorted by deal score, top three — the same
// ordering the grid uses by default, so the two never disagree.
renderPodium(
  document.querySelector("#podium-grid"),
  applyFilters(DEALS, defaultState()).slice(0, 3),
  (deal) => modal.open(deal),
);
renderCompare(document.querySelector("#compare-groups"), compareGroups(DEALS));
render();
if (modalDealFromHash) modal.open(modalDealFromHash);
