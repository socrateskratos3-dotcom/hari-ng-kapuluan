// Ports: the application depends on these; infrastructure/platform implement them.
export interface Clock {
  /** Wall-clock UTC milliseconds (untrusted; see SYS §27). */
  nowUtcMs(): number;
  /** Monotonic milliseconds for in-session timing. */
  monotonicMs(): number;
  /** Minutes from local time to UTC now (UTC+8 = -480). */
  utcOffsetMin(): number;
}

/** Minimal key/value blob store (Decision 16F item 4). `put` is atomic per key where the backend allows. */
export interface BlobStore {
  get(key: string): Promise<string | undefined>;
  put(key: string, value: string): Promise<void>;
  /**
   * Atomically creates `key` only if it does not exist; resolves `false` (and changes nothing) if it does.
   * Must be atomic with respect to other store instances sharing the same backing store.
   */
  putIfAbsent(key: string, value: string): Promise<boolean>;
  delete(key: string): Promise<void>;
  keys(prefix: string): Promise<string[]>;
}

export interface Hasher {
  /** Lower-case hex SHA-256 of the UTF-8 text. */
  sha256Hex(text: string): Promise<string>;
}

export type LoadResult<T> =
  | { status: 'empty' }
  | { status: 'loaded'; document: T; generation: number; invalidSkipped: number }
  | { status: 'recovery_required'; invalidGenerations: number }
  | { status: 'unsupported_version'; schemaVersion: number };

/** Verified, recoverable saves. `save` never overwrites or deletes the newest valid save. */
export interface SaveRepository<T> {
  save(document: T): Promise<unknown>;
  load(): Promise<LoadResult<T>>;
  /** Portable text copy with a checksum. */
  exportText(document: T): Promise<string>;
  /** Verifies, migrates and validates exported text; throws if it is damaged or too new. Saves nothing. */
  importText(text: string): Promise<T>;
}

/** Source of the first battle seed of a new game (unsigned 32-bit). */
export interface SeedSource { nextSeed(): number }
