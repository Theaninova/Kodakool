<script lang="ts">
  import { Dialog } from "bits-ui";
  import { SvelteMap } from "svelte/reactivity";
  import "material-symbols/rounded.css";
  import type { CodeEntry } from "$lib/coding/types";

  /**
   * The marked passages of one code (issue #15): clicking a code's count in the
   * sidebar opens every entry of that code (children included) as the excerpt
   * with 250 characters of surrounding document text, so each passage can be
   * reviewed where it was coded. Demarking keeps the passage in the view as a
   * ghost row — it can be re-marked, with this or another code.
   */
  let {
    label,
    name,
    rows,
    devices,
    onremove = () => {},
    onrestore = () => {},
    onjump = () => {},
    onclose = () => {},
  }: {
    label: string;
    name: string;
    /** the code's entries in document order; palette color vars in `style` */
    rows: {
      id: string;
      from: number;
      to: number;
      label: string;
      name: string;
      note: string;
      lines: string;
      style: string;
      excerpt: string;
      before: string;
      after: string;
      entry: CodeEntry;
    }[];
    /** all catalog codes, for re-marking a passage with another one */
    devices: { id: string; tag: string; name: string }[];
    onremove?: (entry: CodeEntry) => void;
    onrestore?: (entry: CodeEntry, device?: string) => void;
    /** open this passage in the Coding tab */
    onjump?: (from: number) => void;
    onclose?: () => void;
  } = $props();

  let open = $state(true);
  $effect(() => {
    if (!open) onclose();
  });

  /** rows demarked from this view stay listed (the id is the entry key) */
  const removed = new SvelteMap<string, (typeof rows)[number]>();
  const liveIds = $derived(new Set(rows.map((r) => r.id)));
  const ghosts = $derived([...removed.values()].filter((g) => !liveIds.has(g.id)));

  function remove(r: (typeof rows)[number]): void {
    removed.set(r.id, r);
    onremove(r.entry);
  }
  function restore(r: (typeof rows)[number], device?: string): void {
    onrestore(r.entry, device);
    removed.delete(r.id);
  }
</script>

