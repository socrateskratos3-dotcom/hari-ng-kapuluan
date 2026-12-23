// Data definitions only (no logic). Names are in ui/weapon-text.ts, pictures in ui/art.ts.
import type { Cost } from '../game/types';

export interface WeaponRules {
  /** Bakal-Bituin (star iron) to forge the weapon, and then to each next level. */
  readonly metal: readonly number[];
  /** Resources, times the level that is made. */
  readonly each: Cost;
  /** Added per level to both main attributes of the hero's class. */
  readonly attribute: number;
  /** Added per level to the hero's own special skill, as a share of its strength. */
  readonly strike: number;
}
/** PROVISIONAL - NOT CANON: every number. A weapon cannot be of a higher level than the Pandayan. */
export const WEAPON_RULES: WeaponRules = { metal: [5, 2, 3, 4, 6, 8, 10, 12, 15, 20], each: { bakal: 40, ginto: 40 }, attribute: 2, strike: 0.03 };
