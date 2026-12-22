import type { BlobStore, Hasher, LoadResult, SaveRepository } from '../../application/ports';
import { migrateDocument, type Migration } from '../migrations/migrate';

const PREFIX = 'save/g';
const PAD = 10;
const EXPORT_KIND = 'hari-ng-kapuluan-save';
/** Latest valid + three previous valid generations (Decision 16F item 4). */
export const RETAINED_VALID_GENERATIONS = 4;
const MAX_ALLOCATION_ATTEMPTS = 32;

interface Envelope {
  readonly format: 1;
  readonly generation: number;
  readonly schemaVersion: number;
  readonly sha256: string;
  readonly payload: string; // JSON text of the document; hash covers this exact string
}

export type { LoadResult };

export interface SaveOutcome {
  readonly generation: number;
  /** Set when the save is durable and verified but optional pruning failed (retried on the next save). */
  readonly cleanupError?: unknown;
}

export interface SaveGenerationOptions<T> {
  readonly store: BlobStore;
  readonly hasher: Hasher;
  readonly currentSchemaVersion: number;
  readonly migrations: Readonly<Record<number, Migration>>;
  /** Strict validation of the migrated document; must throw on invalid data. */
  readonly validate: (raw: unknown) => T;
}

const keyOf = (g: number): string => `${PREFIX}${String(g).padStart(PAD, '0')}`;
const genOf = (key: string): number => Number(key.slice(PREFIX.length));

/**
 * Versioned, SHA-256-verified, recoverable save generations. A new generation always gets a new key,
 * so the last valid generation is never overwritten. No atomicity beyond the BlobStore's is claimed.
 */
export class SaveGenerationStore<T> implements SaveRepository<T> {
  /** Serializes saves of this instance so generation allocation + write cannot interleave. */
  private queue: Promise<unknown> = Promise.resolve();
  constructor(private readonly o: SaveGenerationOptions<T>) {}

  private async readValid(key: string): Promise<Envelope | undefined> {
    const text = await this.o.store.get(key);
    if (text === undefined) return undefined;
    try {
      const e = JSON.parse(text) as Envelope;
      if (e.format !== 1 || e.generation !== genOf(key) || typeof e.payload !== 'string' ||
          !Number.isInteger(e.schemaVersion)) return undefined;
      return (await this.o.hasher.sha256Hex(e.payload)) === e.sha256 ? e : undefined;
    } catch { return undefined; }
  }

  /**
   * Overlapping calls are queued in call order. Only one instance per store is assumed: separate
   * instances/tabs sharing one backing store are not coordinated here.
   */
  save(document: T): Promise<SaveOutcome> {
    const run = this.queue.then(() => this.saveNow(document));
    this.queue = run.catch(() => undefined);
    return run;
  }

  private async saveNow(document: T): Promise<SaveOutcome> {
    const payload = JSON.stringify(document);
    const sha256 = await this.o.hasher.sha256Hex(payload);
    // Allocation is an atomic create-if-absent. If another instance/tab took the number first, re-read and
    // try the next one; a number is only taken by a transaction that actually committed.
    let generation = 0;
    let key = '';
    for (let attempt = 0; ; attempt++) {
      if (attempt >= MAX_ALLOCATION_ATTEMPTS) throw new Error('Could not allocate a save generation');
      const keys = await this.o.store.keys(PREFIX);
      generation = keys.length === 0 ? 1 : Math.max(...keys.map(genOf)) + 1;
      key = keyOf(generation);
      const envelope: Envelope = {
        format: 1, generation, schemaVersion: this.o.currentSchemaVersion, sha256, payload,
      };
      if (await this.o.store.putIfAbsent(key, JSON.stringify(envelope))) break;
    }
    if (!(await this.readValid(key))) throw new Error('Save verification failed; previous generations kept');
    try {
      await this.prune();
    } catch (cleanupError) {
      return { generation, cleanupError }; // the new generation is already durable and verified
    }
    return { generation };
  }

  /** Removes generations older than the oldest retained valid one; never touches the newest valid. */
  private async prune(): Promise<void> {
    const keys = (await this.o.store.keys(PREFIX)).sort().reverse();
    const valid: string[] = [];
    for (const k of keys) if (await this.readValid(k)) valid.push(k);
    if (valid.length <= RETAINED_VALID_GENERATIONS) return;
    const oldestKept = valid[RETAINED_VALID_GENERATIONS - 1] as string;
    for (const k of keys) if (k < oldestKept) await this.o.store.delete(k);
  }

  async exportText(document: T): Promise<string> {
    const payload = JSON.stringify(document);
    return JSON.stringify({
      kind: EXPORT_KIND, schemaVersion: this.o.currentSchemaVersion, sha256: await this.o.hasher.sha256Hex(payload), payload,
    });
  }

  async importText(text: string): Promise<T> {
    const e = JSON.parse(text) as Partial<Envelope> & { kind?: unknown } | null;
    if (e?.kind !== EXPORT_KIND || typeof e.payload !== 'string' || !Number.isInteger(e.schemaVersion)) {
      throw new Error('Not a Hari ng Kapuluan save');
    }
    if ((await this.o.hasher.sha256Hex(e.payload)) !== e.sha256) throw new Error('Save checksum does not match');
    const version = e.schemaVersion as number;
    if (version > this.o.currentSchemaVersion) throw new Error('Save is from a newer version');
    return this.o.validate(migrateDocument(JSON.parse(e.payload), version, this.o.currentSchemaVersion, this.o.migrations));
  }

  async load(): Promise<LoadResult<T>> {
    const keys = (await this.o.store.keys(PREFIX)).sort().reverse();
    if (keys.length === 0) return { status: 'empty' };
    let invalid = 0;
    for (const k of keys) {
      const e = await this.readValid(k);
      if (!e) { invalid++; continue; }
      if (e.schemaVersion > this.o.currentSchemaVersion) {
        return { status: 'unsupported_version', schemaVersion: e.schemaVersion }; // files are kept
      }
      try {
        const migrated = migrateDocument(
          JSON.parse(e.payload), e.schemaVersion, this.o.currentSchemaVersion, this.o.migrations,
        );
        return { status: 'loaded', document: this.o.validate(migrated), generation: e.generation, invalidSkipped: invalid };
      } catch { invalid++; }
    }
    return { status: 'recovery_required', invalidGenerations: invalid };
  }
}
