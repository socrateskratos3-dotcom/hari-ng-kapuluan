import type { BlobStore } from '../../application/ports';

export class MemoryBlobStore implements BlobStore {
  readonly data = new Map<string, string>();
  async get(key: string): Promise<string | undefined> { return this.data.get(key); }
  async put(key: string, value: string): Promise<void> { this.data.set(key, value); }
  async putIfAbsent(key: string, value: string): Promise<boolean> {
    if (this.data.has(key)) return false;
    this.data.set(key, value);
    return true;
  }
  async delete(key: string): Promise<void> { this.data.delete(key); }
  async keys(prefix: string): Promise<string[]> {
    return [...this.data.keys()].filter((k) => k.startsWith(prefix)).sort();
  }
}
