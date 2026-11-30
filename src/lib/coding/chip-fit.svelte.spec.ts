import { afterEach, describe, expect, it } from "vitest";
import { fitChipRows } from "./chip-fit.ts";

/**
 * The fit pass runs on real layout, so it is proven here on a fake host instead
 * of a mounted app: chips in a uniform monospace font, short = 1 char, full =
 * 8 chars — every limit sits so far from the boundary that the exact monospace
 * advance cannot flip the outcome.
 */
const hosts: HTMLElement[] = [];

function makeHost(): HTMLElement {
  const host = document.createElement("div");
  host.style.cssText = "position: relative; width: 600px; font: 10px monospace; white-space: nowrap;";
  document.body.append(host);
  hosts.push(host);
  return host;
}

function makeRow(left: number, top: number, chips: [string, string][]): HTMLElement {
  const row = document.createElement("div");
  row.style.cssText = `position:absolute; left:${left}px; top:${top}px; display:inline-flex;`;
  for (const [s, f] of chips) {
    const chip = document.createElement("span");
    chip.setAttribute("data-s", s);
    chip.setAttribute("data-f", f);
    chip.textContent = s;
    row.append(chip);
  }
  return row;
}

const texts = (row: HTMLElement): string[] => [...row.querySelectorAll("[data-f]")].map((c) => c.textContent ?? "");

afterEach(() => {
  for (const h of hosts.splice(0)) h.remove();
});

describe("fitChipRows", () => {
  it("expands a lone row's chip to the full name", () => {
    const host = makeHost();
    const row = makeRow(0, 0, [["A", "AAAAAAAA"]]);
    host.append(row);
    fitChipRows([row], () => host.getBoundingClientRect().right);
    expect(texts(row)).toEqual(["AAAAAAAA"]);
  });

  it("collapses the first row when the next row on the same line is close", () => {
    const host = makeHost();
    const a = makeRow(0, 0, [["A", "AAAAAAAA"]]);
    const b = makeRow(30, 0, [["B", "BBBBBBBB"]]);
    host.append(a, b);
    fitChipRows([a, b], () => host.getBoundingClientRect().right);
    expect(texts(a)).toEqual(["A"]);
    expect(texts(b)).toEqual(["BBBBBBBB"]); // the close one itself has room
  });

  it("expands both rows when the next row on the same line is far", () => {
    const host = makeHost();
    const a = makeRow(0, 0, [["A", "AAAAAAAA"]]);
    const b = makeRow(300, 0, [["B", "BBBBBBBB"]]);
    host.append(a, b);
    fitChipRows([a, b], () => host.getBoundingClientRect().right);
    expect(texts(a)).toEqual(["AAAAAAAA"]);
    expect(texts(b)).toEqual(["BBBBBBBB"]);
  });

  it("ignores rows on another visual line", () => {
    const host = makeHost();
    const a = makeRow(0, 0, [["A", "AAAAAAAA"]]);
    const b = makeRow(30, 40, [["B", "BBBBBBBB"]]);
    host.append(a, b);
    fitChipRows([a, b], () => host.getBoundingClientRect().right);
    expect(texts(a)).toEqual(["AAAAAAAA"]);
  });

  it("greedily expands a row's chips while the row fits", () => {
    const host = makeHost();
    const a = makeRow(0, 0, [
      ["A", "AAAAAAAA"],
      ["B", "BBBBBBBB"],
    ]);
    const b = makeRow(100, 0, [["C", "CCCCCCCC"]]);
    host.append(a, b);
    fitChipRows([a, b], () => host.getBoundingClientRect().right);
    expect(texts(a)).toEqual(["AAAAAAAA", "B"]);
  });

  it("never touches a chip without a full name", () => {
    const host = makeHost();
    const row = makeRow(0, 0, []);
    const chip = document.createElement("span");
    chip.textContent = "X";
    row.append(chip);
    host.append(row);
    fitChipRows([row], () => host.getBoundingClientRect().right);
    expect(chip.textContent).toBe("X");
  });
});
