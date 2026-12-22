// Data definitions only (no logic).
import type { ChestReward } from './missions';

export type AniGoodId = 'aralMedium' | 'husay' | 'aralLarge' | 'panawagan' | 'banner';
export interface FestivalRules {
  /** It fills one week in this many: the weeks whose number leaves `offset` when divided. */
  readonly everyWeeks: number; readonly offset: number;
  readonly marks: { readonly palayEach: number; readonly palayPerDay: number; readonly hatol: number; readonly gift: number };
  /** Marks earned before the decree can be proclaimed, and what it adds to Palay. */
  readonly decreeAt: number; readonly decreeBonus: number;
  /** `reward` null = the banner. */
  readonly shop: Readonly<Record<AniGoodId, { readonly price: number; readonly limit: number; readonly reward: ChestReward | null }>>;
  /** Ginto for each mark left at the end. */
  readonly gintoEach: number;
}
const item = (items: ChestReward['items']): ChestReward => ({ resources: {}, items });

/** Pista ng Ani, SYS §25: marks from Palay, Hatol and gifts; decree +25%; Aral, Husay, 5 tokens, a banner; 1 mark = 1 Ginto at the end. PROVISIONAL - NOT CANON: when it comes, its amounts and its prices. */
export const FESTIVAL_RULES: FestivalRules = {
  everyWeeks: 4, offset: 1,
  marks: { palayEach: 100, palayPerDay: 40, hatol: 10, gift: 10 }, decreeAt: 50, decreeBonus: 0.25,
  shop: {
    aralMedium: { price: 20, limit: 5, reward: item({ aralMedium: 1 }) }, husay: { price: 25, limit: 5, reward: item({ husay: 1 }) }, aralLarge: { price: 60, limit: 2, reward: item({ aralLarge: 1 }) },
    panawagan: { price: 40, limit: 5, reward: item({ panawagan: 1 }) }, banner: { price: 150, limit: 1, reward: null },
  },
  gintoEach: 1,
};
