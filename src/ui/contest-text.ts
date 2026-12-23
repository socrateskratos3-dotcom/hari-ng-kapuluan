import type { ContestId, ContestSource } from '../application';
import type { GameIcon } from './live/icons';

/** PROVISIONAL - NOT CANON: the words of the weekly contests. */
export const CONTEST: Readonly<Record<ContestId, { readonly title: string; readonly gloss: string; readonly icon: GameIcon; readonly say: string }>> = {
  lakas: { title: 'Linggo ng Lakas', gloss: 'the week of power', icon: 'court', say: 'Which kingdom grows the most in one week? Everything that makes yours stronger counts.' },
  digma: { title: 'Linggo ng Digma', gloss: 'the week of battle', icon: 'swords', say: 'The war drums do not rest this week. Every battle you win counts.' },
  gawa: { title: 'Linggo ng Paggawa', gloss: 'the week of making', icon: 'gear', say: 'Smiths, builders and shipwrights show what their hands can do.' },
  hukbo: { title: 'Linggo ng Hukbo', gloss: 'the week of the army', icon: 'army', say: 'The training yards are full from morning until night. Every new troop counts.' },
  puso: { title: 'Linggo ng Puso', gloss: 'the week of the heart', icon: 'flower', say: 'Be fair, be kind, and do not come with empty hands. People remember.' },
  aral: { title: 'Linggo ng Bayani', gloss: 'the week of heroes', icon: 'hero', say: 'Heroes learn from the old songs. Give them Aral, and they grow.' },
};
/** How to earn points: what it is, and where to go. */
export const SOURCE: Readonly<Partial<Record<ContestSource, readonly [name: string, icon: GameIcon, act: string]>>> = {
  win: ['Win a battle', 'swords', 'tab:campaign'], upgrade: ['Start to upgrade a building', 'house', 'tab:kingdom'], gear: ['Craft or improve equipment', 'gear', 'smithy'],
  expedition: ['Send out a ship', 'boat', 'sea'], trade: ['Trade with a neighbor', 'trade', 'trade'], train: ['Train a troop', 'army', 'army'],
  hatol: ['Judge a petition', 'judge', 'judge'], bond: ['Give a gift to family or a neighbor', 'flower', 'tab:consorts'], envoy: ['Send an envoy', 'boat', 'neighbors'], xp: ['Give a hero 10 XP with Aral', 'hero', 'tab:heroes'],
};
export const POWER_WAYS: readonly (readonly [name: string, icon: GameIcon, act: string])[] = [
  ['Upgrade your buildings', 'house', 'tab:kingdom'], ['Raise heroes, skills and weapons', 'hero', 'tab:heroes'], ['Train troops: 1 point each', 'army', 'army'], ['Win new campaign stages', 'map', 'tab:campaign'],
];
