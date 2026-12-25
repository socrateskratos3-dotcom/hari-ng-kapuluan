// Data definitions only (no logic). Names and words are in ui/feat-text.ts.
import type { ChestReward } from './missions';

/** SYS §26: kingdom, army, heroes, sea, neighbors, family. */
export type FeatGroup = 'kaharian' | 'hukbo' | 'bayani' | 'dagat' | 'ugnayan' | 'lahi';
export type FeatId =
  | 'kl5' | 'kl10' | 'allBuilt' | 'levels60' | 'judge25' | 'judge100'
  | 'stages10' | 'stages30' | 'wins50' | 'wins250' | 'stars75' | 'floor25'
  | 'heroes10' | 'heroes20' | 'hero30' | 'star4' | 'weapon5' | 'gear10'
  | 'voyages5' | 'voyages25' | 'ships3' | 'isles3'
  | 'ally1' | 'ally3' | 'friends5' | 'requests20'
  | 'wed1' | 'heir1' | 'heirTitle1' | 'heirTitle3';
/** What is counted. */
export type FeatKind =
  | 'kingdom' | 'standing' | 'levels' | 'judged' | 'stages' | 'wins' | 'stars' | 'floor' | 'heroes' | 'heroLevel' | 'heroStar' | 'weapon' | 'gear'
  | 'voyages' | 'ships' | 'isles' | 'pacts' | 'friends' | 'requests' | 'consorts' | 'heirs' | 'heirTitle';
export interface FeatDef { readonly group: FeatGroup; readonly kind: FeatKind; readonly target: number; readonly reward: ChestReward }
export interface FeatRules { /** Ruler XP for each. */ readonly xp: number; readonly all: Readonly<Record<FeatId, FeatDef>> }

const f = (group: FeatGroup, kind: FeatKind, target: number, items: ChestReward['items'], resources: ChestReward['resources'] = {}): FeatDef => ({ group, kind, target, reward: { resources, items } });
/**
 * SYS §26: 30 in all, 100 Ruler XP each. kl5, kl10, wins50, heroes10, heroes20, voyages25 and ally3 are its examples.
 * PROVISIONAL - NOT CANON: the other 23, with rewards that reach its totals of about 300 Perlas and SYS §9's 30 Panawagan.
 */
export const FEAT_RULES: FeatRules = {
  xp: 100,
  all: {
    kl5: f('kaharian', 'kingdom', 5, { perlas: 10 }), kl10: f('kaharian', 'kingdom', 10, { perlas: 30 }),
    allBuilt: f('kaharian', 'standing', 10, { perlas: 10 }), levels60: f('kaharian', 'levels', 60, { panawagan: 3 }),
    judge25: f('kaharian', 'judged', 25, { panawagan: 2 }), judge100: f('kaharian', 'judged', 100, { perlas: 20 }),
    stages10: f('hukbo', 'stages', 10, { panawagan: 3 }), stages30: f('hukbo', 'stages', 30, { perlas: 40 }),
    wins50: f('hukbo', 'wins', 50, { panawagan: 1 }), wins250: f('hukbo', 'wins', 250, { panawagan: 3 }),
    stars75: f('hukbo', 'stars', 75, { perlas: 30 }), floor25: f('hukbo', 'floor', 25, { perlas: 20 }),
    heroes10: f('bayani', 'heroes', 10, { perlas: 10 }), heroes20: f('bayani', 'heroes', 20, { perlas: 40 }),
    hero30: f('bayani', 'heroLevel', 30, { panawagan: 3 }), star4: f('bayani', 'heroStar', 4, { panawagan: 3 }),
    weapon5: f('bayani', 'weapon', 5, { perlas: 20 }), gear10: f('bayani', 'gear', 10, { panawagan: 2 }),
    voyages5: f('dagat', 'voyages', 5, { panawagan: 1 }), voyages25: f('dagat', 'voyages', 25, { husay: 5 }),
    ships3: f('dagat', 'ships', 3, { panawagan: 2 }), isles3: f('dagat', 'isles', 3, { perlas: 20 }),
    ally1: f('ugnayan', 'pacts', 1, { panawagan: 2 }), ally3: f('ugnayan', 'pacts', 3, { panawagan: 1 }, { dangal: 50 }),
    friends5: f('ugnayan', 'friends', 5, { perlas: 20 }), requests20: f('ugnayan', 'requests', 20, { husay: 5 }),
    wed1: f('lahi', 'consorts', 1, { husay: 5 }), heir1: f('lahi', 'heirs', 1, { panawagan: 2 }),
    heirTitle1: f('lahi', 'heirTitle', 1, { panawagan: 2 }), heirTitle3: f('lahi', 'heirTitle', 3, { perlas: 30 }),
  },
};
