import { OnlineError, type KingdomServer, type LoadResult, type Notes, type OnlineProblem, type SaveRepository, type SyncState } from '../../application/ports';

/** Shortest time between two uploads, and the longest wait after failed ones. */
export const UPLOAD_GAP_MS = 20_000;
const RETRY_MAX_MS = 60_000;

/** `acked`: last upload the server confirmed. `tried`: last one sent. `unsent`: this device has progress the server may not have. */
interface Mark { readonly acked: number; readonly tried: number; readonly unsent: boolean }

export interface OnlineSavesOptions<T> {
  /** This account's saves on this device. */
  readonly local: SaveRepository<T>;
  readonly server: KingdomServer;
  readonly notes: Notes;
  readonly playerId: string;
  readonly device: string;
  /** Runs `f` after `ms`; returns how to cancel it. */
  readonly after: (ms: number, f: () => void) => () => void;
  readonly heardTime: (serverUtcMs: number) => void;
  /** Saving has ended: the kingdom was opened elsewhere, or the player must sign in again. */
  readonly onEnd: (why: OnlineProblem) => void;
}
/** What the server and this device hold when the kingdom is opened. */
export type Opened<T> = { readonly kingdom: T | null };

/**
 * Saves on this device first, then sends the newest save to the server. The device copy only covers a lost connection:
 * when the kingdom is opened, the server's copy wins unless this device still has progress of its own that nobody has built on.
 */
export class OnlineSaves<T> implements SaveRepository<T> {
  private mark: Mark;
  private latest: T | null = null;
  private sending: Promise<void> | null = null;
  private cancel: (() => void) | null = null;
  private wait = 0;
  private state: SyncState = 'synced';
  private ended = false;
  constructor(private readonly o: OnlineSavesOptions<T>) {
    this.mark = { acked: 0, tried: 0, unsent: false };
    try {
      const m = JSON.parse(o.notes.get(this.key) ?? '') as Mark;
      if (Number.isSafeInteger(m.acked) && Number.isSafeInteger(m.tried)) this.mark = { acked: m.acked, tried: m.tried, unsent: m.unsent === true };
    } catch { /* nothing noted yet */ }
  }
  private get key(): string { return `sync-${this.o.playerId}`; }
  private note(m: Partial<Mark>): void { this.mark = { ...this.mark, ...m }; this.o.notes.set(this.key, JSON.stringify(this.mark)); }
  get sync(): SyncState { return this.state; }

  /** Opens the kingdom on this device and chooses which copy to play. Throws an OnlineError, or an Error if the server's copy cannot be read. */
  async open(): Promise<Opened<T>> {
    const k = await this.o.server.open(this.o.device);
    this.o.heardTime(k.nowUtcMs);
    const { acked, tried, unsent } = this.mark;
    const ours = unsent && (k.revision === acked || (k.savedBy === this.o.device && k.revision <= tried));
    if (ours || k.save === null) {
      const here = await this.o.local.load();
      if (here.status === 'loaded') {
        this.note({ acked: k.revision, tried: Math.max(tried, k.revision), unsent: true });
        this.state = 'pending';
        return { kingdom: here.document };
      }
      if (k.save === null) { this.note({ acked: k.revision, tried: k.revision, unsent: false }); return { kingdom: null }; }
    }
    const kingdom = await this.o.local.importText(k.save!);
    await this.o.local.save(kingdom);
    this.note({ acked: k.revision, tried: Math.max(tried, k.revision), unsent: false });
    return { kingdom };
  }

  load(): Promise<LoadResult<T>> { return this.o.local.load(); }
  exportText(d: T): Promise<string> { return this.o.local.exportText(d); }
  importText(t: string): Promise<T> { return this.o.local.importText(t); }

  async save(d: T): Promise<unknown> {
    if (this.ended) return undefined; // another device plays this kingdom now
    const r = await this.o.local.save(d);
    this.latest = d;
    if (!this.mark.unsent) this.note({ unsent: true });
    if (this.state === 'synced') this.state = 'pending';
    this.plan(this.wait);
    return r;
  }

  private plan(ms: number): void {
    if (this.cancel || this.sending || this.ended) return;
    this.cancel = this.o.after(ms, () => { this.cancel = null; void this.send(false); });
  }

  private unplan(): void { this.cancel?.(); this.cancel = null; }
  /** Nothing is saved or sent any more. */
  close(): void { this.ended = true; this.unplan(); }

  /** Sends what is not sent yet, now. Resolves true if the server has everything. */
  async flush(leaving = false): Promise<boolean> {
    await this.sending;
    this.unplan();
    await this.send(leaving);
    return !this.mark.unsent;
  }

  private send(leaving: boolean): Promise<void> {
    if (this.sending) return this.sending;
    const d = this.latest;
    if (!d || this.ended) return Promise.resolve();
    this.sending = this.upload(d, leaving).finally(() => { this.sending = null; if (this.latest) this.plan(this.wait); });
    return this.sending;
  }

  private async upload(d: T, leaving: boolean): Promise<void> {
    try {
      const text = await this.o.local.exportText(d);
      const revision = Math.max(this.mark.acked, this.mark.tried) + 1;
      this.note({ tried: revision });
      const { nowUtcMs } = await this.o.server.save(this.o.device, revision, text, leaving);
      this.o.heardTime(nowUtcMs);
      const all = this.latest === d;
      if (all) this.latest = null;
      this.note({ acked: revision, unsent: !all });
      this.state = all ? 'synced' : 'pending';
      this.wait = UPLOAD_GAP_MS;
    } catch (e) {
      const why = e instanceof OnlineError ? e.problem : 'refused';
      this.state = 'offline';
      this.wait = Math.min(RETRY_MAX_MS, Math.max(5000, this.wait * 2));
      if (why === 'other_device' || why === 'signed_out') { this.close(); this.o.onEnd(why); }
    }
  }
}
