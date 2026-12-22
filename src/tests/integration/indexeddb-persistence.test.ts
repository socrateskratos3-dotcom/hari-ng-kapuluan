import { IDBFactory, IDBObjectStore } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { settleKingdom } from '../../application/commands/settle-kingdom';
import type { BlobStore } from '../../application/ports';
import {
  SAVE_SCHEMA_VERSION, createNewSaveDocument, parseSaveDocument, type SaveDocument,
} from '../../application/save-document';
import { SaveGenerationStore } from '../../infrastructure/persistence/save-generations';
import { WebCryptoHasher } from '../../infrastructure/persistence/sha256-hasher';
import { IndexedDbBlobStore } from '../../platform/web/indexeddb-blob-store';
import { NO_BONUSES, baseState, GAME_RULES as rules } from '../fixtures/economy';

// Every test creates its own IDBFactory, i.e. its own empty set of databases (no shared state, no cleanup needed).
const DB = 'test-db';
const hasher = new WebCryptoHasher();
const repoFor = (store: BlobStore) =>
  new SaveGenerationStore<SaveDocument>({
    store, hasher, currentSchemaVersion: SAVE_SCHEMA_VERSION, migrations: {},
    validate: (raw) => parseSaveDocument(raw, rules),
  });
const doc = (t: number): SaveDocument => ({ ...createNewSaveDocument(t, rules, 7, 0), economy: baseState() });
const setup = () => {
  const factory = new IDBFactory();
  const store = new IndexedDbBlobStore(DB, factory);
  return { factory, store, repo: repoFor(store) };
};
const settled = (p: Promise<unknown>) =>
  Promise.race([
    p.then(() => 'resolved', () => 'rejected'),
    new Promise<string>((r) => setTimeout(() => r('pending'), 500)),
  ]);

describe('IndexedDbBlobStore against fake-indexeddb', () => {
  it('creates the database and reopens it from a new adapter instance', async () => {
    const { factory, store } = setup();
    await store.put('a/1', 'one');
    expect((await factory.databases()).map((d) => d.name)).toEqual([DB]);
    const reopened = new IndexedDbBlobStore(DB, factory);
    expect(await reopened.get('a/1')).toBe('one');
  });
  it('writes, overwrites, reads, deletes and lists keys by prefix in sorted order', async () => {
    const { store } = setup();
    await store.put('b/2', '2'); await store.put('a/2', 'x'); await store.put('a/1', '1'); await store.put('a/2', '2');
    expect(await store.get('a/2')).toBe('2');
    expect(await store.get('missing')).toBeUndefined();
    expect(await store.keys('a/')).toEqual(['a/1', 'a/2']);
    await store.delete('a/1');
    expect(await store.keys('a/')).toEqual(['a/2']);
  });
  it('rejects (does not hang) on a DataError from an invalid key', async () => {
    const { store } = setup();
    expect(await settled(store.put(undefined as unknown as string, 'v'))).toBe('rejected');
  });
  it('rejects (does not hang) when a transaction aborts after its request succeeded (A-1)', async () => {
    const { store } = setup();
    const orig = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (this: IDBObjectStore, ...args: Parameters<IDBObjectStore['put']>) {
      const req = orig.apply(this, args);
      req.addEventListener('success', () => this.transaction.abort());
      return req;
    };
    try {
      expect(await settled(store.put('k', 'v'))).toBe('rejected');
    } finally {
      IDBObjectStore.prototype.put = orig;
    }
    expect(await store.get('k')).toBeUndefined(); // the aborted write did not persist
  });
  it('recovers on the same instance after a failed database open (A-2)', async () => {
    const factory = new IDBFactory();
    await new Promise<void>((res, rej) => { // pre-create the database at version 2: open(…, 1) must fail
      const o = factory.open(DB, 2);
      o.onupgradeneeded = () => o.result.createObjectStore('blobs');
      o.onsuccess = () => { o.result.close(); res(); };
      o.onerror = () => rej(o.error);
    });
    const store = new IndexedDbBlobStore(DB, factory);
    await expect(store.get('k')).rejects.toMatchObject({ name: 'VersionError' });
    await new Promise<void>((res) => { const d = factory.deleteDatabase(DB); d.onsuccess = () => res(); });
    await store.put('k', 'v'); // same instance: not stuck on the cached failure
    expect(await store.get('k')).toBe('v');
  });
});

