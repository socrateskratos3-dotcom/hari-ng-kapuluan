import type { Letter, LetterId } from '../../content/court/mail';
import type { TownId } from '../../content/court/visits';
import type { GameRules } from '../../content/game/types';
import { heroJoined } from './posts';
import { grant, type Granted } from './reward';
import { kingdomLevel, type GameState, type Outcome } from './state';
import { isFriend, townIds } from './visits';

/** `read` = letters answered, their gifts taken. `day` = the last day on which a friend's note was read. */
export interface MailState { readonly read: readonly LetterId[]; readonly day: number | null }
export const NEW_MAIL: MailState = { read: [], day: null };
export const letterIds = (rules: GameRules): readonly LetterId[] => Object.keys(rules.mail.letters) as LetterId[];

const holds = (rules: GameRules, s: GameState, w: Letter['when']): boolean =>
  'kl' in w ? kingdomLevel(s) >= w.kl : 'stage' in w ? (s.stageStars[w.stage - 1] ?? 0) > 0 : 'hero' in w ? heroJoined(rules.heroes, s, w.hero)
    : 'wed' in w ? s.consorts[w.wed].status === 'consort' : s.consorts[w.her].scenes >= w.scenes;
/** The letters that have come, in the order of the list. */
export const letters = (rules: GameRules, s: GameState): readonly LetterId[] =>
  letterIds(rules).filter((id) => s.mail.read.includes(id) || holds(rules, s, rules.mail.letters[id].when));

/** The friend who writes today; null while the king has none. */
export function writerToday(rules: GameRules, s: GameState): TownId | null {
  const friends = townIds(rules).filter((id) => isFriend(rules, s, id));
  return friends[s.sweep.dayIndex % friends.length] ?? null;
}
export const noteRead = (s: GameState): boolean => s.mail.day !== null && s.mail.day >= s.sweep.dayIndex;

/** Answers a letter and takes its gift, once. */
export function answerLetter<S extends GameState>(rules: GameRules, s: S, id: LetterId | 'daily'): Outcome<S, { granted: Granted }> {
  if (id === 'daily') {
    if (writerToday(rules, s) === null || noteRead(s)) return { ok: false, code: 'NO_LETTER' };
    return { ok: true, ...grant(rules, { ...s, mail: { ...s.mail, day: s.sweep.dayIndex } }, { resources: {}, items: rules.mail.daily }) };
  }
  if (s.mail.read.includes(id) || !letters(rules, s).includes(id)) return { ok: false, code: 'NO_LETTER' };
  return { ok: true, ...grant(rules, { ...s, mail: { ...s.mail, read: [...s.mail.read, id] } }, { resources: {}, items: rules.mail.letters[id].gift }) };
}
