import type { TroopCounts, TroopType } from '../../content/battle/types';
import { TROOP_TYPES } from './troops';

/** Decision 23.3: roundHalfUp(total × share/100), integer arithmetic. */
export function woundedOf(totalLost: number, sharePercent: number): number {
  return Math.floor((totalLost * sharePercent + 50) / 100);
}

/**
 * Decision 23.3: total wounded = roundHalfUp(totalLost × share); allocated across troop types by largest remainder.
 * Whole units ⌊lost_t × share⌋ first; the remaining units go to the largest fractional remainder,
 * ties by larger loss count, then canonical order Bantay → Talim → Mamamana → Sagwan. dead_t = lost_t − wounded_t.
 */
export function splitCasualties(lost: TroopCounts, sharePercent: number): { wounded: TroopCounts; dead: TroopCounts } {
  const wounded = { bantay: 0, talim: 0, mamamana: 0, sagwan: 0 };
  const dead = { bantay: 0, talim: 0, mamamana: 0, sagwan: 0 };
  let totalLost = 0;
  let used = 0;
  const cand: { t: TroopType; r: number; l: number; i: number }[] = [];
  TROOP_TYPES.forEach((t, i) => {
    totalLost += lost[t];
    wounded[t] = Math.floor((lost[t] * sharePercent) / 100);
    used += wounded[t];
    cand.push({ t, r: (lost[t] * sharePercent) % 100, l: lost[t], i });
  });
  cand.sort((a, b) => b.r - a.r || b.l - a.l || a.i - b.i);
  let remaining = woundedOf(totalLost, sharePercent) - used;
  for (const c of cand) {
    if (remaining <= 0) break;
    if (c.r > 0 && wounded[c.t] < c.l) { wounded[c.t] += 1; remaining -= 1; }
  }
  for (const t of TROOP_TYPES) dead[t] = lost[t] - wounded[t];
  return { wounded, dead };
}

/** PROVISIONAL — NOT CANON: largest-remainder allocation of a total by percent mix (182 @ 40/40/20 → 73/73/36). */
export function allocateByMix(total: number, mix: TroopCounts): TroopCounts {
  const out = { bantay: 0, talim: 0, mamamana: 0, sagwan: 0 };
  const rem: { t: keyof TroopCounts; r: number }[] = [];
  let used = 0;
  for (const t of TROOP_TYPES) {
    const exact = (total * mix[t]) / 100;
    out[t] = Math.floor(exact + 1e-9);
    used += out[t];
    rem.push({ t, r: exact - out[t] });
  }
  rem.sort((a, b) => b.r - a.r); // stable: ties keep troop order
  for (let i = 0; used < total && i < rem.length; i++, used++) out[rem[i]!.t] += 1;
  return out;
}
