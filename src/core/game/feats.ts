import type { FeatId, FeatKind } from '../../content/game/feats';
import type { HeroId } from '../../content/heroes/roster';
import type { GameBuildingId, GameRules } from '../../content/game/types';
import { titleOf } from './heir-title';
import { heroLevel } from './hero-level';
import { isleIds, isleWhole } from './isles';
import { heroJoined } from './posts';
import { addGranted, grant, type Granted } from './reward';
import { addRulerXp } from './ruler';
import { buildingLevel, kingdomLevel, type GameState, type Outcome } from './state';
import { isFriend, townIds } from './visits';

const most = (list: readonly number[]): number => Math.max(0, ...list);
const sum = (list: readonly number[]): number => list.reduce((a, b) => a + b, 0);
const count: Readonly<Record<FeatKind, (rules: GameRules, s: GameState) => number>> = {
  kingdom: (_, s) => kingdomLevel(s),
  standing: (rules, s) => places(rules, s).filter((l) => l > 0).length,
  levels: (rules, s) => sum(places(rules, s)),
  judged: (_, s) => s.court.judged,
  stages: (_, s) => s.stageStars.filter((x) => x > 0).length,
  wins: (_, s) => s.feats.wins,
  stars: (_, s) => sum(s.stageStars),
  floor: (_, s) => s.challenge.floor,
  heroes: (rules, s) => own(rules, s).length,
  heroLevel: (rules, s) => most(own(rules, s).map((h) => heroLevel(rules, s, h))),
  heroStar: (rules, s) => most(own(rules, s).map((h) => s.heroStars[h])),
  weapon: (rules, s) => most(own(rules, s).map((h) => s.weapons[h])),
  gear: (_, s) => most(s.gear.items.map((i) => i.level)),
  voyages: (_, s) => s.feats.voyages,
  ships: (_, s) => s.sea.ships.length,
  isles: (rules, s) => isleIds(rules).filter((i) => isleWhole(rules, s, i)).length,
  // A pact stays, even when Ugnayan falls again.
  pacts: (_, s) => Object.values(s.ties).filter((t) => t.pact).length,
  friends: (rules, s) => townIds(rules).filter((t) => isFriend(rules, s, t)).length,
  requests: (_, s) => sum(Object.values(s.ties).map((t) => t.answered)),
  consorts: (_, s) => Object.values(s.consorts).filter((c) => c.status === 'consort').length,
  heirs: (_, s) => s.heirs.length,
  heirTitle: (rules, s) => most(s.heirs.map((h) => titleOf(rules, h))),
};
const places = (rules: GameRules, s: GameState): number[] => (Object.keys(rules.buildings) as GameBuildingId[]).map((b) => buildingLevel(s, b));
const own = (rules: GameRules, s: GameState): HeroId[] => (Object.keys(rules.heroes.roster) as HeroId[]).filter((h) => heroJoined(rules.heroes, s, h));

export const featIds = (rules: GameRules): FeatId[] => Object.keys(rules.feats.all) as FeatId[];
export const featProgress = (rules: GameRules, s: GameState, id: FeatId): number => Math.min(rules.feats.all[id].target, count[rules.feats.all[id].kind](rules, s));
export const featReady = (rules: GameRules, s: GameState, id: FeatId): boolean =>
  !s.feats.claimed.includes(id) && featProgress(rules, s, id) >= rules.feats.all[id].target;

/** SYS §26: the rewards of these achievements, once each, with Ruler XP. Those that are not ready are passed over. */
export function claimFeats<S extends GameState>(rules: GameRules, s: S, ids: readonly FeatId[]): Outcome<S, { readonly granted: Granted; readonly count: number }> {
  let state = s;
  let granted: Granted | null = null;
  for (const id of ids) {
    if (!Object.hasOwn(rules.feats.all, id) || !featReady(rules, state, id)) continue;
    const r = grant(rules, state, rules.feats.all[id].reward);
    granted = addGranted(granted, r.granted);
    state = addRulerXp({ ...r.state, feats: { ...state.feats, claimed: [...state.feats.claimed, id] } }, rules.feats.xp);
  }
  return granted ? { ok: true, state, granted, count: state.feats.claimed.length - s.feats.claimed.length } : { ok: false, code: 'NOT_READY' };
}
