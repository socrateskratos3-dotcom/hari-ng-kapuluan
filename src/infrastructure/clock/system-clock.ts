import type { Clock } from '../../application/ports';

export class SystemClock implements Clock {
  nowUtcMs(): number { return Date.now(); }
  utcOffsetMin(): number { return Math.round(new Date().getTimezoneOffset()); }
  monotonicMs(): number { return performance.now(); }
}
