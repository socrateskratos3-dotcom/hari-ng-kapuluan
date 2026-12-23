// Data definitions only (no logic). Names and tales are in ui/isle-text.ts, pictures in ui/art.ts.
import type { Attributes } from '../battle/types';
import type { ChestReward } from './missions';

export type IsleId = 'alitaptap' | 'kulog' | 'gumagalaw';
export type IsleTaleId = 'net' | 'bridge' | 'shell' | 'lamp' | 'steam' | 'goat' | 'marks' | 'drums' | 'shore' | 'chain' | 'pool' | 'hunter' | 'ride';
export interface IsleOption { /** What the guide must have; missing = anyone can do it. */ readonly need?: { readonly attribute: keyof Attributes; readonly value: number }; readonly reward: ChestReward }
export interface Isle {
  readonly unlockKL: number;
  /** Rows from north to south. ~ sea, S landing place, . path, f find, t tale, x battle, b the chief. Finds, tales and battles follow in reading order. */
  readonly rows: readonly string[];
  readonly finds: readonly ChestReward[];
  readonly tales: readonly IsleTaleId[];
  /** Each battle is as hard as this campaign stage. The chief comes last. */
  readonly battles: readonly { readonly stage: number; readonly reward: ChestReward; readonly heroXp: number }[];
  /** For seeing every part of the island. */
  readonly whole: ChestReward;
}
export interface IsleRules {
  readonly columns: number;
  /** Baon: one for each new place. */
  readonly baon: { readonly max: number; readonly everyMs: number };
  readonly all: Readonly<Record<IsleId, Isle>>;
  readonly tales: Readonly<Record<IsleTaleId, readonly IsleOption[]>>;
}
const r = (resources: ChestReward['resources'], items: ChestReward['items'] = {}): ChestReward => ({ resources, items });
type Bold = keyof Attributes;
const tale = (attribute: Bold, value: number, bold: ChestReward, calm: ChestReward): readonly IsleOption[] => [{ need: { attribute, value }, reward: bold }, { reward: calm }];

/** PROVISIONAL - NOT CANON: everything here. */
export const ISLE_RULES: IsleRules = {
  columns: 5, baon: { max: 8, everyMs: 45 * 60_000 },
  all: {
    alitaptap: {
      unlockKL: 3, rows: ['~fb.~', '.t~f.', 'f..x.', '~.~.f', 'ft.t~', '..x.f', '~tS.~'],
      finds: [r({ ginto: 300 }, { panawagan: 1 }), r({ palay: 200 }), r({ kahoy: 200 }), r({}, { husay: 2 }), r({ ginto: 150 }), r({}, { aralMedium: 1 })],
      tales: ['shell', 'lamp', 'bridge', 'net'],
      battles: [{ stage: 7, reward: r({ ginto: 200 }), heroXp: 80 }, { stage: 6, reward: r({ palay: 200, kahoy: 200 }), heroXp: 80 }, { stage: 10, reward: r({ ginto: 400, dangal: 30 }, { bituin: 3, panawagan: 1 }), heroXp: 200 }],
      whole: r({ dangal: 50 }, { panawagan: 2, bituin: 3, perlas: 20 }),
    },
    kulog: {
      unlockKL: 5, rows: ['~.f.~', 't.~bf', 'fx..~', '~.~tf', 'f.t..', '.x~.f', '~tS.~'],
      finds: [r({ kahoy: 400 }), r({ ginto: 600 }, { panawagan: 1, bituin: 2 }), r({}, { aralLarge: 1 }), r({ bakal: 200 }), r({}, { husay: 4 }), r({ ginto: 300 })],
      tales: ['marks', 'drums', 'goat', 'steam'],
      battles: [{ stage: 13, reward: r({ ginto: 350 }), heroXp: 160 }, { stage: 12, reward: r({ bakal: 200, kahoy: 300 }), heroXp: 160 }, { stage: 15, reward: r({ ginto: 700, dangal: 50 }, { bituin: 5, panawagan: 1 }), heroXp: 400 }],
      whole: r({ dangal: 80 }, { panawagan: 2, bituin: 5, perlas: 30 }),
    },
    gumagalaw: {
      unlockKL: 7, rows: ['~fbf~', 't..~.', '.x~t.', 'f..x.', '~t~.f', 'f..t.', '~.St~'],
      finds: [r({ ginto: 500 }), r({ ginto: 900 }, { panawagan: 1, bituin: 3 }), r({}, { aralLarge: 2 }), r({ palay: 600, kahoy: 600 }), r({}, { husay: 6 })],
      tales: ['pool', 'hunter', 'chain', 'ride', 'shore'],
      battles: [{ stage: 18, reward: r({ ginto: 600 }), heroXp: 300 }, { stage: 17, reward: r({ palay: 500, bakal: 300 }), heroXp: 300 }, { stage: 20, reward: r({ ginto: 1200, dangal: 80 }, { bituin: 8, panawagan: 2 }), heroXp: 800 }],
      whole: r({ dangal: 120 }, { panawagan: 3, bituin: 8, perlas: 50 }),
    },
  },
  tales: {
    net: tale('lakas', 28, r({ palay: 250 }, { aralMedium: 1 }), r({ palay: 120 })),
    bridge: tale('liksi', 28, r({ ginto: 250 }, { husay: 2 }), r({ kahoy: 100 })),
    shell: tale('talino', 28, r({}, { bituin: 2, aralMedium: 1 }), r({ ginto: 100 })),
    lamp: tale('pamumuno', 28, r({ dangal: 30 }, { panawagan: 1 }), r({ dangal: 15 })),
    steam: tale('tatag', 40, r({ bakal: 250 }, { bituin: 2 }), r({ kahoy: 150 })),
    goat: tale('liksi', 40, r({ ginto: 400 }, { husay: 3 }), r({ palay: 200 })),
    marks: tale('talino', 40, r({}, { aralLarge: 1, bituin: 2 }), r({ ginto: 200 })),
    drums: tale('pamumuno', 40, r({ dangal: 45 }, { panawagan: 1 }), r({ dangal: 20 })),
    shore: tale('talino', 56, r({}, { aralLarge: 1, husay: 4 }), r({ ginto: 300 })),
    chain: tale('lakas', 56, r({ bakal: 400 }, { bituin: 3 }), r({ kahoy: 300 })),
    pool: tale('tatag', 56, r({ dangal: 60 }, { perlas: 20 }), r({ ginto: 300 })),
    hunter: tale('pamumuno', 56, r({ dangal: 60 }, { panawagan: 1 }), r({ dangal: 25 })),
    ride: tale('liksi', 56, r({ ginto: 700 }, { bituin: 3 }), r({ palay: 400 })),
  },
};
