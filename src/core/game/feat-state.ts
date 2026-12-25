import type { FeatId } from '../../content/game/feats';

/** What no other part of the kingdom remembers: every battle ever won and every ship ever welcomed home, and the rewards already taken. */
export interface FeatState { readonly wins: number; readonly voyages: number; readonly claimed: readonly FeatId[] }
export const NEW_FEATS: FeatState = { wins: 0, voyages: 0, claimed: [] };
