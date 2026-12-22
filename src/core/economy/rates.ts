import type { EconomyRules, ResourceId } from '../../content/economy/types';
import type { EconomyState, ProductionBonuses } from './types';
import { MS_PER_HOUR } from '../time/time';

export function assertValidEconomyState(s: EconomyState): void {
  const bad = (m: string): never => { throw new RangeError(`Invalid economy state: ${m}`); };
  for (const [k, v] of Object.entries(s.resources)) if (!Number.isFinite(v) || v < 0) bad(`resource ${k}`);
  if (!Number.isFinite(s.population) || s.population <= 0) bad('population');
  if (!Number.isFinite(s.troops) || s.troops < 0) bad('troops');
  for (const [k, v] of Object.entries(s.buildings)) if (!Number.isInteger(v) || v < 0 || v > 10) bad(`building ${k}`);
  // SYS §5: Bahay-Hari and Tahanan are pre-built, so level >= 1 always.
  if (s.buildings.bahayHari < 1 || s.buildings.tahanan < 1) bad('Bahay-Hari/Tahanan must be level >= 1');
}

const lvl = (rules: EconomyRules, level: number): number =>
  level <= 0 ? 0 : rules.levelGrowth ** (level - 1);
const bonusFactor = (rules: EconomyRules, b: number): number =>
  1 + Math.min(rules.maxBonus, Math.max(0, b));

/** Production per hour at the given population (population only matters for the Tahanan tax). */
export function productionPerHour(
  rules: EconomyRules, s: EconomyState, bonuses: ProductionBonuses,
): Record<ResourceId, number> {
  const b = s.buildings;
  const base = rules.baseProductionPerHour;
  const tax = rules.tahananTaxPerPop * s.population * bonusFactor(rules, bonuses.tahananTax);
  return {
    palay: base.palay * lvl(rules, b.palayan) * bonusFactor(rules, bonuses.palay),
    kahoy: base.kahoy * lvl(rules, b.kahuyan) * bonusFactor(rules, bonuses.kahoy),
    bakal: base.bakal * lvl(rules, b.minahan) * bonusFactor(rules, bonuses.bakal),
    ginto: base.ginto * lvl(rules, b.pantalan) * bonusFactor(rules, bonuses.ginto) + tax,
    dangal: base.dangal * lvl(rules, b.bulwagan) * bonusFactor(rules, bonuses.dangal),
  };
}

export function consumptionPerHour(rules: EconomyRules, s: EconomyState): number {
  return rules.foodPerPopPerHour * s.population + rules.foodPerTroopPerHour * s.troops;
}

export function populationCap(rules: EconomyRules, s: EconomyState): number {
  return (
    rules.hariHousingBase + rules.hariHousingPerLevel * s.buildings.bahayHari +
    rules.tahananHousingBase * rules.tahananHousingGrowth ** (s.buildings.tahanan - 1)
  );
}

/**
 * Palay/Kahoy/Bakal/Ginto cap: base + KamaligBonus. With no Kamalig (level 0) the bonus is 0, so the cap
 * is the base 1,500 (approved: DECISION_22_KAMALIG_L0_STORAGE_CAP.md).
 */
export function storageCap(rules: EconomyRules, kamaligLevel: number): number {
  if (kamaligLevel < 1) return rules.storageBase;
  return rules.storageBase + rules.kamaligBonusBase * rules.kamaligGrowth ** (kamaligLevel - 1);
}

export function dangalCap(rules: EconomyRules, bulwaganLevel: number): number {
  return rules.dangalCapBase + rules.dangalCapPerBulwaganLevel * bulwaganLevel;
}

/** Defined for every Kamalig level, including 0 (8 h). */
export function offlineCapMs(rules: EconomyRules, kamaligLevel: number): number {
  return (rules.offlineCapBaseHours + rules.offlineCapHoursPerKamaligLevel * kamaligLevel) * MS_PER_HOUR;
}

/** Single starvation combat modifier (Decision 14 §13.1 E): never stacked, no 0.81. */
export function starvationCombatModifier(rules: EconomyRules, s: EconomyState): number {
  return s.starving ? rules.starvationCombatModifier : 1;
}

/** Atomic all-or-nothing spend (SYS §27 transactions). Returns undefined if any resource is short. */
export function trySpend(
  s: EconomyState, cost: Partial<Readonly<Record<ResourceId, number>>>,
): EconomyState | undefined {
  const next = { ...s.resources };
  for (const [k, amount] of Object.entries(cost) as [ResourceId, number][]) {
    if (!Number.isFinite(amount) || amount < 0) throw new RangeError(`Invalid cost for ${k}`);
    if (next[k] < amount) return undefined;
    next[k] -= amount;
  }
  return { ...s, resources: next };
}
