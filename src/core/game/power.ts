import type { HeroId } from '../../content/heroes/roster';
import type { GameRules } from '../../content/game/types';
import { companionLevel } from './companion';
import { countPower } from './contest';
import { heroLevel } from './hero-level';
import { heroJoined } from './posts';
import { buildingLevel, type GameState } from './state';
import { TROOP_TYPES } from '../battle';

/** The strength that no battle can take: buildings, stages, heroes and what they carry, and animals. */
export function lastingPower(rules: GameRules, s: GameState): number {
  const w = rules.contest.power;
  let sum = 0;
  for (const id of Object.keys(rules.buildings) as (keyof GameRules['buildings'])[]) sum += w.building * buildingLevel(s, id) ** 2;
  sum += w.stage * s.stageStars.filter((x) => x > 0).length;
  for (const id of Object.keys(rules.heroes.roster) as HeroId[]) {
    if (!heroJoined(rules.heroes, s, id)) continue;
    sum += w.hero * heroLevel(rules, s, id) + w.star * (s.heroStars[id] - 1) + w.weapon * s.weapons[id];
    for (const lv of Object.values(s.heroSkills[id])) sum += w.skill * (lv - 1);
  }
  for (const i of s.gear.items) sum += w.gear * (i.level + 1);
  for (const a of Object.values(s.companions ?? {})) sum += w.animal * companionLevel(rules, a.growth);
  return sum;
}
/** One number for how strong the whole kingdom is, with its army. It changes no rule. */
export function kingdomPower(rules: GameRules, s: GameState): number {
  const w = rules.contest.power;
  let sum = lastingPower(rules, s) + w.troop[0] * s.economy.troops; // the wounded too
  for (const t of TROOP_TYPES) sum += (w.troop[1] - w.troop[0]) * s.army.ranks[0][t] + (w.troop[2] - w.troop[0]) * s.army.ranks[1][t];
  return Math.round(sum);
}
export const trackPower = <S extends GameState>(rules: GameRules, s: S): S => countPower(rules, s, () => lastingPower(rules, s));
