import type { BlobStore } from '../../application/ports';

const STORE = 'blobs';

function req<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((res, rej) => {
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

/** Settles when the transaction commits; rejects on error or abort (a commit-time failure only aborts). */
function committed(tx: IDBTransaction): Promise<void> {
  return new Promise<void>((res, rej) => {
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
    tx.onabort = () => rej(tx.error ?? new Error('IndexedDB transaction aborted'));
  });
}

/** Browser IndexedDB implementation of BlobStore. One put = one transaction. */
export class IndexedDbBlobStore implements BlobStore {
  private dbPromise: Promise<IDBDatabase> | undefined;
  constructor(
    private readonly dbName = 'hari-ng-kapuluan',
    private readonly factory: IDBFactory = indexedDB,
  ) {}

  private db(): Promise<IDBDatabase> {
    this.dbPromise ??= new Promise<IDBDatabase>((res, rej) => {
      const open = this.factory.open(this.dbName, 1);
      open.onupgradeneeded = () => open.result.createObjectStore(STORE);
      open.onsuccess = () => {
        const db = open.result;
        db.onversionchange = () => { db.close(); this.dbPromise = undefined; };
        res(db);
      };
      open.onerror = () => rej(open.error);
    }).catch((e: unknown) => {
      this.dbPromise = undefined; // a failed open must not be cached forever
      throw e;
    });
    return this.dbPromise;
  }
  private async os(mode: IDBTransactionMode): Promise<IDBObjectStore> {
    return (await this.db()).transaction(STORE, mode).objectStore(STORE);
  }
  async get(key: string): Promise<string | undefined> {
    return (await req((await this.os('readonly')).get(key))) as string | undefined;
  }
  async put(key: string, value: string): Promise<void> {
    const tx = (await this.db()).transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(value, key);
    await committed(tx);
  }
  /** `add` inside one readwrite transaction: IndexedDB serializes these across instances and tabs. */
  async putIfAbsent(key: string, value: string): Promise<boolean> {
    const tx = (await this.db()).transaction(STORE, 'readwrite');
    let existed = false;
    const request = tx.objectStore(STORE).add(value, key);
    request.onerror = (event) => {
      if (request.error?.name === 'ConstraintError') {
        existed = true;
        event.preventDefault(); // keep the transaction from aborting
        event.stopPropagation(); // and do not let the transaction-level handler reject
      }
    };
    await committed(tx);
    return !existed;
  }
  async delete(key: string): Promise<void> {
    const tx = (await this.db()).transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(key);
    await committed(tx);
  }
  async keys(prefix: string): Promise<string[]> {
    const all = (await req((await this.os('readonly')).getAllKeys())) as string[];
    return all.filter((k) => k.startsWith(prefix)).sort();
  }
}
