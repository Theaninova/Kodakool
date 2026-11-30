import { page } from "vitest/browser";
import { afterAll, describe, expect, it } from "vitest";
import { render } from "vitest-browser-svelte";
import ColorProvider from "./ColorProvider.svelte";
import ColorPanel from "../lib/coding/ColorPanel.svelte";
import { THEME_SOURCE, themeTokens } from "$lib/coding/palette";

const COLORS_KEY = "coding-colors";

/** the color controls, mounted under the same color store the root layout provides */
function renderColors() {
  return render(ColorPanel, {}, { wrapper: ColorProvider });
}

function stored(): Record<string, unknown> | null {
  const raw = localStorage.getItem(COLORS_KEY);
  return raw === null ? null : JSON.parse(raw);
}

afterAll(() => localStorage.removeItem(COLORS_KEY));
localStorage.removeItem(COLORS_KEY);

describe("colors panel", () => {
  it("offers the dark/light toggle and the accent presets", async () => {
    renderColors();

    await expect.element(page.getByRole("heading", { level: 2, name: "Colors" })).toBeInTheDocument();
    await expect.element(page.getByRole("button", { name: "switch color theme" })).toBeInTheDocument();
    await expect.poll(() => document.querySelectorAll(".accent").length).toBe(5);
    // the theme's own source color is the preset marked pressed
    await expect
      .element(page.getByRole("button", { name: `Accent Indigo`, exact: true }))
      .toHaveAttribute("aria-pressed", "true");
    expect(themeTokens(THEME_SOURCE).light.primary).toBeTruthy();
  });

  it("re-tints the theme when an accent is picked, and persists the pick", async () => {
    const { wrapper } = renderColors();
    const before = themeTokens(THEME_SOURCE);

    await page.getByRole("button", { name: "Accent Blue", exact: true }).click();

    await expect
      .element(page.getByRole("button", { name: "Accent Blue", exact: true }))
      .toHaveAttribute("aria-pressed", "true");
    await expect
      .element(page.getByRole("button", { name: "Accent Indigo", exact: true }))
      .toHaveAttribute("aria-pressed", "false");
    expect(wrapper.prefs.themeSource).toBe("#0061a4");
    expect(themeTokens("#0061a4").light.primary).not.toBe(before.light.primary);
    await expect.poll(() => stored()?.source).toBe("#0061a4");

    await page.getByRole("button", { name: "Accent Indigo", exact: true }).click();
    await expect.poll(() => stored()?.source).toBe(THEME_SOURCE);
  });
});
