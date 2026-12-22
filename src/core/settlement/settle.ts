import type { EconomyRules, ResourceId } from '../../content/economy/types';
import type { EconomyState, ProductionBonuses } from '../economy/types';
import {
  assertValidEconomyState, consumptionPerHour, dangalCap, populationCap,
  productionPerHour, storageCap,
} from '../economy/rates';
import { MS_PER_HOUR } from '../time/time';

export interface SettleInput {
  readonly state: EconomyState;
  readonly rules: EconomyRules;
  readonly bonuses: ProductionBonuses;
  /** Persisted sub-step remainder, integer in [0, stepMs). */
  readonly remainderMs: number;
  /** Real elapsed time since the last settlement. */
  readonly elapsedMs: number;
  /** Credited window = min(elapsed, offline cap); online time is fully credited. */
  readonly creditedMs: number;
}

export interface SettleResult {
  readonly state: EconomyState;
  readonly remainderMs: number;
  /** Number of full economy steps applied. */
  readonly economySteps: number;
  /** Palay harvested, before food is eaten and without what storage could not hold (SYS §24). */
  readonly palayProduced: number;
}

interface Ctx {
  readonly rules: EconomyRules;
  readonly bonuses: ProductionBonuses;
  readonly popCap: number;
  readonly cap: Readonly<Record<ResourceId, number>>;
}

const snap = (v: number, eps: number): number => (v <= eps ? 0 : v);

/** Full economy step: production first, then consumption as one net amount (Decision 14 §13.1 B). */
function economyStep(s: EconomyState, dtHours: number, c: Ctx): EconomyState {
  const { rules } = c;
  const p = productionPerHour(rules, s, c.bonuses);
  const cons = consumptionPerHour(rules, s);
  const res: Record<ResourceId, number> = { ...s.resources };
  for (const k of ['kahoy', 'bakal', 'ginto', 'dangal'] as const) {
    // Future accumulation stops at the cap (SYS §4); existing stock above the cap is never reduced.
    res[k] = Math.max(res[k], Math.min(c.cap[k], res[k] + p[k] * dtHours));
  }
  const net = res.palay + (p.palay - cons) * dtHours;
  // Ceiling is the cap, or the current stock if already above it: consumption may lower it, nothing raises it.
  const palay = snap(Math.min(Math.max(c.cap.palay, s.resources.palay), net), rules.epsilon);
  res.palay = palay;
  const starving = palay === 0 && p.palay < cons;
  let population = s.population;
  if (starving) {
    // Compounded, prorated, floor (never raises population that is already below the floor).
    population = population <= rules.populationFloor
      ? population
      : Math.max(rules.populationFloor, population * rules.starvationDeclinePerHour ** dtHours);
  } else if (palay > 0 && population < c.popCap) {
    population = Math.min(c.popCap, population + growth(rules, population, dtHours));
  }
  return { ...s, resources: res, population, starving };
}

const growth = (rules: EconomyRules, pop: number, dtHours: number): number =>
  Math.max(rules.growthMinPerHour, rules.growthRatePerHour * pop) * dtHours;

/** Real-time growth after the credited window; Palay is unchanged (production and food are paused). */
function growthOnlyStep(s: EconomyState, dtHours: number, c: Ctx): EconomyState {
  if (s.resources.palay > 0 && s.population < c.popCap) {
    return { ...s, population: Math.min(c.popCap, s.population + growth(c.rules, s.population, dtHours)) };
  }
  return s;
}

/**
 * Deterministic settlement shared by online and offline time (Decision 14 §13.1 A, Decision 12 §13.1).
 */
export function settle(input: SettleInput): SettleResult {
  const { rules, remainderMs, elapsedMs, creditedMs } = input;
  const ints = [remainderMs, elapsedMs, creditedMs];
  if (!ints.every(Number.isInteger) || remainderMs < 0 || remainderMs >= rules.stepMs ||
      elapsedMs < 0 || creditedMs < 0 || creditedMs > elapsedMs) {
    throw new RangeError('Invalid settlement time inputs');
  }
  assertValidEconomyState(input.state);
  const b = input.state.buildings;
  const sc = storageCap(rules, b.kamalig);
  const ctx: Ctx = {
    rules, bonuses: input.bonuses, popCap: populationCap(rules, input.state),
    cap: { palay: sc, kahoy: sc, bakal: sc, ginto: sc, dangal: dangalCap(rules, b.bulwagan) },
  };
  const total = remainderMs + creditedMs;
  const steps = Math.floor(total / rules.stepMs);
  const dt = rules.stepMs / MS_PER_HOUR;
  let s = input.state;
  let palayProduced = 0;
  for (let i = 0; i < steps; i++) {
    const made = productionPerHour(rules, s, ctx.bonuses).palay * dt;
    const net = s.resources.palay + made - consumptionPerHour(rules, s) * dt;
    palayProduced += Math.max(0, made - Math.max(0, net - Math.max(ctx.cap.palay, s.resources.palay)));
    s = economyStep(s, dt, ctx);
  }

  const tailMs = elapsedMs - creditedMs;
  const tailSteps = Math.floor(tailMs / rules.stepMs);
  for (let i = 0; i < tailSteps; i++) s = growthOnlyStep(s, dt, ctx);
  const tailRest = tailMs - tailSteps * rules.stepMs;
  if (tailRest > 0) s = growthOnlyStep(s, tailRest / MS_PER_HOUR, ctx);

  return { state: s, remainderMs: total - steps * rules.stepMs, economySteps: steps, palayProduced };
}
