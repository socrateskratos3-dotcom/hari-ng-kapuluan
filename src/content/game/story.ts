import type { JudgmentOption } from '../court/types';

/** A moral choice the story asks once, after a stage is won (Bible §19, Chapter 3: "moral choices on rationing and aid"). Chapters 5, 6 and 7 add two each. */
export type ChoiceId = 'rations' | 'aid' | 'rafts' | 'shore' | 'forge' | 'gong' | 'path' | 'wood';
/** `ugnayan` changes every people's Ugnayan. */
export interface StoryOption extends JudgmentOption { readonly ugnayan?: number }
export interface StoryChoice { readonly afterStage: number; readonly options: readonly StoryOption[] }

/** PROVISIONAL - NOT CANON: the moments, the options and every amount. Each choice has a free option. */
export const STORY_CHOICES: Readonly<Record<ChoiceId, StoryChoice>> = {
  rations: { afterStage: 11, options: [{ habag: 5, cost: { palay: 300 }, gain: { dangal: 5 } }, { habag: -5, gain: { kahoy: 150 } }, { habag: 0 }] },
  aid: { afterStage: 14, options: [{ habag: 5, ugnayan: 5 }, { habag: 0, ugnayan: 2, gain: { palay: 250 } }, { habag: -5, ugnayan: -5, gain: { palay: 500, ginto: 100 } }] },
  rafts: { afterStage: 23, options: [{ habag: 5, ugnayan: 3, cost: { palay: 800 }, gain: { dangal: 40 } }, { habag: 0, gain: { dangal: 15 } }, { habag: -5, ugnayan: -3, gain: { kahoy: 600 } }] },
  shore: { afterStage: 25, options: [{ habag: 5, gain: { dangal: 100 } }, { habag: 0, ugnayan: 8 }, { habag: 0, ugnayan: 3, gain: { ginto: 800 } }] },
  forge: { afterStage: 28, options: [{ habag: 5, ugnayan: 3, cost: { kahoy: 800 }, gain: { dangal: 40 } }, { habag: 0, gain: { dangal: 15 } }, { habag: -5, ugnayan: -3, gain: { bakal: 400 } }] },
  path: { afterStage: 33, options: [{ habag: 5, ugnayan: 3, cost: { palay: 900 }, gain: { dangal: 40 } }, { habag: 0, gain: { dangal: 15 } }, { habag: -5, ugnayan: -3, gain: { kahoy: 800 } }] },
  wood: { afterStage: 35, options: [{ habag: 5, gain: { dangal: 130 } }, { habag: 0, ugnayan: 10 }, { habag: 0, ugnayan: 3, gain: { kahoy: 1500 } }] },
  gong: { afterStage: 30, options: [{ habag: 5, gain: { dangal: 120 } }, { habag: 0, ugnayan: 10 }, { habag: 0, ugnayan: 3, gain: { ginto: 1000 } }] },
};
