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
  lagud: { kind: 'level', value: 12 },
  agum: { kind: 'stage', value: 8 },
  salihah: { kind: 'friends', value: 4 },
  anwar: { kind: 'level', value: 18 },
  taray: { kind: 'weapon', value: 3 },
  naimas: { kind: 'friends', value: 7 },
  sulayman: { kind: 'stage', value: 15 },
  lamang: { kind: 'level', value: 25 },
  humabon: { kind: 'floor', value: 10 },
  salamat: { kind: 'floor', value: 15 },
  lakandula: { kind: 'friends', value: 6 },
  sumuroy: { kind: 'stage', value: 22 },
  diego: { kind: 'hard', value: 8 },
  dagohoy: { kind: 'hard', value: 10 },
  bernardo: { kind: 'weapon', value: 5 },
  handyong: { kind: 'stage', value: 25 },
  humadapnon: { kind: 'floor', value: 30 },
  nurjana: { kind: 'stars', value: 4 },
  sikatuna: { kind: 'friends', value: 5 },
  kalangitan: { kind: 'floor', value: 25 },
  palaris: { kind: 'hard', value: 12 },
  tuwaang: { kind: 'stars', value: 3 },
  agyu: { kind: 'stage', value: 28 },
  kuyag: { kind: 'level', value: 16 },
};
