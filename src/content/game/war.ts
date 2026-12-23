// Data definitions only (no logic). Words are in ui/war-text.ts. The numbers of the first line are also in supabase/war.sql.
import type { ChestReward } from './missions';

/** How a war ended for one samahan. */
export type WarOutcome = 'won' | 'even' | 'lost';
export interface WarRules {
  /** Most and fewest rulers who fight for each side, battles for each of them, how long a war lasts, and wars in one week. */
  readonly fighters: number; readonly min: number; readonly attacks: number; readonly hours: number; readonly perWeek: number;
  /** Strength an attacker must have left for the second and the third star; the first is for the win. */
  readonly stars: readonly [number, number];
  /** For everyone who attacked at least once, and more for each star the player won. */
  readonly rewards: Readonly<Record<WarOutcome, ChestReward>>;
  readonly dangalPerStar: number;
}
/** PROVISIONAL - NOT CANON: everything here. */
export const WAR_RULES: WarRules = {
  fighters: 10, min: 2, attacks: 2, hours: 24, perWeek: 2, stars: [0.5, 0.75],
  rewards: {
    won: { resources: { ginto: 600, palay: 600, dangal: 80 }, items: { panawagan: 2, bituin: 3, perlas: 30 } },
    even: { resources: { ginto: 400, palay: 400, dangal: 50 }, items: { panawagan: 1, husay: 3 } },
    lost: { resources: { ginto: 250, palay: 250, dangal: 30 }, items: { husay: 3 } },
  },
  dangalPerStar: 10,
};
