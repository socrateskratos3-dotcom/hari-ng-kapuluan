import type { KingdomView, LetterId, Writer } from '../../application';
import { painting, stewardArt } from '../art';
import { button } from '../components/parts';
import { DAILY, LETTER, WRITER } from '../mail-text';
import { rewardText } from '../text';
import { TOWNSFOLK } from '../visit-text';
import { arenaNews, type ArenaState } from './arena';
import { townsperson } from './visits';

type Mail = KingdomView['mail'][number];
type Town = keyof typeof TOWNSFOLK;
const isTown = (w: Writer): w is Town => Object.hasOwn(TOWNSFOLK, w);
const face = (w: Writer): string => `<span class="writer">${w === 'masinop' ? `<img src="${stewardArt}" alt="">` : isTown(w) ? townsperson(w) : painting(w)}</span>`;
const nameOf = (w: Writer): string => (isTown(w) ? `${TOWNSFOLK[w].name}, your friend` : WRITER[w]);
const titleOf = (m: Mail): string => (m.id === 'daily' ? 'A note for today' : LETTER[m.id].title);
const gift = (m: Mail): string => rewardText({ resources: {}, items: m.gift });
export const unread = (v: KingdomView): number => v.mail.filter((m) => !m.read).length;

export function mailSheet(v: KingdomView, arena: ArenaState): [string, string] {
  const row = (m: Mail): string => `<button type="button" class="mail-row${m.read ? ' read' : ''}" data-act="letter:${m.id}">${face(m.from)}<span><b>${titleOf(m)}</b><small>${nameOf(m.from)}</small>${!m.read && gift(m) ? `<em>${gift(m)}</em>` : ''}</span><i class="${m.read ? 'go' : 'seal'}" aria-hidden="true"></i>${m.read ? '' : '<span class="sr">New</span>'}</button>`;
  const list = (l: readonly Mail[]): string => `<div class="mail-list">${l.map(row).join('')}</div>`;
  const [fresh, old] = [v.mail.filter((m) => !m.read), v.mail.filter((m) => m.read)];
  return ['Your letters', `${fresh.length > 0 ? `<h3>New letters</h3>${list(fresh)}` : '<p>You have read every letter. New ones come as your story goes on, and friends you make in town write to you every day.</p>'}
    ${arenaNews(arena)}${old.length > 0 ? `<h3>Kept letters</h3>${list([...old].reverse())}` : ''}`];
}

export function letterSheet(v: KingdomView, id: LetterId | 'daily'): [string, string] {
  const m = v.mail.find((x) => x.id === id);
  if (!m) return ['A letter', '<p>This letter is not here any more.</p>'];
  const lines = m.id === 'daily' ? (isTown(m.from) ? [DAILY[m.from]] : []) : LETTER[m.id].lines;
  const g = gift(m);
  return ['A letter', `<article class="leaf"><header>${face(m.from)}<h3>${titleOf(m)}</h3></header><p>To the ruler of Dalisay,</p>${lines.map((l) => `<p>${l}</p>`).join('')}<p class="sign">${nameOf(m.from)}</p></article>
    ${m.read ? `${g ? `<p class="sub">You received ${g}.</p>` : ''}${button('Back to your letters', 'back', { wide: true })}`
      : `${g ? `<div class="panel with"><small>With this letter came</small><b class="gold">${g}</b></div>` : ''}${button(g ? 'Take the gift' : 'Keep the letter', `letter-take:${m.id}`, { kind: 'primary', wide: true })}`}`];
}
