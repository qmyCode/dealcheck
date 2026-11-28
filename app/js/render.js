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

// One muted colour per category: a slim band on the card and a tint behind
// its icon tile. Quiet, paper-friendly tones — colour identifies the
// category, nothing more.
export const CATEGORY_COLORS = {
  TVs: "#97765a",
  "Laptops & Computers": "#5f7186",
  "Headphones & Audio": "#86647a",
  Phones: "#4e7a6a",
  Tablets: "#77688a",
  Gaming: "#a05244",
  "Smart Home": "#b07d3c",
  "Kitchen & Home": "#7c8450",
  Wearables: "#45707e",
};

export function categoryColor(category) {
  return CATEGORY_COLORS[category] ?? "#8a8478";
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

// A promo chip: the code itself when a source states one, otherwise the
// short condition ("Limited-time deal", "10% back with…").
export function dealChip(deal) {
  if (deal.code) return el("span", "chip-code", `Code: ${deal.code}`);
  if (deal.condition) return el("span", "chip-code", deal.condition);
  return null;
}

export function contextLine(deal) {
  if (!deal.context) return null;
  const line = el("p", "card-context");
  line.append(el("span", "context-label", "Price context: "), document.createTextNode(deal.context));
  return line;
}

export function dealCard(deal, onOpen) {
  const card = el("article", "card");
  card.style.setProperty("--cat", categoryColor(deal.category));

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

  card.append(top, el("h3", "card-name", deal.name), el("p", "card-store", `${deal.store} · ${deal.category}`), priceRow);
  const chip = dealChip(deal);
  if (chip) card.append(chip);
  card.append(el("p", "card-evidence", deal.evidence));
  const context = contextLine(deal);
  if (context) card.append(context);
  card.append(el("p", "card-checked", `Checked ${deal.checkedAt} · Source: ${deal.source}`), foot);

  if (onOpen) {
    card.classList.add("is-clickable");
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Details for ${deal.name}`);
    card.addEventListener("click", (event) => {
      if (event.target.closest("a")) return;
      onOpen(deal);
    });
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onOpen(deal);
      }
    });
  }
  return card;
}

export function renderDeals(container, deals, onOpen) {
  container.replaceChildren(...deals.map((deal) => dealCard(deal, onOpen)));
}

// The podium: the three best deals by deal score, as large feature cards.
export function renderPodium(container, deals, onOpen) {
  const cards = deals.map((deal, index) => {
    const card = el("article", "feature-card");
    card.style.setProperty("--cat", categoryColor(deal.category));

    const top = el("div", "card-top");
    const left = el("span", "feature-rank-wrap");
    const icon = el("span", "card-icon");
    icon.append(dealIcon(deal));
    left.append(el("span", "feature-rank", `#${index + 1}`), icon);
    top.append(left, el("span", `pill pill-${deal.verdict}`, verdictLabel(deal)));

    const priceRow = el("div", "card-price feature-price");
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

    card.append(top, el("h3", "card-name feature-name", deal.name), el("p", "card-store", `${deal.store} · ${deal.category}`), priceRow);
    const chip = dealChip(deal);
    if (chip) card.append(chip);
    card.append(el("p", "card-evidence", deal.evidence));
    const context = contextLine(deal);
    if (context) card.append(context);
    card.append(el("p", "card-checked", `Checked ${deal.checkedAt} · Source: ${deal.source}`), foot);

    if (onOpen) {
      card.classList.add("is-clickable");
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `Details for ${deal.name}`);
      card.addEventListener("click", (event) => {
        if (event.target.closest("a")) return;
        onOpen(deal);
      });
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(deal);
        }
      });
    }
    return card;
  });
  container.replaceChildren(...cards);
}

// ---- deal detail modal ----
// Built once, filled per deal. Shows the full picture behind a card: both
// prices, the computed discount, verdict and evidence, price context, any
// code or condition (with a copy button for codes), check time, source and
// the store link.
export function createDealModal() {
  const backdrop = el("div", "modal-backdrop");
  backdrop.hidden = true;
  const panel = el("div", "modal-panel");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  const closeButton = el("button", "modal-close", "×");
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", "Close details");
  const body = el("div", "modal-body");
  panel.append(closeButton, body);
  backdrop.append(panel);
  document.body.append(backdrop);

  let lastFocus = null;

  function close() {
    backdrop.hidden = true;
    document.body.classList.remove("modal-open");
    document.removeEventListener("keydown", onKey);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function onKey(event) {
    if (event.key === "Escape") close();
  }

  closeButton.addEventListener("click", close);
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) close();
  });

  function row(label, value) {
    const line = el("p", "modal-row");
    line.append(el("span", "modal-label", label), document.createTextNode(value));
    return line;
  }

  function open(deal) {
    lastFocus = document.activeElement;
    body.replaceChildren();

    const top = el("div", "card-top");
    const icon = el("span", "card-icon");
    icon.append(dealIcon(deal));
    top.append(icon, el("span", `pill pill-${deal.verdict}`, verdictLabel(deal)));
    body.append(top);
    body.firstChild.style.setProperty("--cat", categoryColor(deal.category));
    panel.style.setProperty("--cat", categoryColor(deal.category));

    body.append(el("h3", "modal-name", deal.name));
    body.append(el("p", "card-store", `${deal.store} · ${deal.category}`));

    const priceRow = el("div", "card-price feature-price");
    priceRow.append(
      el("span", "price-sale", formatPrice(deal.salePrice)),
      el("span", "price-usual", formatPrice(deal.usualPrice)),
      el("span", "price-off", `−${discountPct(deal)}%`),
    );
    body.append(priceRow);
    body.append(row("You save: ", `${formatPrice(deal.usualPrice - deal.salePrice)} · Deal score ${dealScore(deal)}`));
    body.append(row("Verdict: ", verdictLabel(deal)));
    body.append(row("Why: ", deal.evidence));
    if (deal.context) body.append(row("Price context: ", deal.context));

    if (deal.code) {
      const codeRow = el("p", "modal-row modal-code-row");
      codeRow.append(el("span", "modal-label", "Promo code: "));
      codeRow.append(el("code", "modal-code", deal.code));
      const copy = el("button", "copy-button", "Copy code");
      copy.type = "button";
      copy.addEventListener("click", async () => {
        let done = false;
        try {
          await navigator.clipboard.writeText(deal.code);
          done = true;
        } catch {
          const area = document.createElement("textarea");
          area.value = deal.code;
          document.body.append(area);
          area.select();
          try {
            done = document.execCommand("copy");
          } catch {
            done = false;
          }
          area.remove();
        }
        copy.textContent = done ? "Copied" : "Copy failed — note it down";
      });
      codeRow.append(copy);
      body.append(codeRow);
    }
    if (deal.condition) body.append(row("Condition: ", deal.condition));
    body.append(row("Checked: ", `${deal.checkedAt} · Source: ${deal.source}`));

    const link = el("a", "modal-link", `View deal at ${deal.store}`);
    link.href = deal.url;
    link.target = "_blank";
    link.rel = "noopener";
    body.append(link);

    backdrop.hidden = false;
    document.body.classList.add("modal-open");
    document.addEventListener("keydown", onKey);
    closeButton.focus();
  }

  return { open, close };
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
