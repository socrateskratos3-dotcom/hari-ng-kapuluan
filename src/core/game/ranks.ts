import type { TroopCounts, TroopType } from '../../content/battle/types';
import type { GameRules, TroopRank } from '../../content/game/types';
import { TROOP_TYPES } from '../battle/troops';

/** How many of a group are of rank 2 and of rank 3; the rest are rank 1. */
export type Ranks = readonly [second: TroopCounts, third: TroopCounts];
const NONE: TroopCounts = { bantay: 0, talim: 0, mamamana: 0, sagwan: 0 };
export const NO_RANKS: Ranks = [NONE, NONE];
type Three = readonly [first: number, second: number, third: number];

const each = (f: (t: TroopType) => number): TroopCounts => ({ bantay: f('bantay'), talim: f('talim'), mamamana: f('mamamana'), sagwan: f('sagwan') });
export const rankCount = (troops: TroopCounts, ranks: Ranks, t: TroopType): Three => [troops[t] - ranks[0][t] - ranks[1][t], ranks[0][t], ranks[1][t]];
export const addRanks = (a: Ranks, b: Ranks, sign: 1 | -1 = 1): Ranks => [each((t) => a[0][t] + sign * b[0][t]), each((t) => a[1][t] + sign * b[1][t])];
/** A group that is all of one rank. */
export const allOfRank = (troops: TroopCounts, rank: TroopRank): Ranks => [rank === 2 ? troops : NONE, rank === 3 ? troops : NONE];

/** Which ranks march when `troops` of `available` are sent. PROVISIONAL - NOT CANON: the strongest first. */
export function strongest(available: Ranks, troops: TroopCounts): Ranks {
  const third = each((t) => Math.min(troops[t], available[1][t]));
  return [each((t) => Math.min(troops[t] - third[t], available[0][t])), third];
}

/** Shares `n` among the three ranks by their numbers (largest remainder, the lower rank first on a tie). */
function share(n: number, among: Three): Three {
  const all = among[0] + among[1] + among[2];
  if (all === 0) return [0, 0, 0];
  const out = among.map((x) => Math.floor((n * x) / all)) as [number, number, number];
  let left = n - out[0] - out[1] - out[2];
  for (const i of [0, 1, 2].sort((a, b) => ((n * among[b]!) % all) - ((n * among[a]!) % all) || a - b)) if (left > 0 && out[i]! < among[i]!) { out[i]!++; left--; }
  return out;
}
/** The ranks of `part` of a group. PROVISIONAL - NOT CANON: losses fall on every rank by its numbers. */
export function rankShare(part: TroopCounts, troops: TroopCounts, ranks: Ranks): Ranks {
  const by = Object.fromEntries(TROOP_TYPES.map((t) => [t, share(part[t], rankCount(troops, ranks, t))])) as unknown as Record<TroopType, Three>;
  return [each((t) => by[t][1]), each((t) => by[t][2])];
}

/** SYS §14 stats of each type as a multiple of rank 1. PROVISIONAL - NOT CANON: a mixed group fights at its average. */
export const quality = (rules: GameRules, troops: TroopCounts, ranks: Ranks): TroopCounts => each((t) => {
  if (troops[t] === 0) return 1;
  const c = rankCount(troops, ranks, t);
  return (c[0] * rules.ranks[1].stats + c[1] * rules.ranks[2].stats + c[2] * rules.ranks[3].stats) / troops[t];
});
