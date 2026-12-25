import type { DestinationId, KingdomView } from '../../application';
import { LOOK_ART, wayArt } from '../art';
import { bar, button, note } from '../components/parts';
import { gameIcon } from '../live/icons';
import { LOOK } from '../shop-text';
import { num, rewardText } from '../text';
import { PLACE } from './sea';

type Chest = KingdomView['habagat']['chests'][number];
/** What one chest of the sea festival holds. */
export const inChest = (c: Pick<Chest, 'reward' | 'fragments' | 'flag'>): string =>
  [rewardText(c.reward), c.fragments > 0 ? `${c.fragments} Alaala Fragments` : '', c.flag ? LOOK[c.flag][0] : ''].filter(Boolean).join(', ');

/** The Habagat Voyage: five days of good luck at sea. */
export function habagatSheet(v: KingdomView): [title: string, body: string] {
  const h = v.habagat;
  const top = h.chests.at(-1)!.at;
  const next = h.chests.find((c) => c.state !== 'open');
  const head = wayArt('voyage', 'wide-way');
  const chests = `<ol class="stakes">${h.chests.map((c, i) => `<li class="${c.state}"><button type="button" data-act="habagat-chest:${i}"${c.state === 'ready' ? '' : ' disabled'} aria-label="Chest at ${c.at} points: ${inChest(c)}. ${c.state === 'ready' ? 'Open it' : c.state === 'open' ? 'Opened' : 'Not yet'}">${c.flag ? `<img class="flag-prize" src="${LOOK_ART[c.flag]}" alt="">` : gameIcon('chest', 46)}<b>${c.at}</b></button></li>`).join('')}</ol>`;
  const prizes = `<section class="panel"><b class="gold">In the chests</b>${h.chests.map((c) => `<div class="row"><span>${c.at} points</span><b>${inChest(c)}</b></div>`).join('')}</section>`;
  if (!h.open) return ['Habagat Voyage', `${head}<p>Every fourth week the great southwest wind blows straight and steady, and every captain wants to go out at once.</p>${note('info', `It begins again ${h.weeks === 1 ? 'next Monday' : `in ${h.weeks} weeks`}.`)}${prizes}${button('See your ships', 'sea', { wide: true })}`];
  const left = h.days > 0 ? h.days === 1 ? 'Last day to set sail' : `${h.days} days left to set sail` : 'The wind has gone. Ships at sea still bring points';
  return ['Habagat Voyage', `${head}<div class="summit"><small>${left}</small><b>${num(h.points)}</b><small>${h.points === 1 ? 'point' : 'points'}</small></div>
    ${h.days > 0 ? note('good', `Every ship that leaves now has ${Math.round(h.bonus * 100)}% more chance of success.`) : ''}
    <section class="panel">${chests}${bar(Math.min(1, h.points / top), 'Points of the Habagat Voyage')}${next ? `<p class="mid">${next.state === 'ready' ? 'Ready to open' : `${next.at - h.points} points to the next chest`}: <b>${inChest(next)}</b></p>` : note('good', 'You opened every chest of this voyage.')}</section>
    <section class="panel"><b class="gold">Points for a ship that comes home</b>${(Object.entries(h.each) as [DestinationId, number][]).map(([to, n]) => `<div class="row"><span>${PLACE[to][0]}</span><b>${n}</b></div>`).join('')}<p class="sub">After a hard voyage you get fewer points. Only ships that left during the five days count, and they must be home before Monday, 04:00.</p></section>
    ${prizes}${button('Go to your ships', 'sea', { kind: 'primary', wide: true })}<p class="sub">If you forget to open a chest, you still get what is in it.</p>`];
}
