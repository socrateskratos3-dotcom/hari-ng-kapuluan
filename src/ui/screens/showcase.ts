import type { ConsortId, HeroId } from '../../application';
import { ART, outfitOf, painting } from '../art';
import { live } from '../live/live';

export type PersonId = HeroId | ConsortId;
/** The person alive on a stage of their own, in the light of their rarity. */
const LIGHT: Readonly<Record<string, string>> = { love: 'love', karaniwan: 'common', bihira: 'rare' };
export const showcase = (id: PersonId | `${ConsortId}Fest` | 'heir1' | 'heir2' | 'heir3' | 'guest1' | 'guest2' | 'guest3', grade: string, label = ''): string => live(`person|${outfitOf(id)}|${LIGHT[grade] ?? 'epic'}`, ART[outfitOf(id)], 'showcase', label);

export const card = (id: PersonId, name: string, role: string, grade: string, away: boolean, look: keyof typeof ART = id): string =>
  `<button type="button" class="person ${grade}${away ? ' away' : ''}" data-act="person:${id}">${painting(look)}<span><b>${name}</b><small>${role}</small></span></button>`;
