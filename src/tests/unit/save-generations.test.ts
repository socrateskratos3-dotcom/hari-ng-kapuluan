import { describe, expect, it } from 'vitest';
import { SAVE_SCHEMA_VERSION, SaveValidationError, createNewSaveDocument, parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { migrateDocument } from '../../infrastructure/migrations/migrate';
import { MemoryBlobStore } from '../../infrastructure/persistence/memory-blob-store';
import { SaveGenerationStore } from '../../infrastructure/persistence/save-generations';
import { WebCryptoHasher } from '../../infrastructure/persistence/sha256-hasher';
import { baseState, GAME_RULES as rules } from '../fixtures/economy';

const hasher = new WebCryptoHasher();
const mk = (store = new MemoryBlobStore()) => ({
  store,
  repo: new SaveGenerationStore<SaveDocument>({
    store, hasher, currentSchemaVersion: SAVE_SCHEMA_VERSION, migrations: {},
    validate: (raw) => parseSaveDocument(raw, rules),
  }),
});
const doc = (t: number): SaveDocument => ({ ...createNewSaveDocument(t, rules, 7, 0), economy: baseState() });

describe('save generations (Decision 16F item 4)', () => {
  it('hashes with SHA-256 (known vector)', async () => {
    expect(await hasher.sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
  it('empty store loads as empty', async () => {
    expect((await mk().repo.load()).status).toBe('empty');
  });
  it('round-trips and always writes a new key (never overwrites)', async () => {
    const { repo, store } = mk();
    expect((await repo.save(doc(1))).generation).toBe(1);
    expect((await repo.save(doc(2))).generation).toBe(2);
    expect([...store.data.keys()]).toEqual(['save/g0000000001', 'save/g0000000002']);
    const r = await repo.load();
    expect(r.status === 'loaded' && r.document.lastSavedUtcMs).toBe(2);
  });
  it('keeps the latest valid plus three previous generations', async () => {
    const { repo, store } = mk();
    for (let i = 1; i <= 7; i++) await repo.save(doc(i));
    expect([...store.data.keys()]).toEqual(['save/g0000000004', 'save/g0000000005', 'save/g0000000006', 'save/g0000000007']);
  });
  it('overlapping saves get distinct generations in call order (S-1 regression)', async () => {
    const store = new MemoryBlobStore();
    // Delay keys() so unserialized calls would both observe the same "next generation".
    const slow = Object.create(store) as MemoryBlobStore;
    slow.keys = async (prefix: string) => { await new Promise((r) => setTimeout(r, 5)); return store.keys(prefix); };
    const repo = new SaveGenerationStore<SaveDocument>({
      store: slow, hasher, currentSchemaVersion: SAVE_SCHEMA_VERSION, migrations: {},
      validate: (raw) => parseSaveDocument(raw, rules),
    });
    const outcomes = await Promise.all([1, 2, 3, 4, 5].map((t) => repo.save(doc(t))));
    expect(outcomes.map((o) => o.generation)).toEqual([1, 2, 3, 4, 5]);
    const r = await repo.load();
    expect(r.status === 'loaded' && [r.generation, r.document.lastSavedUtcMs]).toEqual([5, 5]);
    expect(store.data.size).toBe(4);
  });
  it('a failed save does not block later queued saves', async () => {
    const { repo, store } = mk();
    const realPut = store.putIfAbsent.bind(store);
    let fail = true;
    store.putIfAbsent = async (k, v) => { if (fail) { fail = false; throw new Error('quota'); } return realPut(k, v); };
    const [a, b] = await Promise.allSettled([repo.save(doc(1)), repo.save(doc(2))]);
    expect(a.status).toBe('rejected');
    expect(b.status === 'fulfilled' && b.value.generation).toBe(1);
  });
  it('a failed put leaves earlier generations intact', async () => {
    const { repo, store } = mk();
    await repo.save(doc(1));
    const realPut = store.putIfAbsent.bind(store);
    store.putIfAbsent = async () => { throw new Error('quota'); };
    await expect(repo.save(doc(2))).rejects.toThrow('quota');
    store.putIfAbsent = realPut;
    const r = await repo.load();
    expect(r.status === 'loaded' && r.document.lastSavedUtcMs).toBe(1);
  });
  it('a truncated write fails verification, is skipped on load, previous generation is kept', async () => {
    const { repo, store } = mk();
    await repo.save(doc(1));
    const realPut = store.putIfAbsent.bind(store);
    store.putIfAbsent = async (k, v) => realPut(k, v.slice(0, v.length - 20));
    await expect(repo.save(doc(2))).rejects.toThrow('Save verification failed');
    store.putIfAbsent = realPut;
    const r = await repo.load();
    expect(r.status === 'loaded' && [r.generation, r.invalidSkipped]).toEqual([1, 1]);
  });
  it('prune failure after a verified write is still a successful save (S-2 regression)', async () => {
    const { repo, store } = mk();
    for (let i = 1; i <= 4; i++) await repo.save(doc(i));
    const realDelete = store.delete.bind(store);
    store.delete = async () => { throw new Error('delete failed'); };
    const out = await repo.save(doc(5));
    expect(out.generation).toBe(5);
    expect((out.cleanupError as Error).message).toBe('delete failed');
    expect(store.data.size).toBe(5); // nothing valid was lost
    const r = await repo.load();
    expect(r.status === 'loaded' && r.document.lastSavedUtcMs).toBe(5);
    store.delete = realDelete;
    const next = await repo.save(doc(6)); // cleanup is retried by the next save
    expect(next.cleanupError).toBeUndefined();
    expect([...store.data.keys()]).toEqual(['save/g0000000003', 'save/g0000000004', 'save/g0000000005', 'save/g0000000006']);
  });
  it('falls back to the previous valid generation when the newest is corrupt', async () => {
    const { repo, store } = mk();
    await repo.save(doc(1)); await repo.save(doc(2));
    store.data.set('save/g0000000002', (store.data.get('save/g0000000002') as string).replace('lastSavedUtcMs', 'lastSavedUtcMz'));
    const r = await repo.load();
    expect(r.status).toBe('loaded');
    if (r.status === 'loaded') { expect(r.document.lastSavedUtcMs).toBe(1); expect(r.invalidSkipped).toBe(1); }
  });
  it('enters recovery mode (no silent reset) when no generation is valid', async () => {
    const { repo, store } = mk();
    await repo.save(doc(1));
    store.data.set('save/g0000000001', 'garbage');
    expect(await repo.load()).toEqual({ status: 'recovery_required', invalidGenerations: 1 });
    expect(store.data.size).toBe(1);
  });
  it('a new save after corruption never deletes the last valid generation', async () => {
    const { repo, store } = mk();
    for (let i = 1; i <= 4; i++) await repo.save(doc(i));
    store.data.set('save/g0000000004', 'garbage');
    await repo.save(doc(5));
    expect(store.data.has('save/g0000000003')).toBe(true);
    const r = await repo.load();
    expect(r.status === 'loaded' && r.generation).toBe(5);
  });
  it('refuses a newer schemaVersion and keeps the file', async () => {
    const { repo, store } = mk();
    const payload = JSON.stringify({ x: 1 });
    store.data.set('save/g0000000001', JSON.stringify({
      format: 1, generation: 1, schemaVersion: 99, sha256: await hasher.sha256Hex(payload), payload,
    }));
    expect(await repo.load()).toEqual({ status: 'unsupported_version', schemaVersion: 99 });
    expect(store.data.size).toBe(1);
  });
  it('runs ordered migrations from older versions', async () => {
    const store = new MemoryBlobStore();
    const v1 = new SaveGenerationStore<{ v: number; added?: number }>({
      store, hasher, currentSchemaVersion: 1, migrations: {}, validate: (r) => r as { v: number },
    });
    await v1.save({ v: 1 });
    const v2 = new SaveGenerationStore<{ v: number; added?: number }>({
      store, hasher, currentSchemaVersion: 2,
      migrations: { 1: (d) => ({ ...(d as object), added: 0 }) }, validate: (r) => r as { v: number },
    });
    const r = await v2.load();
    expect(r.status === 'loaded' && r.document).toEqual({ v: 1, added: 0 });
    expect(() => migrateDocument({}, 1, 3, { 1: (d) => d })).toThrow('Missing migration');
  });
});

describe('save document validation (Decision 14 §13.1 F)', () => {
  it('accepts a valid document and rejects bad remainders / shapes', () => {
    const d = doc(5);
    expect(parseSaveDocument(JSON.parse(JSON.stringify(d)), rules)).toEqual(d);
    expect(() => parseSaveDocument({ ...d, settleRemainderMs: rules.economy.stepMs }, rules)).toThrow(SaveValidationError);
    expect(() => parseSaveDocument({ ...d, settleRemainderMs: -1 }, rules)).toThrow(SaveValidationError);
    expect(() => parseSaveDocument({ ...d, settleRemainderMs: 1.5 }, rules)).toThrow(SaveValidationError);
    expect(() => parseSaveDocument({ ...d, economy: { ...d.economy, population: -1 } }, rules)).toThrow(SaveValidationError);
    expect(() => parseSaveDocument(null, rules)).toThrow(SaveValidationError);
  });
});
