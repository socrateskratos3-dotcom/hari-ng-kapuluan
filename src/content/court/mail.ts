// Data definitions only (no logic). Words are in ui/mail-text.ts.
import type { ConsortId } from './consorts';
import type { TownId } from './visits';
import type { HeroId } from '../heroes/roster';
import type { ChestReward } from '../game/missions';

export type LetterId = 'welcome' | 'gate' | 'ledger' | 'channel' | 'granary' | 'river' | 'strait' | 'dark' | 'islands' | 'star' | 'towers' | 'elders' | 'alonJoins' | 'lagudJoins' | 'salihahJoins' | 'agumJoins' | 'anwarJoins' | 'tarayJoins' | 'nurjanaJoins' | 'tambuliJoins' | 'naimasJoins' | 'kuyagJoins'
  | 'hiyasFirst' | 'ligayaFirst' | 'mayumiFirst' | 'sinagFirst' | 'himigFirst' | 'sidlakFirst' | 'marilagFirst' | 'luningningFirst' | 'hiyasHome' | 'ligayaHome' | 'mayumiHome' | 'sinagHome' | 'himigHome' | 'sidlakHome' | 'marilagHome' | 'luningningHome';
/** Only original characters write. The people of the record and of the epics are never given invented words. */
export type Writer = 'masinop' | ConsortId | TownId | Extract<HeroId, 'bagwis' | 'marikit' | 'habagat' | 'alon' | 'lagud' | 'salihah' | 'agum' | 'anwar' | 'taray' | 'nurjana' | 'tambuli' | 'naimas' | 'kuyag'>;
/** Every condition, once true, stays true. */
export type LetterWhen = { readonly kl: number } | { readonly stage: number } | { readonly hero: HeroId } | { readonly her: ConsortId; readonly scenes: number } | { readonly wed: ConsortId };
export interface Letter { readonly from: Writer; readonly when: LetterWhen; readonly gift: ChestReward['items'] }
export interface MailRules {
  readonly letters: Readonly<Record<LetterId, Letter>>;
  /** One short note a day from one of the friends made in town. */
  readonly daily: ChestReward['items'];
}
const from = (who: Writer, when: LetterWhen, gift: Letter['gift'] = {}): Letter => ({ from: who, when, gift });

/** PROVISIONAL - NOT CANON: who writes, when, and every gift. In the order in which they usually arrive. */
export const MAIL_RULES: MailRules = {
  daily: { aralSmall: 1 },
  letters: {
    welcome: from('masinop', { kl: 1 }, { aralSmall: 2 }),
    gate: from('bagwis', { stage: 1 }, { aralSmall: 2 }),
    hiyasFirst: from('hiyas', { her: 'hiyas', scenes: 1 }),
    ligayaFirst: from('ligaya', { her: 'ligaya', scenes: 1 }),
    granary: from('masinop', { kl: 3 }, { husay: 2 }),
    ledger: from('marikit', { stage: 3 }, { aralMedium: 1 }),
    channel: from('habagat', { stage: 4 }, { aralSmall: 3 }),
    river: from('bagwis', { stage: 5 }, { panawagan: 1 }),
    alonJoins: from('alon', { hero: 'alon' }, { aralSmall: 2 }),
    lagudJoins: from('lagud', { hero: 'lagud' }, { aralSmall: 2 }),
    salihahJoins: from('salihah', { hero: 'salihah' }, { aralSmall: 2 }),
    agumJoins: from('agum', { hero: 'agum' }, { aralSmall: 2 }),
    anwarJoins: from('anwar', { hero: 'anwar' }, { aralSmall: 2 }),
    tarayJoins: from('taray', { hero: 'taray' }, { aralSmall: 2 }),
    nurjanaJoins: from('nurjana', { hero: 'nurjana' }, { bituin: 3 }),
    tambuliJoins: from('tambuli', { hero: 'tambuli' }, { bituin: 2 }),
    naimasJoins: from('naimas', { hero: 'naimas' }, { aralSmall: 2 }),
    kuyagJoins: from('kuyag', { hero: 'kuyag' }, { aralSmall: 2 }),
    mayumiFirst: from('mayumi', { her: 'mayumi', scenes: 1 }),
    sinagFirst: from('sinag', { her: 'sinag', scenes: 1 }),
    himigFirst: from('himig', { her: 'himig', scenes: 1 }),
    sidlakFirst: from('sidlak', { her: 'sidlak', scenes: 1 }),
    marilagFirst: from('marilag', { her: 'marilag', scenes: 1 }),
    luningningFirst: from('luningning', { her: 'luningning', scenes: 1 }),
    star: from('masinop', { kl: 4 }, { bituin: 5 }),
    towers: from('masinop', { kl: 5 }, { husay: 3 }),
    strait: from('habagat', { stage: 10 }, { panawagan: 1 }),
    hiyasHome: from('hiyas', { wed: 'hiyas' }, { husay: 2 }),
    ligayaHome: from('ligaya', { wed: 'ligaya' }, { husay: 2 }),
    mayumiHome: from('mayumi', { wed: 'mayumi' }, { husay: 2 }),
    sinagHome: from('sinag', { wed: 'sinag' }, { husay: 2 }),
    himigHome: from('himig', { wed: 'himig' }, { husay: 2 }),
    sidlakHome: from('sidlak', { wed: 'sidlak' }, { husay: 2 }),
    marilagHome: from('marilag', { wed: 'marilag' }, { husay: 2 }),
    luningningHome: from('luningning', { wed: 'luningning' }, { husay: 2 }),
    dark: from('marikit', { stage: 15 }, { panawagan: 1 }),
    elders: from('masinop', { kl: 8 }, { aralLarge: 1 }),
    islands: from('masinop', { stage: 20 }, { panawagan: 2 }),
  },
};
