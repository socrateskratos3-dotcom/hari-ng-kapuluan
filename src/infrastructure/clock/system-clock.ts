import type { Clock } from '../../application/ports';

export class SystemClock implements Clock {
  nowUtcMs(): number { return Date.now(); }
  monotonicMs(): number { return performance.now(); }
}
