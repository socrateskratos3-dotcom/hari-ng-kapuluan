// Data definitions only (no logic). Values and sources are in ./petitions.ts.
import type { ResourceId } from '../economy/types';

type Amounts = Partial<Readonly<Record<ResourceId, number>>>;
export interface JudgmentOption {
  /** Shift on the Habag (+) / Higpit (-) axis. */
  readonly habag: number;
  readonly cost?: Amounts;
  readonly gain?: Amounts;
  /** Only a ruler already known for this side of the axis can choose it. */
  readonly needs?: { readonly side: 'habag' | 'higpit'; readonly at: number };
}
export interface Petition { readonly id: string; readonly options: readonly JudgmentOption[] }
export interface CourtRules {
  readonly unlockKL: number;
  readonly petitionEveryMs: number;
  readonly maxWaiting: number;
  readonly axisLimit: number;
  /** Heard in this order, then again from the first. */
  readonly petitions: readonly Petition[];
}
