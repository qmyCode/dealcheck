// DealCheck filtering and sorting — pure functions over the deal list.
// State is a plain object; applyFilters returns a new sorted array and
// never mutates the data.

import { discountPct, dealScore } from "./deal-score.js";

export const DISCOUNT_TIERS = [
  { key: "all", label: "Any discount", min: 0 },
  { key: "30", label: "30%+", min: 30 },
  { key: "50", label: "50%+", min: 50 },
  { key: "70", label: "70%+", min: 70 },
];

export const SORTS = [
  { key: "score", label: "Deal score" },
  { key: "discount", label: "Biggest discount" },
  { key: "price-asc", label: "Price, low to high" },
  { key: "price-desc", label: "Price, high to low" },
];

export function defaultState() {
  return {
    query: "",
    category: "all",
    store: "all",
    tier: "all",
    verdict: "all",
    sort: "score",
  };
}

function matchesQuery(deal, query) {
  if (!query) return true;
  const haystack = `${deal.name} ${deal.store} ${deal.category}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

export function applyFilters(deals, state) {
  const tier = DISCOUNT_TIERS.find((t) => t.key === state.tier) ?? DISCOUNT_TIERS[0];
  const out = deals.filter((deal) => {
    if (state.category !== "all" && deal.category !== state.category) return false;
    if (state.store !== "all" && deal.store !== state.store) return false;
    if (state.verdict !== "all" && deal.verdict !== state.verdict) return false;
    if (discountPct(deal) < tier.min) return false;
    return matchesQuery(deal, state.query);
  });

  const by = {
    score: (a, b) => dealScore(b) - dealScore(a) || discountPct(b) - discountPct(a),
    discount: (a, b) => discountPct(b) - discountPct(a) || a.salePrice - b.salePrice,
    "price-asc": (a, b) => a.salePrice - b.salePrice,
    "price-desc": (a, b) => b.salePrice - a.salePrice,
  }[state.sort];
  return by ? out.sort(by) : out;
}

// Group deals that share a `compare` label: same product, several stores,
// each group sorted cheapest first.
export function compareGroups(deals) {
  const groups = new Map();
  for (const deal of deals) {
    if (!deal.compare) continue;
    if (!groups.has(deal.compare)) groups.set(deal.compare, []);
    groups.get(deal.compare).push(deal);
  }
  return [...groups.entries()]
    .map(([label, items]) => ({
      label,
      items: [...items].sort((a, b) => a.salePrice - b.salePrice),
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}
