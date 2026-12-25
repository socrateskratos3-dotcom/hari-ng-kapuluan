// Data definitions only (no logic).
import type { ChestReward } from './missions';
import type { DestinationId } from './sea';
import type { LookId } from './shop';

export interface HabagatChest { readonly at: number; readonly reward: ChestReward; readonly fragments: number; /** Given once; `again` replaces it when it is already owned. */ readonly flag?: LookId; readonly again?: ChestReward }
export interface HabagatRules {
  /** It comes in the weeks whose number leaves `offset` when divided by `everyWeeks`, and lasts this many days from Monday. */
  readonly everyWeeks: number; readonly offset: number; readonly days: number;
  /** Added to the chance of success. */
  readonly bonus: number;
  /** Points for a ship that left during the event, and the share of them after a failure. */
  readonly points: Readonly<Record<DestinationId, number>>; readonly failed: number;
  readonly chests: readonly HabagatChest[];
}
const none: ChestReward = { resources: {}, items: {} };
const perlas = (n: number): ChestReward => ({ resources: {}, items: { perlas: n } });

/** Habagat Voyage, SYS §25: +10% success for 5 days; fragments, Perlas and a ship flag. PROVISIONAL - NOT CANON: when it comes, the points and the amounts. */
export const HABAGAT_RULES: HabagatRules = {
  everyWeeks: 4, offset: 3, days: 5, bonus: 0.1,
  points: { coast: 10, strait: 35, openSea: 60 }, failed: 0.4,
  chests: [
    { at: 20, reward: none, fragments: 5 }, { at: 60, reward: perlas(20), fragments: 0 }, { at: 120, reward: none, fragments: 0, flag: 'flagHabagat', again: perlas(30) },
    { at: 200, reward: none, fragments: 10 }, { at: 320, reward: perlas(40), fragments: 0 },
  ],
};