<Dialog.Root bind:open>
  <Dialog.Overlay class="dlg-overlay" />
  <Dialog.Content class="secdlg" aria-label="Marked passages">
    <div class="shd">
      <h3>
        <span class="shchip" style={rows[0]?.style ?? ""}>{label}</span>
        {name}
      </h3>
      <p class="shn">{rows.length + ghosts.length} marked passage{rows.length + ghosts.length === 1 ? "" : "s"}</p>
      <button type="button" class="shclose" aria-label="Close" onclick={() => (open = false)}>
        <span class="material-symbols-rounded" aria-hidden="true">close</span>
      </button>
    </div>
    {#if rows.length === 0 && ghosts.length === 0}
      <p class="sempty">This code has no marked passages.</p>
    {:else}
      <ul class="slist">
        {#each rows as r (r.id)}
          <li class="srow" style={r.style}>
            <span class="stag">{r.label}</span>
            <button
              type="button"
              class="stext"
              aria-label="Open passage at line {r.lines} in the Coding tab"
              title="Open this passage in the Coding tab"
              onclick={() => onjump(r.from)}
            >
              <span class="sctx">{r.before}<span class="smark">{r.excerpt}</span>{r.after}</span>
              <span class="smeta">
                {r.name} · line {r.lines}
                {#if r.note}· <em>{r.note}</em>{/if}
              </span>
            </button>
            <button
              type="button"
              class="sdel"
              aria-label="Decode passage at line {r.lines}"
              title="Remove this marking (it stays listed here for re-marking)"
              onclick={() => remove(r)}
            >
              <span class="material-symbols-rounded" aria-hidden="true">edit_off</span>
            </button>
          </li>
        {/each}
        {#each ghosts as g (g.id)}
          <li class="srow gone" style={g.style}>
            <span class="stag">{g.label}</span>
            <span class="stext plain">
              <span class="sctx">{g.before}<span class="smark">{g.excerpt}</span>{g.after}</span>
              <span class="smeta">
                {g.name} · line {g.lines} · demarked — re-mark it with another code, or
                <button type="button" class="sre" onclick={() => restore(g)}>Re-mark</button>
                <select
                  class="srecat"
                  aria-label={`Re-mark passage at line ${g.lines} with another code`}
                  onchange={(e) => {
                    const id = e.currentTarget.value;
                    if (id !== "") restore(g, id);
                  }}
                >
                  <option value="">with code…</option>
                  {#each devices as d (d.id)}
                    <option value={d.id}>{d.tag} — {d.name}</option>
                  {/each}
                </select>
              </span>
            </span>
          </li>
        {/each}
      </ul>
    {/if}
  </Dialog.Content>
</Dialog.Root>

<style lang="scss">
  /* Bits renders the content itself → :global; over the app (see .colorsdlg / .confirm) */
  :global(.secdlg) {
    position: fixed;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    z-index: 42;
    width: min(92vw, 46rem);
    max-height: 82vh;
    display: flex;
    flex-direction: column;
    background: var(--surface, white);
    color: var(--on-surface, #111);
    border: 1px solid var(--outline, #ccc);
    border-radius: 12px;
    padding: 0.8rem 1rem;
    box-shadow: 0 12px 32px rgb(0 0 0 / 0.25);
  }
  .shd {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    position: relative;
    padding-right: 2rem;

    h3 {
      margin: 0;
      font-size: 0.95rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 0;
    }
  }
  .shchip {
    flex: 0 0 auto;
    font-size: 0.7rem;
    font-weight: 700;
    padding: 0.12rem 0.5rem;
    border-radius: 999px;
    background: var(--marker, #888);
    color: var(--on-marker, #fff);

    :root[data-theme="dark"] & {
      background: var(--marker-d, #888);
      color: var(--on-marker-d, #fff);
    }
  }
  .shn {
    margin: 0;
    flex: 1;
    text-align: right;
    font-size: 0.72rem;
    color: var(--on-surface-variant, #666);
  }
  .shclose {
    position: absolute;
    right: 0;
    top: -0.2rem;
    display: inline-flex;
    padding: 0.2rem;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--on-surface-variant, #666);
    cursor: pointer;

    &:hover {
      color: var(--on-surface, #111);
      background: var(--surface-variant, #eee);
    }
  }
  .sempty {
    margin: 1rem 0;
    font-size: 0.85rem;
    color: var(--on-surface-variant, #666);
  }

  .slist {
    list-style: none;
    margin: 0.5rem 0 0;
    padding: 0;
    overflow-y: auto;
    scrollbar-width: thin;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }
  .srow {
    display: flex;
    align-items: flex-start;
    gap: 0.6rem;
    padding: 0.45rem 0.55rem;
    border: 1px solid var(--outline, #888);
    border-radius: 8px;
    background: var(--surface, white);

    /* a passage demarked from this view: still listed so it can be re-marked */
    &.gone {
      opacity: 0.55;
      border-style: dashed;
    }
  }
  .stag {
    flex: 0 0 auto;
    font-size: 0.7rem;
    font-weight: 700;
    padding: 0.15rem 0.5rem;
    border-radius: 999px;
    background: var(--marker, #888);
    color: var(--on-marker, #fff);

    :root[data-theme="dark"] & {
      background: var(--marker-d, #888);
      color: var(--on-marker-d, #fff);
    }
  }
  /* the passage body is a button: it opens the passage in the Coding tab */
  .stext {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    font: inherit;
    text-align: left;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;

    &.plain {
      cursor: default;
    }

    &:hover .smark {
      outline: 2px solid var(--primary, #6750a4);
    }
    &.plain:hover .smark {
      outline: none;
    }
  }
  .sctx {
    font-size: 0.82rem;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    color: var(--on-surface-variant, #666);
  }
  .smark {
    background: var(--marker, #888);
    color: var(--on-marker, #fff);
    border-radius: 3px;

    :root[data-theme="dark"] & {
      background: var(--marker-d, #888);
      color: var(--on-marker-d, #fff);
    }
  }
  .smeta {
    font-size: 0.7rem;
    color: var(--on-surface-variant, #666);
    display: flex;
    align-items: center;
    gap: 0.3rem;
    flex-wrap: wrap;

    em {
      color: var(--on-surface, #1c1b1f);
    }
  }
  .sre {
    font: inherit;
    font-size: 0.7rem;
    padding: 0.05rem 0.5rem;
    border: 1px solid var(--outline, #888);
    border-radius: 999px;
    background: var(--surface, white);
    color: var(--on-surface, #111);
    cursor: pointer;

    &:hover {
      border-color: var(--primary, #6750a4);
      color: var(--primary, #6750a4);
    }
  }
  .srecat {
    font: inherit;
    font-size: 0.7rem;
    padding: 0.05rem 0.3rem;
    border: 1px solid var(--outline, #888);
    border-radius: 8px;
    background: var(--surface, white);
    color: var(--on-surface, #111);
    cursor: pointer;
  }
  .sdel {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    padding: 0.2rem;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--on-surface-variant, #666);
    cursor: pointer;

    .material-symbols-rounded {
      font-size: 1.1rem;
    }

    &:hover {
      color: #b3261e;
      background: color-mix(in srgb, #b3261e 12%, transparent);
    }
  }
</style>
