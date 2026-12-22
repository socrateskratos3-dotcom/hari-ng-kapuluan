import type { SeedSource } from '../../application/ports';

export class CryptoSeedSource implements SeedSource {
  nextSeed(): number { return crypto.getRandomValues(new Uint32Array(1))[0] ?? 0; }
}
