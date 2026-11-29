import { page } from "vitest/browser";
import { describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import CodeSections from "./CodeSections.svelte";
import type { CodeEntry } from "$lib/coding/types";

const ENTRY: CodeEntry = { device: "a".repeat(24) + "aa", line: 1, range: [10, 15], excerpt: "alpha" };
const OTHER = { id: "b".repeat(24) + "bb", tag: "X9", name: "Anderer Code" };

function row(id: string) {
  return {
    id,
    from: 250,
    to: 255,
    label: "Q1",
    name: "Frage",
    note: "",
    lines: "1",
    style: "",
    excerpt: "alpha",
    before: "…ctx before",
    after: " ctx after…",
    entry: { ...ENTRY, uid: id },
  };
}

describe("CodeSections.svelte", () => {
  it("lists each coded passage with its surrounding text", async () => {
    render(CodeSections, {
      label: "Q1",
      name: "Frage",
      rows: [row("u1"), row("u2")],
      devices: [OTHER],
    });

    await expect.element(page.getByRole("dialog", { name: "Marked passages" })).toBeInTheDocument();
    await expect.element(page.getByText(/ctx beforealpha ctx after/).first()).toBeInTheDocument();
    await expect.element(page.getByRole("button", { name: "decode passage at line 1" }).first()).toBeInTheDocument();
    await expect.poll(() => document.querySelectorAll(".sdel").length).toBe(2);
  });

  it("keeps a demarked passage listed and lets it be re-marked", async () => {
    const onremove = vi.fn();
    const onrestore = vi.fn();
    const rows = [row("u1")];
    const { rerender } = render(CodeSections, {
      label: "Q1",
      name: "Frage",
      rows,
      devices: [OTHER],
      onremove,
      onrestore,
    });

    await page.getByRole("button", { name: "decode passage at line 1" }).click();
    expect(onremove).toHaveBeenCalledWith(rows[0].entry);
    // the passage is gone from the document (the parent drops it from `rows`)…
    await rerender({ rows: [] });
    // …but stays in the view, and re-marking it writes it back with its own code
    await expect.element(page.getByText("demarked")).toBeInTheDocument();
    await page.getByRole("button", { name: "Re-mark" }).click();
    expect(onrestore).toHaveBeenCalledWith(rows[0].entry, undefined);
  });

  it("re-marks a demarked passage with another catalog code", async () => {
    const onrestore = vi.fn();
    const rows = [row("u1")];
    const { rerender } = render(CodeSections, { label: "Q1", name: "Frage", rows, devices: [OTHER], onrestore });

    await page.getByRole("button", { name: "decode passage at line 1" }).click();
    await rerender({ rows: [] });
    await expect.element(page.getByText("demarked")).toBeInTheDocument();
    // vitest locators have no selectOption — drive the re-mark select like a user change
    const sel = document.querySelector(".srecat") as HTMLSelectElement;
    sel.value = OTHER.id;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    expect(onrestore).toHaveBeenCalledWith(rows[0].entry, OTHER.id);
  });
});
