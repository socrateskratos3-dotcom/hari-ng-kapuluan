// Data definitions only (no logic). Names are in ui/outfit-text.ts, pictures in ui/art.ts.
import type { HeroId } from './roster';

/** What earns an outfit. Each, once reached, stays reached. */
export type OutfitNeed = { readonly kind: 'level' | 'weapon' | 'friends' | 'stage' | 'hard' | 'floor'; readonly value: number };
export type OutfitRules = Readonly<Partial<Record<HeroId, OutfitNeed>>>;
/** PROVISIONAL - NOT CANON: who has a second outfit, and how it is earned. It changes the picture only, never strength. */
export const OUTFIT_RULES: OutfitRules = {
  bagwis: { kind: 'level', value: 20 },
  lapuLapu: { kind: 'weapon', value: 3 },
  marikit: { kind: 'friends', value: 3 },
  habagat: { kind: 'stage', value: 10 },
  gabriela: { kind: 'hard', value: 3 },
  labaw: { kind: 'floor', value: 20 },
};
