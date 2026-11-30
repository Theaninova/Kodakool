/**
 * Per-marker chip expansion, shared by the editor's `.cm-tagrow` and the PDF's
 * `.pdfchipline`. Chips always render their SHORT label and carry
 * `data-s` (short) + `data-f` (full device name, only when they differ);
 * this pass swaps the text to the full name while the row has horizontal room.
 *
 * Room rule (user-visible): a chip row may grow until it would reach the next
 * chip row's left edge on the SAME visual line — two close-by markings make
 * the first one collapse. The last row on a line may run to `rightOf(row)`.
 */

/** px of clearance kept between an expanded row and the next one */
const GAP = 6;

/** Reset the row's chips to short, then expand left to right while the row fits. */
function fitChipsIn(row: HTMLElement, limit: number): void {
  const chips = Array.from(row.querySelectorAll<HTMLElement>("[data-f]"));
  if (chips.length === 0) return;
  for (const c of chips) c.textContent = c.getAttribute("data-s");
  for (const c of chips) {
    c.textContent = c.getAttribute("data-f");
    if (row.offsetWidth > limit) c.textContent = c.getAttribute("data-s");
  }
}

/**
 * `rows` must be one text flow (the editor's whole viewport; per page for the
 * PDF — same-top rows from two pages must not see each other) in reading order.
 */
export function fitChipRows(rows: HTMLElement[], rightOf: (row: HTMLElement) => number): void {
  const rects = rows.map((r) => r.getBoundingClientRect());
  rows.forEach((row, i) => {
    const r = rects[i];
    let limit = rightOf(row);
    for (let n = i + 1; n < rows.length; n++)
      if (Math.abs(rects[n].top - r.top) <= 2) {
        limit = Math.min(rects[n].left, limit);
        break;
      }
    // editor rows anchor at the zero-size .cm-tagline, chips live in its
    // absolutely positioned .cm-tagrow; PDF chips sit directly in the row
    const inner = row.querySelector<HTMLElement>(".cm-tagrow") ?? row;
    fitChipsIn(inner, Math.max(0, limit - r.left - GAP));
  });
}