describe('SaveGenerationStore over the real IndexedDB adapter', () => {
  it('orders generations numerically beyond 9 and retains the latest four valid ones', async () => {
    const { repo, store } = setup();
    for (let i = 1; i <= 12; i++) await repo.save(doc(i));
    expect(await store.keys('save/')).toEqual(
      [9, 10, 11, 12].map((n) => `save/g${String(n).padStart(10, '0')}`));
    const r = await repo.load();
    expect(r.status === 'loaded' && [r.generation, r.document.lastSavedUtcMs]).toEqual([12, 12]);
  });
  it('falls back to the previous valid generation when the newest is corrupt', async () => {
    const { repo, store } = setup();
    await repo.save(doc(1)); await repo.save(doc(2));
    const key = 'save/g0000000002';
    await store.put(key, ((await store.get(key)) as string).replace('lastSavedUtcMs', 'lastSavedUtcMz'));
    const r = await repo.load();
    expect(r.status === 'loaded' && [r.generation, r.invalidSkipped]).toEqual([1, 1]);
  });
  it('reports recovery_required and keeps the data when no generation is valid', async () => {
    const { repo, store } = setup();
    await repo.save(doc(1));
    await store.put('save/g0000000001', 'garbage');
    expect(await repo.load()).toEqual({ status: 'recovery_required', invalidGenerations: 1 });
    expect(await store.keys('save/')).toEqual(['save/g0000000001']);
  });
  it('refuses a newer schema, keeps it, and a later save never overwrites it', async () => {
    const { repo, store } = setup();
    const payload = JSON.stringify({ future: true });
    const envelope = JSON.stringify({
      format: 1, generation: 1, schemaVersion: 99, sha256: await hasher.sha256Hex(payload), payload,
    });
    await store.put('save/g0000000001', envelope);
    expect(await repo.load()).toEqual({ status: 'unsupported_version', schemaVersion: 99 });
    expect(await store.get('save/g0000000001')).toBe(envelope);
    expect((await repo.save(doc(5))).generation).toBe(2); // new key; the newer-schema generation is untouched
    expect(await store.get('save/g0000000001')).toBe(envelope);
  });
  it('a failed prune is not a failed save and loses no valid generation', async () => {
    const { store } = setup();
    class FailingDelete implements BlobStore {
      get = (k: string) => store.get(k);
      put = (k: string, v: string) => store.put(k, v);
      putIfAbsent = (k: string, v: string) => store.putIfAbsent(k, v);
      keys = (p: string) => store.keys(p);
      delete = async (): Promise<void> => { throw new Error('delete failed'); };
    }
    const repo = repoFor(new FailingDelete());
    for (let i = 1; i <= 4; i++) await repo.save(doc(i));
    const out = await repo.save(doc(5));
    expect(out.generation).toBe(5);
    expect((out.cleanupError as Error).message).toBe('delete failed');
    expect(await store.keys('save/')).toHaveLength(5);
    const r = await repoFor(store).load();
    expect(r.status === 'loaded' && r.document.lastSavedUtcMs).toBe(5);
  });
  it('preserves over-cap stock through save, load and later settlement (E-1)', async () => {
    const { repo } = setup();
    const d0 = doc(0);
    const d = { ...d0, economy: { ...d0.economy, resources: { ...d0.economy.resources, kahoy: 3000, palay: 3000 } } };
    await repo.save(d);
    const loaded = await repo.load();
    if (loaded.status !== 'loaded') throw new Error('expected loaded');
    expect(loaded.document.economy.resources.kahoy).toBe(3000);
    const s1 = settleKingdom(loaded.document, 5 * 3_600_000, rules, NO_BONUSES).document;
    await repo.save(s1);
    const again = await repo.load();
    expect(again.status === 'loaded' && [again.document.economy.resources.kahoy, again.document.economy.resources.palay])
      .toEqual([3000, 3000]);
  });
});

