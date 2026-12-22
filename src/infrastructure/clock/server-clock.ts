import type { Clock } from '../../application/ports';

const TRUSTED_MS = 30_000;
/** The device's clock, corrected by the server's when they differ clearly. Small differences are left alone, so that time never jitters. */
export class ServerClock implements Clock {
  private offset = 0;
  constructor(private readonly device: Clock) {}
  heard(serverUtcMs: number): void {
    const want = serverUtcMs - this.device.nowUtcMs();
    if (Math.abs(want - this.offset) > TRUSTED_MS) this.offset = Math.abs(want) > TRUSTED_MS ? want : 0;
  }
  nowUtcMs(): number { return this.device.nowUtcMs() + this.offset; }
  monotonicMs(): number { return this.device.monotonicMs(); }
  utcOffsetMin(): number { return this.device.utcOffsetMin(); }
}
