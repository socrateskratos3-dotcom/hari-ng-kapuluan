import type { JourneyId, JourneyOption } from '../../content/court/heir-deeds';
import type { Aptitude } from '../../content/court/heirs';
import type { GameRules } from '../../content/game/types';
import { skirmish } from '../battle/api';
import { allocateByMix } from '../battle/casualties';
import type { SideSetup } from '../battle/types';
import { trySpend } from '../economy/rates';
import { checkTroops, settleBattle, troopSide, type BattleOrder, type BattleReport } from './army';
import { APTITUDES, aptitude, heirStage, setTutor } from './heirs';
import { countMission } from './missions';
import { grant } from './reward';
import { NO_SQUADS, earn, shortfall, type GameState, type Heir, type Outcome, type Refusal } from './state';
import { titleOf } from './heir-title';
import { countWin } from './week';

const NO_HEIR: Refusal = { ok: false, code: 'NO_HEIR' };
const TOO_YOUNG: Refusal = { ok: false, code: 'TOO_YOUNG' };
const AWAY: Refusal = { ok: false, code: 'HEIR_AWAY' };
const change = <S extends GameState>(s: S, i: number, c: Partial<Heir>): S => ({ ...s, heirs: s.heirs.map((h, j) => (j === i ? { ...h, ...c } : h)) });
const known = (s: GameState, i: number): Heir | null => (s.heirs[i]?.name ? s.heirs[i] : null);

/** The aptitude the heir is best at; it gives the title its name. */
export const bestAptitude = (rules: GameRules, h: Heir, now: number): Aptitude =>
  APTITUDES.reduce((a, b) => (aptitude(rules, h, b, now) > aptitude(rules, h, a, now) ? b : a));

/** What happens on this journey. Brothers and sisters do not live the same story in the same order. */
export const journeyStory = (rules: GameRules, s: GameState, i: number, to: JourneyId): number => ((s.heirs[i]?.journeys ?? 0) + i) % rules.deeds.journeys[to].stories.length;

/** Lessons end when the heir leaves. A role is kept. */
export function sendHeir<S extends GameState>(rules: GameRules, s: S, i: number, to: JourneyId, now: number): Outcome<S> {
  const h = known(s, i);
  if (!h || !Object.hasOwn(rules.deeds.journeys, to)) return NO_HEIR;
  const def = rules.deeds.journeys[to];
  const stage = heirStage(rules, h, now);
  if (stage !== 'adult' && stage !== def.from) return TOO_YOUNG;
  if (h.journey) return AWAY;
  const economy = trySpend(s.economy, def.cost);
  if (!economy) return { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing: shortfall(s.economy, def.cost) ?? {} };
  const free = h.tutor ? setTutor(rules, s, i, null, now) : { ok: true as const, state: s };
  return free.ok ? { ok: true, state: change({ ...free.state, economy }, i, { journey: { to, startUtcMs: now, endUtcMs: now + def.ms } }) } : free;
}

export interface Homecoming { readonly to: JourneyId; readonly story: number; readonly option: number; readonly aptitude: Aptitude; readonly renown: number; readonly gained: JourneyOption['gain']; readonly title: number; readonly newTitle: boolean }
/** The heir comes home and tells what they did. */
export function welcomeHeir<S extends GameState>(rules: GameRules, s: S, i: number, option: number, now: number): Outcome<S, { readonly home: Homecoming }> {
  const h = known(s, i);
  if (!h?.journey) return NO_HEIR;
  if (h.journey.endUtcMs > now) return AWAY;
  const { to } = h.journey;
  const story = journeyStory(rules, s, i, to);
  const o = rules.deeds.journeys[to].stories[story]?.[option];
  if (!o) return NO_HEIR;
  const { economy, credited } = earn(rules, s.economy, o.gain ?? {});
  const next = { ...h, journey: null, journeys: h.journeys + 1, renown: h.renown + o.renown, born: { ...h.born, [o.aptitude]: Math.min(100, h.born[o.aptitude] + 1) } };
  const title = titleOf(rules, next);
  return { ok: true, state: change({ ...s, economy }, i, next), home: { to, story, option, aptitude: o.aptitude, renown: o.renown, gained: o.gain && credited, title, newTitle: title > titleOf(rules, h) } };
}

/** SYS §23: the ruler never dies. The successor is named, may be changed, and helps to rule. */
export function nameSuccessor<S extends GameState>(rules: GameRules, s: S, i: number | null, now: number): Outcome<S> {
  if (i === null) return { ok: true, state: { ...s, successor: null } };
  const h = known(s, i);
  if (!h) return NO_HEIR;
  if (heirStage(rules, h, now) !== 'adult') return TOO_YOUNG;
  if (titleOf(rules, h) < 1) return { ok: false, code: 'NEEDS_TITLE', amount: rules.deeds.titles[0]! };
  return { ok: true, state: { ...s, successor: i } };
}

