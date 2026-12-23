// Data definitions only (no logic). Words are in ui/marriage-text.ts.
import type { ProductionBonuses } from '../economy/bonuses';
import type { ResourceId } from '../economy/types';
import type { Aptitude } from './heirs';

export interface MarriageRules {
  /** An heir says yes to someone at least this good at what the heir admires. The server uses the same number. */
  readonly admires: number;
  /** What the family gains from someone who is best at this. */
  readonly bonus: Readonly<Record<Aptitude, Partial<ProductionBonuses>>>;
  /** Wedding presents, once. */
  readonly gift: Partial<Readonly<Record<ResourceId, number>>>;
}
/** PROVISIONAL - NOT CANON: everything here. */
export const MARRIAGE_RULES: MarriageRules = {
  admires: 55,
  bonus: { pamamahala: { palay: 0.04, kahoy: 0.04 }, digma: { bakal: 0.04, dangal: 0.04 }, kalakalan: { ginto: 0.04, tahananTax: 0.04 } },
  gift: { ginto: 300, palay: 300, dangal: 50 },
};
