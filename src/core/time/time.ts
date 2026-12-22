export const MS_PER_HOUR = 3_600_000;

export interface ElapsedResolution {
  /** Non-negative elapsed milliseconds (0 when the clock went backwards). */
  readonly elapsedMs: number;
  /** True when now < lastSaved (SYS §27, Decision 14 §13.1 G). */
  readonly clockWentBackwards: boolean;
}

/** Negative elapsed time grants zero credit and flags the change; never throws. */
export function resolveElapsed(lastSavedUtcMs: number, nowUtcMs: number): ElapsedResolution {
  const d = nowUtcMs - lastSavedUtcMs;
  return d < 0 ? { elapsedMs: 0, clockWentBackwards: true } : { elapsedMs: d, clockWentBackwards: false };
}
