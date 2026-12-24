import type { TroopCounts } from '../../content/battle/types';
import type { GameBuildingId, GameRules } from '../../content/game/types';
import {
  NO_TROOPS, addTroops, arrivePetitions, completeTraining, buildOrders, completeUpgrade, countGrain, countMission, offlineCapMs, recoverWounded, resolveElapsed, settle, welcomeHeirs,
  type ProductionBonuses,
} from '../../core/index';
import type { SaveDocument } from '../save-document';

export interface SettleKingdomResult {
  readonly document: SaveDocument;
  readonly elapsedMs: number;
  readonly creditedMs: number;
  readonly clockWentBackwards: boolean;
  readonly built: readonly { readonly building: GameBuildingId; readonly level: number }[];
  readonly trained: TroopCounts | null;
  readonly healed: TroopCounts;
  /** Petitioners who arrived. */
  readonly petitions: number;
}

/** Next queue completion after `from` and not after `to`; overdue ones count as `from`. */
function nextEventAt(d: SaveDocument, from: number, to: number): number | undefined {
  const times = d.army.wounded.map((w) => w.readyUtcMs);
  times.push(...buildOrders(d).map((o) => o.endUtcMs));
  if (d.training) times.push(d.training.endUtcMs);
  const due = times.filter((t) => t <= to);
  return due.length > 0 ? Math.max(from, Math.min(...due)) : undefined;
}

/**
 * Advances the whole kingdom to `nowUtcMs` (Decisions 12, 14; SYS §27). Time is cut at every queue completion, so a
 * building only produces, and trained troops only eat, from the moment they are ready. The offline credit limit
 * (Kamalig level at departure) covers the first part of the absence; queues always run in real time.
 * Backward clock: zero credit, flag set, `lastSavedUtcMs` is never lowered.
 */
export function settleKingdom(
  doc: SaveDocument, nowUtcMs: number, rules: GameRules, bonuses: ProductionBonuses,
): SettleKingdomResult {
  const { elapsedMs, clockWentBackwards } = resolveElapsed(doc.lastSavedUtcMs, nowUtcMs);
  const none = { built: [], trained: null, healed: NO_TROOPS, petitions: 0 };
  if (clockWentBackwards) {
    return { document: { ...doc, clockChangeFlag: true }, elapsedMs: 0, creditedMs: 0, clockWentBackwards: true, ...none };
  }
  const creditedMs = Math.min(elapsedMs, Math.floor(offlineCapMs(rules.economy, doc.economy.buildings.kamalig)));
  let d = doc;
  let t = doc.lastSavedUtcMs;
  let credit = creditedMs;
  let palay = 0;
  const built: SettleKingdomResult['built'][number][] = [];
  let trained: TroopCounts | null = null;
  let healed: TroopCounts = NO_TROOPS;
  const passTo = (end: number): void => {
    const c = Math.min(credit, end - t);
    const r = settle({
      state: d.economy, rules: rules.economy, bonuses, remainderMs: d.settleRemainderMs, elapsedMs: end - t, creditedMs: c,
    });
    palay += r.palayProduced;
    d = { ...d, economy: r.state, settleRemainderMs: r.remainderMs };
    credit -= c;
    t = end;
  };
  for (let at = nextEventAt(d, t, nowUtcMs); at !== undefined; at = nextEventAt(d, t, nowUtcMs)) {
    passTo(at);
    for (const o of buildOrders(d).filter((x) => x.endUtcMs <= at)) {
      built.push({ building: o.building, level: o.toLevel });
      d = welcomeHeirs(rules, arrivePetitions(rules, completeUpgrade(rules, d, o), at), at);
    }
    if (d.training && d.training.endUtcMs <= at) {
      trained = d.training.troops;
      d = completeTraining(d);
    }
    const r = recoverWounded(d, at);
    d = r.state;
    healed = addTroops(healed, r.healed);
  }
  passTo(nowUtcMs);
  d = welcomeHeirs(rules, arrivePetitions(rules, d, nowUtcMs), nowUtcMs);
  return {
    document: { ...countGrain(rules, countMission(rules, d, 'collect', palay), palay), lastSavedUtcMs: nowUtcMs }, elapsedMs, creditedMs, clockWentBackwards: false, built, trained, healed,
    petitions: d.court.waiting - doc.court.waiting,
  };
}
