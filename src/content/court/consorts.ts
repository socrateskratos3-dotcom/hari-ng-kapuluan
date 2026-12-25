// Data definitions only (no logic). Words are in ui/consort-text.ts, in the same order.
import type { ProductionBonuses } from '../economy/bonuses';

export interface TalkChoice {
  readonly trust: number;
  /** The next exchange, or null when the meeting ends here. */
  readonly next: number | null;
  /** Ends the last scene: what the king asks. `leave` asks nothing and keeps the scene open. */
  readonly ask?: 'consort' | 'friend' | 'leave';
}
export interface Scene {
  readonly id: string;
  readonly needs?: { readonly stage?: number; readonly judged?: number; readonly trust?: number };
  readonly exchanges: readonly (readonly TalkChoice[])[];
}
export interface ConsortDef {
  readonly age: number;
  /** Comes to court on the first win of this stage; 0 = from the start. */
  readonly arrivesAfterStage: number;
  /** Met on walks through town instead: out in the streets once the king has this many friends there. After all her talks (trust for each answer) she comes to court. */
  readonly town?: { readonly friends: number; readonly talks: readonly (readonly number[])[] };
  readonly scenes: readonly Scene[];
  /** She accepts the proposal only at this trust. */
  readonly acceptsAt: number;
  readonly bonus: Partial<ProductionBonuses>;
}
export type ConsortId = 'hiyas' | 'ligaya' | 'mayumi' | 'sinag' | 'himig' | 'sidlak' | 'marilag' | 'luningning';
export interface ConsortRules {
  readonly people: Readonly<Record<ConsortId, ConsortDef>>;
  readonly meetEveryMs: number;
  readonly maxTrust: number;
  readonly meal: { readonly palay: number; readonly trust: number };
}

const c = (trust: number, next: number | null = null): TalkChoice => ({ trust, next });

