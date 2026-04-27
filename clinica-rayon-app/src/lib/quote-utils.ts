import type { QuoteAddon, QuoteRecord, QuoteSectionItem } from "@/lib/types";

export function recalculateQuoteTotals(
  items: QuoteSectionItem[],
  addons: QuoteAddon[],
) {
  const normalizedItems = items.map((item) => {
    const total = item.selected ? item.sheetMetal + item.paint : 0;
    return { ...item, total };
  });

  const total =
    normalizedItems.reduce((sum, item) => sum + item.total, 0) +
    addons.reduce((sum, addon) => sum + addon.price, 0);

  return { items: normalizedItems, total };
}

export function summarizeSelectedItems(quote: QuoteRecord) {
  return quote.items.filter((item) => item.selected);
}

export function getQuoteHealth(quote: QuoteRecord) {
  const selectedItems = summarizeSelectedItems(quote);

  if (!quote.clientName || !quote.phone || !quote.vehicle || !quote.plate) {
    return { label: "Incompleta", tone: "warn" as const };
  }

  if (selectedItems.length === 0) {
    return { label: "Sin piezas", tone: "warn" as const };
  }

  if (quote.total === 0) {
    return { label: "Sin valor", tone: "warn" as const };
  }

  return { label: "Lista para entregar", tone: "ok" as const };
}