describe('independent store instances sharing one database (Authorization F)', () => {
  const pair = () => {
    const factory = new IDBFactory();
    const mk = () => { const store = new IndexedDbBlobStore(DB, factory); return { store, repo: repoFor(store) }; };
    return { factory, a: mk(), b: mk() };
  };
  const genKey = (n: number) => `save/g${String(n).padStart(10, '0')}`;

  it('putIfAbsent creates once, reports an existing key, leaves its value, and does not break the store', async () => {
    const { a, b } = pair();
    expect(await a.store.putIfAbsent('k', 'first')).toBe(true);
    expect(await b.store.putIfAbsent('k', 'second')).toBe(false);
    expect(await a.store.get('k')).toBe('first');
    await a.store.put('other', 'x'); // still fully usable afterwards
    expect(await b.store.get('other')).toBe('x');
  });
  it('two instances saving at the same time get distinct generations', async () => {
    const { a, b } = pair();
    const [x, y] = await Promise.all([a.repo.save(doc(1)), b.repo.save(doc(2))]);
    expect([x.generation, y.generation].sort()).toEqual([1, 2]);
    expect(await a.store.keys('save/')).toEqual([genKey(1), genKey(2)]);
  });
  it('many overlapping saves from both instances: all generations distinct, ordered and recoverable', async () => {
    const { a, b } = pair();
    const saves = [1, 2, 3, 4, 5, 6].flatMap((i) => [a.repo.save(doc(i)), b.repo.save(doc(100 + i))]);
    const gens = (await Promise.all(saves)).map((o) => o.generation);
    expect(new Set(gens).size).toBe(12);
    expect([...gens].sort((p, q) => p - q)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(await a.store.keys('save/')).toEqual([9, 10, 11, 12].map(genKey)); // retention preserved
    for (const side of [a, b]) {
      const r = await side.repo.load();
      expect(r.status === 'loaded' && [r.generation, r.invalidSkipped]).toEqual([12, 0]);
    }
  });
  it('a concurrent transaction that fails reserves nothing and corrupts nothing', async () => {
    const { a, b } = pair();
    await b.repo.save(doc(1)); // an existing valid generation
    const marker = 13579;
    const orig = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add = function (this: IDBObjectStore, ...args: Parameters<IDBObjectStore['add']>) {
      const req = orig.apply(this, args);
      if (typeof args[0] === 'string' && args[0].includes(`lastSavedUtcMs\\":${marker}`)) {
        req.addEventListener('success', () => this.transaction.abort());
      }
      return req;
    };
    let outcomes: PromiseSettledResult<unknown>[];
    try {
      outcomes = await Promise.allSettled([a.repo.save(doc(marker)), b.repo.save(doc(2)), b.repo.save(doc(3))]);
    } finally {
      IDBObjectStore.prototype.add = orig;
    }
    expect(outcomes.map((o) => o.status)).toEqual(['rejected', 'fulfilled', 'fulfilled']);
    const keys = await b.store.keys('save/');
    expect(keys).toEqual([genKey(1), genKey(2), genKey(3)]); // no gap: the failed number was never reserved
    const r = await a.repo.load();
    expect(r.status === 'loaded' && [r.generation, r.invalidSkipped]).toEqual([3, 0]);
    const retry = await a.repo.save(doc(marker)); // the same instance can save again
    expect(retry.generation).toBe(4);
  });
});
