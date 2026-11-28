// DealCheck rendering — builds deal cards, the cross-store compare section
// and the empty state. Everything is created with DOM calls and textContent,
// so a product name can never break the markup.

import { discountPct, dealScore, verdictLabel, formatPrice } from "./deal-score.js";

// One small original line icon per category (24×24, 1.5 stroke).
const ICON_PATHS = {
  TVs: '<rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M9 21h6"/>',
  "Laptops & Computers":
    '<rect x="4" y="5" width="16" height="10" rx="1.5"/><path d="M2.5 19h19"/>',
  "Headphones & Audio":
    '<path d="M4 15v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="7" rx="1.5"/><rect x="17" y="14" width="4" height="7" rx="1.5"/>',
  Phones: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M10.5 5.5h3"/>',
  Tablets: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M10.5 18.5h3"/>',
  Gaming:
    '<path d="M7.5 7h9A5.5 5.5 0 0 1 22 12.5v1A3.6 3.6 0 0 1 15.7 16L14.2 14.5H9.8L8.3 16A3.6 3.6 0 0 1 2 13.5v-1A5.5 5.5 0 0 1 7.5 7z"/><path d="M7.5 10v4M5.5 12h4"/><circle cx="15.8" cy="11" r="0.6" fill="currentColor"/><circle cx="17.6" cy="13" r="0.6" fill="currentColor"/>',
  "Smart Home":
    '<path d="M12 3a6 6 0 0 1 3.4 10.9c-.6.5-.9 1-1 2.1H9.6c-.1-1.1-.4-1.6-1-2.1A6 6 0 0 1 12 3z"/><path d="M9.8 18.5h4.4M10.6 21h2.8"/>',
  "Kitchen & Home":
    '<path d="M4 11h16v4.5A4.5 4.5 0 0 1 15.5 20h-7A4.5 4.5 0 0 1 4 15.5V11z"/><path d="M3 11h18"/><path d="M8.5 8.5a5 5 0 0 1 7 0"/><path d="M12 5.5v.5"/>',
  Wearables:
    '<rect x="8" y="7.5" width="8" height="9" rx="2.5"/><path d="M10 7.5L10.5 3h3L14 7.5M10 16.5l.5 4.5h3l.5-4.5"/><path d="M12 10.5V12l1.2 1"/>',
};

export function categoryIcon(category) {  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "22");
  svg.setAttribute("height", "22");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.5");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = ICON_PATHS[category] ?? ICON_PATHS["TVs"];
  return svg;
}

// Streaming sticks and boxes sit in Smart Home (that is where the stores
// shelve them) but they are TV devices, so they get the TV icon, not the
// lightbulb.
const STREAMING_NAME = /fire tv|chromecast|streaming stick|roku (?:streaming|stick)|apple tv/i;

export function dealIcon(deal) {
  return categoryIcon(STREAMING_NAME.test(deal.name) ? "TVs" : deal.category);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

export function dealCard(deal) {
  const card = el("article", "card");

  const top = el("div", "card-top");
  const icon = el("span", "card-icon");
  icon.append(dealIcon(deal));
  const pill = el("span", `pill pill-${deal.verdict}`, verdictLabel(deal));
  top.append(icon, pill);

  const priceRow = el("div", "card-price");
  priceRow.append(
    el("span", "price-sale", formatPrice(deal.salePrice)),
    el("span", "price-usual", formatPrice(deal.usualPrice)),
    el("span", "price-off", `−${discountPct(deal)}%`),
  );

  const foot = el("div", "card-foot");
  foot.append(el("span", "card-score", `Deal score ${dealScore(deal)}`));
  const link = el("a", "card-link", `View deal at ${deal.store}`);
  link.href = deal.url;
  link.target = "_blank";
  link.rel = "noopener";
  foot.append(link);

  card.append(
    top,
    el("h3", "card-name", deal.name),
    el("p", "card-store", `${deal.store} · ${deal.category}`),
    priceRow,
    el("p", "card-evidence", deal.evidence),
    el("p", "card-checked", `Checked ${deal.checkedAt} · Source: ${deal.source}`),
    foot,
  );
  return card;
}

export function renderDeals(container, deals) {
  container.replaceChildren(...deals.map(dealCard));
}

export function renderCompare(container, groups) {
  const blocks = groups.map((group) => {
    const block = el("div", "compare-group");
    block.append(el("h3", "compare-name", group.label));
    const cheapest = Math.min(...group.items.map((d) => d.salePrice));
    const rows = el("ul", "compare-rows");
    for (const deal of group.items) {
      const row = el("li", "compare-row" + (deal.salePrice === cheapest ? " is-cheapest" : ""));
      row.append(
        el("span", "c-store", deal.store),
        el("span", "c-price", formatPrice(deal.salePrice)),
        el("span", "c-off", `−${discountPct(deal)}%`),
      );
      if (deal.salePrice === cheapest) row.append(el("span", "c-tag", "Lowest price"));
      const link = el("a", "c-link", "View deal");
      link.href = deal.url;
      link.target = "_blank";
      link.rel = "noopener";
      row.append(link);
      rows.append(row);
    }
    block.append(rows);
    return block;
  });
  container.replaceChildren(...blocks);
}

export function renderEmpty(container, onClear) {
  const box = el("div", "empty-state");
  box.append(
    el("p", "empty-title", "No deals match those filters"),
    el("p", "empty-text", "Try a wider discount tier, another store, or a shorter search."),
  );
  const button = el("button", "empty-clear", "Clear all filters");
  button.type = "button";
  button.addEventListener("click", onClear);
  box.append(button);
  container.replaceChildren(box);
}
