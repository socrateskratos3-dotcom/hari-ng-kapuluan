import type { Attributes, TroopCounts, TroopType } from '../../content/battle/types';
import type { HeroId } from '../../content/heroes/roster';
import type { GameRules } from '../../content/game/types';
import type { ActiveSetup, CommandSetup, PassiveSetup, SquadSetup } from '../battle/types';
import { TROOP_TYPES } from '../battle/troops';
import { skillEffect } from '../battle/skills';
import { companionAttribute } from './companion';
import { gearBonus } from './gear';
import { heroLevel } from './hero-level';
import { supportFor } from './household';
import { weaponAttribute, weaponStrike } from './weapon';
import { isAway, heroJoined, postOf, tutorOf } from './posts';
import { NO_SQUADS, kingdomLevel, type GameState, type Outcome, type Squads } from './state';

export interface Commander { readonly attributes: Attributes; readonly active?: ActiveSetup; readonly command?: CommandSetup; readonly passives: readonly PassiveSetup[] }

/** SYS §9 attributes at the hero's level and stars plus equipment (SYS §12), which Armas strengthens for the leader; and the SYS §11 skills: active from the start, passive from level 10, command from level 20. */
export function commanderFor(rules: GameRules, s: GameState, id: HeroId): Commander {
  const r = rules.heroes;
  const { heroClass, rarity } = r.roster[id];
  const level = heroLevel(rules, s, id);
  const { primary, secondary, skillScale } = r.attributes[rarity];
  const command = level >= r.commandLevel ? r.command[heroClass] : undefined;
  const skills = s.heroSkills[id];
  const c = command && s.leader === id ? rules.battle.commandSkills[command] : undefined;
  const armas = 1 + (c?.kind === 'gear' ? skillEffect(c.base, skillScale, skills.command, rules.battle.skillLevelGrowth) : 0);
  const worn = gearBonus(rules, s, id);
  const at = (k: keyof Attributes): number => {
    const [base, growth] = r.primary[heroClass].includes(k) ? primary : secondary;
    return (base + growth * (level - 1)) * (1 + rules.heroStars.bonus * (s.heroStars[id] - 1)) * (1 + supportFor(rules, s, id, k)) + (worn[k] + weaponAttribute(rules, s, id, k)) * armas + companionAttribute(rules, s, id, k);
  };
  const skill = r.active[heroClass];
  return {
    attributes: { lakas: at('lakas'), tatag: at('tatag'), liksi: at('liksi'), talino: at('talino'), pamumuno: at('pamumuno') },
    ...(skill ? { active: { id: skill, level: skills.active, rarityScale: skillScale } } : {}),
    ...(command ? { command: { id: command, level: skills.command, rarityScale: skillScale } } : {}),
    passives: level >= r.passiveLevel ? [{ id: r.passive[heroClass], level: skills.passive, rarityScale: skillScale, holder: 'commander' }] : [],
  };
}

/** The same hero in front of one kind of troops: the passive skill from level 10, and a special skill as strong as the active one, which the hero's own weapon strengthens. */
export function squadFor(rules: GameRules, s: GameState, id: HeroId): SquadSetup {
  const { attributes, passives: [p] } = commanderFor(rules, s, id);
  const { rarity, strike } = rules.heroes.roster[id];
  return {
    attributes, strike: { kind: strike, level: s.heroSkills[id].active, rarityScale: rules.heroes.attributes[rarity].skillScale * weaponStrike(rules, s.weapons[id]) },
    ...(p ? { passive: { id: p.id, level: p.level, rarityScale: p.rarityScale } } : {}),
  };
}

/** SYS §13: a hero with a court post, or teaching an heir, cannot go to battle; nor can a captain or an envoy on a journey. */
export const heroBusy = (s: GameState, id: HeroId): boolean => postOf(s, id) !== null || tutorOf(s, id) !== null || isAway(s, id);