export interface BorderOrder extends BattleOrder { readonly heir: number }
export interface BorderResult { readonly n: number; readonly heir: number; readonly name: string; readonly renown: number; readonly title: number; readonly newTitle: boolean; readonly granted: ReturnType<typeof grant>['granted'] | null }

export const borderCap = (rules: GameRules, h: Heir, now: number): number => {
  const c = rules.deeds.border.cap;
  return Math.floor(c.base + c.perDigma * aptitude(rules, h, 'digma', now) + c.perTitle * titleOf(rules, h));
};
/** An heir leads with what they have learned, not with a hero's skills. */
export function borderSide(rules: GameRules, s: GameState, o: BorderOrder, now: number): SideSetup {
  const h = s.heirs[o.heir]!;
  const b = rules.deeds.border;
  const at = (a: Aptitude): number => aptitude(rules, h, a, now) * b.attribute + titleOf(rules, h) * b.perTitle;
  const [war, trade, rule] = [at('digma'), at('kalakalan'), at('pamamahala')];
  return troopSide(rules, s, o, { lakas: war, tatag: war, liksi: trade, talino: rule, pamumuno: (war + rule) / 2 });
}
export function borderEnemy(rules: GameRules, n: number): SideSetup {
  const b = rules.deeds.border;
  const e = rules.battle.enemy;
  const a = e.attributeBase + e.attributeStep * b.rise * (n - 1);
  const shapes = Object.keys(rules.battle.formations) as SideSetup['formation'][];
  return {
    troops: allocateByMix(Math.round(b.troops * b.growth ** (n - 1)), b.mixes[(n - 1) % b.mixes.length]!), commander: { lakas: a, tatag: a, liksi: a, talino: a, pamumuno: a },
    lieutenants: [], formation: shapes[(n - 1) % shapes.length]!, strength: 1 + e.strengthStep * b.rise * (n - 1), starving: false, passives: [],
  };
}
export const borderPrize = (rules: GameRules, n: number): Parameters<typeof grant>[2] => {
  const b = rules.deeds.border;
  return { resources: Object.fromEntries(Object.entries(b.resources).map(([k, [base, per]]) => [k, base + per * (n - 1)])), items: n % b.every === 0 ? b.items : {} };
};
export const restIn = (rules: GameRules, h: Heir, now: number): number => (h.lastBattleUtcMs === null ? 0 : Math.max(0, h.lastBattleUtcMs + rules.deeds.border.restMs - now));

export function checkBorder(rules: GameRules, s: GameState, o: BorderOrder, now: number): Refusal | undefined {
  const h = known(s, o.heir);
  if (!h) return NO_HEIR;
  if (heirStage(rules, h, now) !== 'adult') return TOO_YOUNG;
  if (h.journey) return AWAY;
  if (restIn(rules, h, now) > 0) return { ok: false, code: 'HEIR_RESTS' };
  if (o.stage !== s.border + 1 || o.stage > rules.deeds.border.top || o.ally) return { ok: false, code: 'STAGE_LOCKED' };
  return checkTroops(rules, s, o, borderCap(rules, h, now));
}
/** A real battle with real losses. The heir always comes home. */
export function fightBorder<G extends GameState>(rules: GameRules, s: G, o: BorderOrder, now: number): Outcome<G, { readonly report: BattleReport }> {
  const refused = checkBorder(rules, s, o, now);
  if (refused) return refused;
  const h = s.heirs[o.heir]!;
  const n = o.stage;
  const result = skirmish(rules.battle, borderSide(rules, s, o, now), borderEnemy(rules, n), 0, s.battleSeed);
  const after = settleBattle(rules, s, o, result, now, false, null);
  const won = result.winner === 'player';
  const paid = won ? grant(rules, after.state, borderPrize(rules, n)) : null;
  const renown = won ? rules.deeds.border.renown : 0;
  const next = { ...h, renown: h.renown + renown, lastBattleUtcMs: now };
  let state: G = paid ? countWin(countMission(rules, paid.state, 'win', 1)) : after.state;
  state = { ...change(state, o.heir, next), border: won ? n : s.border, battleSeed: (s.battleSeed + 0x9e3779b9) >>> 0 };
  const title = titleOf(rules, next);
  return { ok: true, state, report: {
    result, own: after.own, aid: null, leader: s.leader, squads: NO_SQUADS, reward: null, found: null, repeat: false, party: [],
    border: { n, heir: o.heir, name: h.name!, renown, title, newTitle: title > titleOf(rules, h), granted: paid?.granted ?? null },
  } };
}
