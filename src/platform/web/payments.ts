import type { Payments } from '../../application/ports';

/** For trying the shop only: it says "paid" and no money moves. It exists only in builds made with VITE_STORE=test, never in the public game. */
class TestPayments implements Payments {
  readonly mode = 'test';
  async pay(): Promise<string | null> {
    await new Promise((done) => window.setTimeout(done, 700));
    return `test-${crypto.randomUUID()}`;
  }
}
/** Null while nothing can be bought. A real payment service takes this place later. */
export const payments: Payments | null = import.meta.env.VITE_STORE === 'test' ? new TestPayments() : null;
