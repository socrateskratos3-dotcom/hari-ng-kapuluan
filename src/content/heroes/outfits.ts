// Data definitions only (no logic). Names are in ui/outfit-text.ts, pictures in ui/art.ts.
import type { HeroId } from './roster';

/** What earns an outfit. Each, once reached, stays reached. */
export type OutfitNeed = { readonly kind: 'level' | 'weapon' | 'friends' | 'stage' | 'hard' | 'floor' | 'stars'; readonly value: number };
export type OutfitRules = Readonly<Partial<Record<HeroId, OutfitNeed>>>;
/** PROVISIONAL - NOT CANON: who has a second outfit, and how it is earned. It changes the picture only, never strength. */
export const OUTFIT_RULES: OutfitRules = {
  bagwis: { kind: 'level', value: 20 },
  lapuLapu: { kind: 'weapon', value: 3 },
  marikit: { kind: 'friends', value: 3 },
  habagat: { kind: 'stage', value: 10 },
  gabriela: { kind: 'hard', value: 3 },
  labaw: { kind: 'floor', value: 20 },
  alon: { kind: 'level', value: 15 },
  aliguyon: { kind: 'friends', value: 5 },
  tambuli: { kind: 'weapon', value: 4 },
  urduja: { kind: 'stage', value: 20 },
  kudarat: { kind: 'hard', value: 6 },
  bantugan: { kind: 'stars', value: 3 },
};
