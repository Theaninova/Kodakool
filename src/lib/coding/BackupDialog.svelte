<script lang="ts">
  import { Dialog } from "bits-ui";
  import "material-symbols/rounded.css";
  import type { BackupPrefs } from "$lib/coding/backup.svelte";

  /**
   * The sidebar's backup pill + dialog (next to the database Export/Import):
   * how many newly coded entries make the app create a new project iteration
   * (a full copy of the project); 0 disables the feature.
   */
  let { prefs }: { prefs: BackupPrefs } = $props();

  let open = $state(false);
  let draft = $state("");
  // pre-fill the input on every open (the stored value may change meanwhile)
  $effect(() => {
    if (open) draft = String(prefs.every);
  });
</script>

<Dialog.Root bind:open>
  <Dialog.Trigger class="bkbtn" title="Automatic project iteration settings">
    <span class="material-symbols-rounded" aria-hidden="true">settings_backup_restore</span>Backup
  </Dialog.Trigger>
  <Dialog.Overlay class="dlg-overlay" />
  <Dialog.Content class="dlg dlg-backup" aria-label="Auto backup settings">
    <p class="bkhint">
      Every few newly coded entries the app copies the current project into a new
      <b>project iteration</b> — a full copy shown as a version under the project selector. Set <b>0</b> to disable this.
    </p>
    <div class="bkrow">
      <label class="bklabel" for="bkcount">New iteration every</label>
      <input
        id="bkcount"
        class="bkinput"
        type="number"
        min="0"
        max="100000"
        step="1"
        bind:value={draft}
        aria-label="Create a project iteration every N codings (0 disables)"
      />
      <span class="bkunit">codings</span>
    </div>
    <div class="bkfoot">
      <button
        type="button"
        class="bksave"
        disabled={!Number.isInteger(Number(draft)) || Number(draft) < 0}
        onclick={() => prefs.setEvery(Number(draft))}
      >
        Save
      </button>
      {#if prefs.every === 0}<span class="bkoff">disabled</span>{/if}
    </div>
  </Dialog.Content>
</Dialog.Root>

<style lang="scss">
  :global(.dlg-backup) {
    position: fixed;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    z-index: 41;
    width: min(26rem, 92vw);
    padding: 1.1rem 1.3rem;
    border: 1px solid var(--outline, #888);
    border-radius: 12px;
    background: var(--surface, white);
    color: var(--on-surface, #1c1b1f);
  }
  /* compact sidebar pill (the `.dbbtn` look): the trigger button is rendered by
     Bits, so it carries no component scope class — every selector is fully
     :global (nested selectors under :global() would be scoped to this component) */
  :global(.bkbtn) {
    font: inherit;
    font-size: 0.7rem;
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.2rem 0.55rem;
    border: 1px solid var(--outline, #888);
    border-radius: 999px;
    background: var(--surface, white);
    color: var(--on-surface-variant, #666);
    cursor: pointer;
  }
  :global(.bkbtn .material-symbols-rounded) {
    font-size: 0.95rem;
  }
  :global(.bkbtn:hover) {
    color: var(--primary, #6750a4);
    border-color: var(--primary, #6750a4);
  }
  .bkhint {
    font-size: 0.85rem;
    color: var(--on-surface-variant, #666);
    margin: 0.2rem 0 0.8rem;
  }
  .bkrow {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .bklabel {
    font-size: 0.9rem;
    font-weight: 600;
  }
  .bkinput {
    font: inherit;
    width: 6rem;
    padding: 0.35rem 0.5rem;
    border: 1px solid var(--outline, #888);
    border-radius: 8px;
    background: var(--surface, white);
    color: var(--on-surface, #111);
  }
  .bkunit {
    font-size: 0.85rem;
    color: var(--on-surface-variant, #666);
  }
  .bkfoot {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    margin-top: 0.9rem;
  }
  .bksave {
    font: inherit;
    font-size: 0.85rem;
    padding: 0.3rem 0.9rem;
    border-radius: 999px;
    border: 1px solid var(--primary, #6750a4);
    background: var(--primary, #6750a4);
    color: var(--on-primary, white);
    cursor: pointer;

    &:disabled {
      opacity: 0.5;
      cursor: default;
    }
  }
  .bkoff {
    font-size: 0.8rem;
    color: #b3261e;
  }
</style>
