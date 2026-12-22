import { describe, expect, it } from 'vitest';
import { IndexedDbBlobStore } from '../../platform/web/indexeddb-blob-store';

// Hand-written stubs (no dependency) that drive the adapter's event wiring only. They do NOT model real
// IndexedDB semantics; real-browser behavior was checked separately in Chromium (see the repair report).
type Handler = (() => void) | null;
function stubRequest<T>(result: T) {
  return { result, error: null as unknown, onsuccess: null as Handler, onerror: null as Handler, onupgradeneeded: null as Handler };
}
function stubFactory(plan: { failFirstOpen?: boolean; abortAfterPut?: boolean }) {
  let opens = 0;
  const data = new Map<string, string>();
  const db = {
    onversionchange: null as Handler,
    close() {},
    createObjectStore() {},
    transaction() {
      const tx = {
        error: null as unknown, oncomplete: null as Handler, onerror: null as Handler, onabort: null as Handler,
        objectStore: () => ({
          put(value: string, key: string) {
            data.set(key, value);
            queueMicrotask(() => (plan.abortAfterPut ? tx.onabort?.() : tx.oncomplete?.()));
            return stubRequest(undefined);
          },
        }),
      };
      return tx;
    },
  };
  const factory = {
    open() {
      opens++;
      const req = stubRequest(db);
      queueMicrotask(() => {
        if (plan.failFirstOpen && opens === 1) { req.error = new Error('open failed'); req.onerror?.(); }
        else req.onsuccess?.();
      });
      return req;
    },
  } as unknown as IDBFactory;
  return { factory, data, opens: () => opens };
}

describe('IndexedDbBlobStore event wiring (A-1, A-2)', () => {
  it('a transaction that aborts after the request succeeded rejects instead of hanging', async () => {
    const s = new IndexedDbBlobStore('t', stubFactory({ abortAfterPut: true }).factory);
    const outcome = await Promise.race([
      s.put('k', 'v').then(() => 'resolved', () => 'rejected'),
      new Promise<string>((r) => setTimeout(() => r('pending'), 200)),
    ]);
    expect(outcome).toBe('rejected');
  });
  it('a failed open is not cached: the next call opens again', async () => {
    const f = stubFactory({ failFirstOpen: true });
    const s = new IndexedDbBlobStore('t', f.factory);
    await expect(s.put('k', 'v')).rejects.toThrow('open failed');
    await expect(s.put('k', 'v')).resolves.toBeUndefined();
    expect(f.opens()).toBe(2);
    expect(f.data.get('k')).toBe('v');
  });
});
