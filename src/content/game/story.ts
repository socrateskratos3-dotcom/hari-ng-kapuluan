import type { JudgmentOption } from '../court/types';

/** A moral choice the story asks once, after a stage is won (Bible §19, Chapter 3: "moral choices on rationing and aid"). */
export type ChoiceId = 'rations' | 'aid';
/** `ugnayan` changes every people's Ugnayan. */
export interface StoryOption extends JudgmentOption { readonly ugnayan?: number }
export interface StoryChoice { readonly afterStage: number; readonly options: readonly StoryOption[] }

/** PROVISIONAL - NOT CANON: the moments, the options and every amount. Each choice has a free option. */
export const STORY_CHOICES: Readonly<Record<ChoiceId, StoryChoice>> = {
  rations: { afterStage: 11, options: [{ habag: 5, cost: { palay: 300 }, gain: { dangal: 5 } }, { habag: -5, gain: { kahoy: 150 } }, { habag: 0 }] },
  aid: { afterStage: 14, options: [{ habag: 5, ugnayan: 5 }, { habag: 0, ugnayan: 2, gain: { palay: 250 } }, { habag: -5, ugnayan: -5, gain: { palay: 500, ginto: 100 } }] },
};
