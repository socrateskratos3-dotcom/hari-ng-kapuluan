import type { Hasher } from '../../application/ports';

/** WebCrypto SHA-256 (error detection only, not anti-tamper; Decision 16F). */
export class WebCryptoHasher implements Hasher {
  async sha256Hex(text: string): Promise<string> {
    const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
}
