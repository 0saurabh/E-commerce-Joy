const VIEW_LABELS = ["Front", "Side", "Back", "Top"] as const;

/** Label for product image by index: Front, Side, Back, Top, then Gallery 1, 2, … */
export function productImageLabel(index: number): string {
  return VIEW_LABELS[index] ?? `Gallery ${index - VIEW_LABELS.length + 1}`;
}