export function setLeader<S extends GameState>(rules: GameRules, s: S, id: HeroId): Outcome<S> {
  if (!Object.hasOwn(rules.heroes.roster, id) || !heroJoined(rules.heroes, s, id)) return { ok: false, code: 'HERO_ABSENT' };
  if (heroBusy(s, id)) return { ok: false, code: 'HERO_BUSY' };
  // A hero who takes command changes places with the leader.
  return { ok: true, state: { ...s, leader: id, squads: placed(s.squads, (h) => (h === id ? s.leader : h)) } };
}

const placed = (q: Squads, f: (h: HeroId | null, t: TroopType) => HeroId | null | undefined): Squads =>
  Object.fromEntries(TROOP_TYPES.map((t) => [t, f(q[t] ?? null, t) ?? null])) as unknown as Squads;
export const squadPlaces = (rules: GameRules, s: GameState): number => rules.squadsKL.filter((kl) => kingdomLevel(s) >= kl).length;
/** The troops a hero's own passive skill suits; null = all alike. */
export const ownTroops = (rules: GameRules, id: HeroId): TroopType | null => {
  const t = rules.battle.passiveSkills[rules.heroes.passive[rules.heroes.roster[id].heroClass]].troop;
  return t === 'all' ? null : t;
};
/** The heroes who fight now: they need troops to lead, and SYS §13 keeps those with a court duty away. */
export const squadsReady = (s: GameState, troops: TroopCounts): Squads => placed(s.squads, (h, t) => (h && troops[t] > 0 && !heroBusy(s, h) ? h : null));
export const squadHeroes = (q: Squads): readonly HeroId[] => TROOP_TYPES.flatMap((t) => q[t] ?? []);

/** Puts a hero in front of one kind of troops, or nobody. A hero who already leads others changes places. */
export function setSquad<S extends GameState>(rules: GameRules, s: S, troop: TroopType, id: HeroId | null): Outcome<S> {
  if (!TROOP_TYPES.includes(troop)) return { ok: false, code: 'INVALID_AMOUNT' };
  if (id === null) return { ok: true, state: { ...s, squads: { ...s.squads, [troop]: null } } };
  if (!Object.hasOwn(rules.heroes.roster, id) || !heroJoined(rules.heroes, s, id)) return { ok: false, code: 'HERO_ABSENT' };
  if (id === s.leader || heroBusy(s, id)) return { ok: false, code: 'HERO_BUSY' };
  const from = TROOP_TYPES.find((t) => s.squads[t] === id);
  const squads = placed(s.squads, (h, t) => (t === troop ? id : t === from ? s.squads[troop] : h));
  const places = squadPlaces(rules, s);
  if (squadHeroes(squads).length > places) return { ok: false, code: 'SQUADS_FULL', amount: rules.squadsKL[places] ?? 0 };
  return { ok: true, state: { ...s, squads } };
}

/** Free heroes for the troops the player has the most of: the strongest, and rather those who suit the troops. */
export function bestSquads<S extends GameState>(rules: GameRules, s: S): S {
  const kinds = [...TROOP_TYPES].filter((t) => s.army.available[t] > 0).sort((a, b) => s.army.available[b] - s.army.available[a]).slice(0, squadPlaces(rules, s));
  const free = (Object.keys(rules.heroes.roster) as HeroId[]).filter((id) => id !== s.leader && heroJoined(rules.heroes, s, id) && !heroBusy(s, id));
  const worth = (id: HeroId, t: TroopType): number => {
    const a = commanderFor(rules, s, id).attributes;
    return (a.lakas + a.liksi + a.tatag + a.talino) * (ownTroops(rules, id) === t ? 1.2 : 1);
  };
  const pairs = kinds.flatMap((t) => free.map((id) => ({ t, id, n: worth(id, t) }))).sort((a, b) => b.n - a.n);
  const out: Record<TroopType, HeroId | null> = { bantay: null, talim: null, mamamana: null, sagwan: null };
  for (const { t, id } of pairs) if (!out[t] && !Object.values(out).includes(id)) out[t] = id;
  return { ...s, squads: out };
}
