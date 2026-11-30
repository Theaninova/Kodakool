/**
 * The generic "every N newly coded entries" auto preference with a per-target
 * counter that survives reloads. Two consumers:
 * - project iterations (`luci-backup-*`): every N codings in a project the app
 *   deep-copies it into a new iteration; 0 disables (default) — iterating clones
 *   a whole project, so it stays opt-in.
 * - automatic snapshots (`luci-snap-*`, per document, configured in the versions
 *   popup): every N codings of a document the page stores an `auto` version.
 */
export const BACKUP_DEFAULT = 0;
export const SNAPSHOT_DEFAULT = 30;

function num(key: string, fallback: number): number {
  const v = Number(localStorage.getItem(key));
  return Number.isInteger(v) && v >= 0 ? v : fallback;
}

export class BackupPrefs {
  /** newly coded entries between two automatic actions; 0 = disabled */
  every = $state(0);

  constructor(
    private readonly everyKey: string,
    private readonly countPrefix: string,
    private readonly fallback: number,
  ) {
    this.every = num(everyKey, fallback);
  }

  setEvery(n: number): void {
    this.every = Number.isInteger(n) && n >= 0 ? n : this.fallback;
    localStorage.setItem(this.everyKey, String(this.every));
  }
  count(target: string): number {
    return num(this.countPrefix + target, 0);
  }
  /** one more coding in `target`; returns the counter after the increment */
  bump(target: string): number {
    const n = this.count(target) + 1;
    localStorage.setItem(this.countPrefix + target, String(n));
    return n;
  }
  reset(target: string): void {
    localStorage.setItem(this.countPrefix + target, "0");
  }
}
