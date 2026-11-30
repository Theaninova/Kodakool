<script lang="ts">
  import "material-symbols/rounded.css";
  import { THEME_SOURCE } from "$lib/coding/palette";
  import { useColors } from "$lib/coding/prefs.svelte";
  import ThemeToggle from "$lib/coding/ThemeToggle.svelte";

  const prefs = useColors();

  /** the few accent colors the app offers — the picked one re-tints every theme color */
  const ACCENTS = [
    { name: "Indigo", hex: THEME_SOURCE.toLowerCase() },
    { name: "Blue", hex: "#0061a4" },
    { name: "Teal", hex: "#006a5c" },
    { name: "Green", hex: "#3f6501" },
    { name: "Red", hex: "#a03a33" },
  ];
  const isActive = (hex: string) => prefs.themeSource.toLowerCase() === hex;
</script>

<h2>Colors</h2>

<div class="themrow">
  <ThemeToggle />
  <span class="themhint">light / dark theme</span>
</div>

<h3>Accent</h3>
<div class="accents">
  {#each ACCENTS as a (a.hex)}
    <button
      type="button"
      class={`accent ${isActive(a.hex) ? "on" : ""}`}
      style={`background:${a.hex}`}
      title={a.name}
      aria-label={`Accent ${a.name}`}
      aria-pressed={isActive(a.hex)}
      onclick={() => (prefs.themeSource = a.hex)}
    ></button>
  {/each}
</div>

<style>
  h2 {
    font-size: 1.15rem;
    margin: 0;
  }
  .themrow {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0.9rem 0 0;
  }
  .themhint {
    font-size: 0.75rem;
    color: var(--on-surface-variant);
  }
  h3 {
    font-size: 0.95rem;
    margin: 1.1rem 0 0.5rem;
    color: var(--on-surface-variant);
  }
  .accents {
    display: flex;
    gap: 0.5rem;
  }
  .accent {
    width: 2.4rem;
    height: 2.4rem;
    border: 2px solid transparent;
    border-radius: 999px;
    cursor: pointer;
    padding: 0;
  }
  .accent:hover {
    outline: 2px solid var(--outline);
    outline-offset: 2px;
  }
  .accent.on {
    outline: 3px solid var(--primary);
    outline-offset: 2px;
  }
</style>
