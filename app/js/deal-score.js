// DealCheck scoring — the discount on every card is computed here from the
// deal's two prices, never stored, so a card can never show a percentage
// its own prices do not support. The deal score weighs that discount by
// the verdict: a new low earns more than the same percentage off a price
// that was never real.

export const VERDICTS = {
  "new-low": { label: "New low", weight: 1.15 },
  strong: { label: "Strong deal", weight: 1.0 },
  fair: { label: "Fair price", weight: 0.55 },
  inflated: { label: "Inflated — skip", weight: 0.15 },
};

// Whole-percent discount of salePrice against usualPrice, rounded the way
// a shopper would read it.
export function discountPct(deal) {
  if (!deal.usualPrice || deal.usualPrice <= 0) return 0;
  return Math.round(((deal.usualPrice - deal.salePrice) / deal.usualPrice) * 100);
}

// 0–100 ranking score: the true discount, discounted itself when the
// verdict says the headline percentage flatters the deal.
export function dealScore(deal) {
  const weight = (VERDICTS[deal.verdict] ?? VERDICTS.fair).weight;
  return Math.round(discountPct(deal) * weight);
}

export function verdictLabel(deal) {
  return (VERDICTS[deal.verdict] ?? VERDICTS.fair).label;
}

// One money format everywhere: $1,349.99 for priced items, $228 when the
// price is whole. Tabular figures come from the stylesheet.
export function formatPrice(value) {
  const hasCents = Math.abs(value % 1) > 0.001;
  return (
    "$" +
    value.toLocaleString("en-US", {
      minimumFractionDigits: hasCents ? 2 : 0,
      maximumFractionDigits: 2,
    })
  );
}

export function savings(deal) {
  return deal.usualPrice - deal.salePrice;
}
