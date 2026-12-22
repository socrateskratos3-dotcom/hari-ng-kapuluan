// Data definitions only (no logic).
import type { GameBuildingId } from '../game/types';

export type HeroId = 'bagwis' | 'lapuLapu';
export type HeroClass = 'mandirigma' | 'mandaragat' | 'babaylan' | 'panday' | 'pantas';
export interface HeroDef {
  readonly heroClass: HeroClass;
  readonly rarity: 'karaniwan' | 'bihira' | 'dakila' | 'alamat';
  readonly level: number;
  /** Joins on the first win of this stage; 0 = from the start. */
  readonly joinsAfterStage: number;
}
export type PostBonus = 'palay' | 'kahoy' | 'bakal' | 'ginto' | 'dangal' | 'tahananTax' | 'trainingTime';
export interface HeroRules {
  readonly roster: Readonly<Record<HeroId, HeroDef>>;
  /** The fixed Release 1 commander (Decision 18C). */
  readonly commander: HeroId;
  /** Kingdom Level that opens each seat. */
  readonly seatsKL: readonly number[];
  readonly posts: Readonly<Partial<Record<GameBuildingId, { readonly affinity: HeroClass; readonly bonus: PostBonus }>>>;
  readonly rarityBase: Readonly<Record<HeroDef['rarity'], number>>;
  readonly perLevel: number;
  readonly affinityMult: number;
  readonly otherMult: number;
  readonly maxBonus: number;
  readonly freeMoveEveryMs: number;
  readonly moveDangal: number;
}

export const HERO_RULES: HeroRules = {
  roster: {
    bagwis: { heroClass: 'mandirigma', rarity: 'karaniwan', level: 1, joinsAfterStage: 0 }, // Bible §14 H01
    // PROVISIONAL - NOT CANON: class, rarity and joining. Takes the place of H02's free Stage 1 arrival (SYS §8).
    lapuLapu: { heroClass: 'mandirigma', rarity: 'bihira', level: 1, joinsAfterStage: 1 },
  },
  commander: 'bagwis',
  seatsKL: [2, 5, 8], // SYS §13
  // SYS §13. Left out: Pandayan (no crafting yet) and Kamalig (storage bonus). Tahanan improves the tax only.
  posts: {
    palayan: { affinity: 'babaylan', bonus: 'palay' },
    tahanan: { affinity: 'babaylan', bonus: 'tahananTax' },
    kahuyan: { affinity: 'mandaragat', bonus: 'kahoy' },
    pantalan: { affinity: 'mandaragat', bonus: 'ginto' },
    minahan: { affinity: 'panday', bonus: 'bakal' },
    sanayan: { affinity: 'mandirigma', bonus: 'trainingTime' },
    bulwagan: { affinity: 'pantas', bonus: 'dangal' },
  },
  rarityBase: { karaniwan: 0.03, bihira: 0.05, dakila: 0.08, alamat: 0.12 }, // SYS §9
  perLevel: 0.0005, affinityMult: 1.5, otherMult: 0.5, maxBonus: 0.3, // SYS §13
  freeMoveEveryMs: 24 * 3_600_000, moveDangal: 20, // SYS §13
};
