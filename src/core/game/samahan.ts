import type { GiantId } from '../../content/game/samahan';
import type { GameRules } from '../../content/game/types';
import { NO_TROOPS, addTroops } from './state';
import { skirmish, type SideSetup } from '../battle';
import type { ArenaArmy } from './arena';
import type { BattleReport, GiantReport } from './army';
import { upgradeTimeMs } from './buildings';
import { addGranted, grant, type Granted } from './reward';
import { NO_SQUADS, type GameState, type GiantClaim, type Outcome } from './state';

/** Alliances of players. The server keeps them; the game only writes down what they bring. */
export function giantSide(rules: GameRules, id: GiantId): SideSetup {
  const g = rules.samahan.giant;
  const a = g.attributes;
  return {
    troops: { ...NO_TROOPS, bantay: g.body }, commander: { lakas: a, tatag: a, liksi: a, talino: a, pamumuno: a }, lieutenants: [], formation: 'hanay',
    strength: g.strength, starving: false, passives: [], hpBonus: g.hpBonus, active: { id: g.skills[id], level: 1, rarityScale: 1 },
  };
}
/** Sends an army against the giant. All the damage counts, and everyone goes home unhurt. */
export function strikeGiant(rules: GameRules, side: SideSetup, army: ArenaArmy, giant: Omit<GiantReport, 'damage'>, seed: number): BattleReport {
  const result = skirmish(rules.battle, side, giantSide(rules, giant.id), 0, seed);
  const damage = result.events.reduce((n, e) => n + (e.type === 'attack' && e.side === 'player' ? Math.round(e.damage) : 0), 0);
  return {
    result, own: { sent: army.troops, standing: addTroops(army.troops, result.player.lost, -1), wounded: NO_TROOPS, dead: NO_TROOPS },
    aid: null, leader: army.leader, squads: army.squads ?? NO_SQUADS, reward: null, found: null, repeat: false, party: [], giant: { ...giant, damage },
  };
}

/** Members took over part of the work on the building begun at `key`. Counts each of them once. */
export function helpBuild<S extends GameState>(rules: GameRules, s: S, key: number, helps: number, now: number): Outcome<S, { readonly savedMs: number }> {
  const b = s.builder;
  const { max, each } = rules.samahan.help;
  const n = Math.min(max, Math.floor(helps));
  if (!b || b.startUtcMs !== key || !(n > (b.helped ?? 0))) return { ok: false, code: 'NOT_READY' };
  const cut = Math.floor(upgradeTimeMs(rules, b.building, b.toLevel) * each) * (n - (b.helped ?? 0));
  const endUtcMs = Math.max(Math.min(now, b.endUtcMs), b.endUtcMs - cut);
  return { ok: true, state: { ...s, builder: { ...b, endUtcMs, helped: n } }, savedMs: b.endUtcMs - endUtcMs };
}

const KEPT = 4;
export const giantTaken = (s: GameState, week: number): number => s.giants?.find((g) => g.week === week)?.tiers ?? 0;
/** Takes every reward the samahan has earned from that week's giant and the player has not taken yet. */
export function takeGiant<S extends GameState>(rules: GameRules, s: S, week: number, level: number, tiers: number): Outcome<S, { readonly granted: Granted }> {
  const { rewards, perLevel, top } = rules.samahan.giant;
  const had = giantTaken(s, week);
  const n = Math.min(rewards.length, Math.floor(tiers));
  if (!Number.isSafeInteger(week) || !(n > had) || (s.giants ?? []).some((g) => g.week >= week + KEPT)) return { ok: false, code: 'NOT_READY' };
  const by = 1 + perLevel * (Math.min(top, Math.max(1, Math.floor(level))) - 1);
  let state = s;
  let granted: Granted | null = null;
  for (const r of rewards.slice(had, n)) {
    const got = grant(rules, state, { resources: Object.fromEntries(Object.entries(r.resources).map(([k, v]) => [k, Math.round(v * by)])), items: r.items });
    state = got.state;
    granted = addGranted(granted, got.granted);
  }
  const giants: GiantClaim[] = [...(s.giants ?? []).filter((g) => g.week !== week), { week, tiers: n }].sort((a, b) => a.week - b.week).slice(-KEPT);
  return { ok: true, state: { ...state, giants }, granted: granted! };
}
export const isGiants = (rules: GameRules, x: unknown): x is readonly GiantClaim[] => Array.isArray(x) && x.length <= KEPT &&
  x.every((g: Partial<GiantClaim> | null, i) => typeof g === 'object' && g !== null && Number.isSafeInteger(g.week) && Number.isInteger(g.tiers) && g.tiers! > 0 && g.tiers! <= rules.samahan.giant.rewards.length && (i === 0 || (x[i - 1] as GiantClaim).week < g.week!));