/** PROVISIONAL - NOT CANON: every number here except the +5% specialty bonus (SYS §23). */
export const CONSORT_RULES: ConsortRules = {
  meetEveryMs: 12 * 3_600_000, maxTrust: 100, meal: { palay: 40, trust: 4 },
  people: {
    hiyas: {
      age: 30, arrivesAfterStage: 0, acceptsAt: 50, bonus: { ginto: 0.05, tahananTax: 0.05 },
      scenes: [
        { id: 'arrival', exchanges: [[c(2, 1), c(4, 2)], [c(2, 3), c(3, 4)], [c(3, 5), c(3, 4)], [c(2)], [c(3)], [c(2)]] },
        { id: 'river', needs: { stage: 2 }, exchanges: [[c(4, 1), c(1, 1)], [c(4), c(1), c(3)]] },
        { id: 'hall', needs: { judged: 3 }, exchanges: [[c(2, 1), c(4, 1)], [c(3), c(4), c(-2)]] },
        { id: 'pearl', needs: { trust: 12 }, exchanges: [[c(4, 1), c(2, 1)], [c(3), c(3), c(-1)]] },
        { id: 'brothers', needs: { trust: 20 }, exchanges: [[c(5, 1), c(0, 2)], [c(4), c(2)], [c(4, 1), c(1)]] },
        { id: 'tide', needs: { trust: 35 }, exchanges: [[{ ...c(0), ask: 'consort' }, { ...c(2), ask: 'friend' }, { ...c(3), ask: 'leave' }]] },
      ],
    },
    // Dagat-Pulo League, whose specialty is Kahoy (Bible §6).
    mayumi: {
      age: 29, arrivesAfterStage: 6, acceptsAt: 50, bonus: { kahoy: 0.05 },
      scenes: [
        { id: 'plank', exchanges: [[c(4, 1), c(2, 2)], [c(2, 3), c(3, 4)], [c(2, 3), c(3, 5)], [c(3)], [c(2)], [c(3)]] },
        { id: 'keel', exchanges: [[c(4, 1), c(2, 1)], [c(3), c(4), c(1)]] },
        { id: 'race', needs: { stage: 7 }, exchanges: [[c(4, 1), c(3, 1)], [c(4), c(-1), c(3)]] },
        { id: 'father', needs: { trust: 14 }, exchanges: [[c(4, 1), c(1, 1)], [c(3), c(4), c(-1)]] },
        { id: 'wind', needs: { trust: 22 }, exchanges: [[c(5, 1), c(0, 2)], [c(3), c(4)], [c(4), c(1)]] },
        { id: 'launch', needs: { trust: 36 }, exchanges: [[{ ...c(0), ask: 'consort' }, { ...c(2), ask: 'friend' }, { ...c(3), ask: 'leave' }]] },
      ],
    },
    // Amihan Coast, whose specialty is Dangal (Bible §6).
    sinag: {
      age: 31, arrivesAfterStage: 9, acceptsAt: 50, bonus: { dangal: 0.05 },
      scenes: [
        { id: 'price', exchanges: [[c(2, 1), c(4, 2)], [c(3, 3), c(2, 4)], [c(2, 3), c(3, 5)], [c(3)], [c(2)], [c(3)]] },
        { id: 'loom', exchanges: [[c(3, 1), c(4, 1)], [c(4), c(1), c(3)]] },
        { id: 'debt', needs: { judged: 7 }, exchanges: [[c(4, 1), c(2, 1)], [c(3), c(4), c(-2)]] },
        { id: 'knot', needs: { trust: 14 }, exchanges: [[c(3, 1), c(4, 1)], [c(3), c(-1), c(4)]] },
        { id: 'offer', needs: { trust: 22 }, exchanges: [[c(5, 1), c(0, 2)], [c(4), c(3)], [c(4), c(1)]] },
        { id: 'pattern', needs: { trust: 36 }, exchanges: [[{ ...c(0), ask: 'consort' }, { ...c(2), ask: 'friend' }, { ...c(3), ask: 'leave' }]] },
      ],
    },
    // Hagdanan Highlands, whose specialty is Palay (Bible §6).
    ligaya: {
      age: 28, arrivesAfterStage: 2, acceptsAt: 50, bonus: { palay: 0.05 },
      scenes: [
        { id: 'shade', exchanges: [[c(4, 1), c(2, 2)], [c(2, 3), c(3, 4)], [c(2, 3), c(3, 5)], [c(3)], [c(2)], [c(3)]] },
        { id: 'mud', exchanges: [[c(2, 1), c(4, 1)], [c(4), c(3), c(1)]] },
        { id: 'quarrel', needs: { judged: 5 }, exchanges: [[c(4, 1), c(3, 1)], [c(4), c(-2), c(4)]] },
        { id: 'song', needs: { trust: 14 }, exchanges: [[c(4, 1), c(3, 1)], [c(3), c(3), c(-1)]] },
        { id: 'runner', needs: { trust: 22 }, exchanges: [[c(5, 1), c(0, 2)], [c(4), c(3)], [c(4), c(1)]] },
        { id: 'gate', needs: { trust: 36 }, exchanges: [[{ ...c(0), ask: 'consort' }, { ...c(2), ask: 'friend' }, { ...c(3), ask: 'leave' }]] },
      ],
    },
    // Four women of the capital itself, met while walking through town.
    himig: {
      age: 28, arrivesAfterStage: 0, town: { friends: 1, talks: [[3, 2], [2, 4], [4, 3]] }, acceptsAt: 50, bonus: { palay: 0.03, kahoy: 0.03 },
      scenes: [
        { id: 'verse', exchanges: [[c(4, 1), c(2, 2)], [c(3, 3), c(2, 4)], [c(2, 3), c(3, 5)], [c(3)], [c(2)], [c(3)]] },
        { id: 'names', needs: { judged: 6 }, exchanges: [[c(3, 1), c(4, 1)], [c(4), c(1), c(3)]] },
        { id: 'mistake', exchanges: [[c(4, 1), c(2, 1)], [c(3), c(-2), c(4)]] },
        { id: 'quiet', needs: { trust: 18 }, exchanges: [[c(4, 1), c(3, 1)], [c(-1), c(4), c(3)]] },
        { id: 'invitation', needs: { trust: 26 }, exchanges: [[c(5, 1), c(0, 2)], [c(3), c(4)], [c(4), c(1)]] },
        { id: 'song', needs: { trust: 38 }, exchanges: [[{ ...c(0), ask: 'consort' }, { ...c(2), ask: 'friend' }, { ...c(3), ask: 'leave' }]] },
      ],
    },
    sidlak: {
      age: 32, arrivesAfterStage: 0, town: { friends: 3, talks: [[2, 4], [4, 1], [3, 4]] }, acceptsAt: 50, bonus: { bakal: 0.05 },
      scenes: [
        { id: 'stance', exchanges: [[c(2, 1), c(4, 2)], [c(3, 3), c(2, 4)], [c(3, 5), c(2, 4)], [c(3)], [c(2)], [c(3)]] },
        { id: 'pupil', exchanges: [[c(4, 1), c(2, 1)], [c(1), c(4), c(3)]] },
        { id: 'scar', needs: { stage: 3 }, exchanges: [[c(3, 1), c(4, 1)], [c(4), c(3), c(-2)]] },
        { id: 'flower', needs: { trust: 18 }, exchanges: [[c(1, 1), c(4, 1)], [c(4), c(-1), c(3)]] },
        { id: 'challenge', needs: { trust: 26 }, exchanges: [[c(5, 1), c(0, 2)], [c(4), c(3)], [c(4), c(1)]] },
        { id: 'guard', needs: { trust: 38 }, exchanges: [[{ ...c(0), ask: 'consort' }, { ...c(2), ask: 'friend' }, { ...c(3), ask: 'leave' }]] },
      ],
    },
    marilag: {
      age: 31, arrivesAfterStage: 0, town: { friends: 5, talks: [[4, 2], [2, 4], [4, 3]] }, acceptsAt: 50, bonus: { ginto: 0.05 },
      scenes: [
        { id: 'scales', exchanges: [[c(4, 1), c(2, 2)], [c(2, 3), c(3, 4)], [c(3, 5), c(2, 4)], [c(3)], [c(2)], [c(3)]] },
        { id: 'thumb', exchanges: [[c(2, 1), c(4, 1)], [c(4), c(3), c(1)]] },
        { id: 'false', needs: { stage: 4 }, exchanges: [[c(4, 1), c(3, 1)], [c(3), c(-2), c(4)]] },
        { id: 'mother', needs: { trust: 18 }, exchanges: [[c(3, 1), c(4, 1)], [c(4), c(3), c(-1)]] },
        { id: 'order', needs: { trust: 26 }, exchanges: [[c(5, 1), c(0, 2)], [c(4), c(3)], [c(1), c(4)]] },
        { id: 'ring', needs: { trust: 38 }, exchanges: [[{ ...c(0), ask: 'consort' }, { ...c(2), ask: 'friend' }, { ...c(3), ask: 'leave' }]] },
      ],
    },
    luningning: {
      age: 29, arrivesAfterStage: 0, town: { friends: 7, talks: [[2, 4], [4, 2], [3, 4]] }, acceptsAt: 50, bonus: { kahoy: 0.03, dangal: 0.03 },
      scenes: [
        { id: 'night', exchanges: [[c(2, 1), c(4, 2)], [c(3, 3), c(2, 4)], [c(3, 5), c(2, 4)], [c(3)], [c(2)], [c(3)]] },
        { id: 'names', exchanges: [[c(4, 1), c(2, 1)], [c(3), c(4), c(1)]] },
        { id: 'cloud', needs: { stage: 6 }, exchanges: [[c(3, 1), c(4, 1)], [c(4), c(-1), c(3)]] },
        { id: 'noon', needs: { trust: 18 }, exchanges: [[c(4, 1), c(1, 1)], [c(3), c(4), c(-1)]] },
        { id: 'voyage', needs: { trust: 26 }, exchanges: [[c(5, 1), c(0, 2)], [c(3), c(4)], [c(4), c(1)]] },
        { id: 'shore', needs: { trust: 38 }, exchanges: [[{ ...c(0), ask: 'consort' }, { ...c(2), ask: 'friend' }, { ...c(3), ask: 'leave' }]] },
      ],
    },
  },
};
