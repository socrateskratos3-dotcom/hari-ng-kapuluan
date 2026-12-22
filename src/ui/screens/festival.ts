import type { AniGoodId, KingdomView } from '../../application';
import { DATE_ART, bannerArt } from '../art';
import { bar, button, note } from '../components/parts';
import { gameIcon, type GameIcon } from '../live/icons';
import { live } from '../live/live';
import { num } from '../text';

/** PROVISIONAL - NOT CANON: the words of Pista ng Ani. */
const GOOD: Record<AniGoodId, readonly [name: string, picture: GameIcon | 'banner']> = {
  aralMedium: ['Medium Aral', 'judge'], husay: ['Husay Token', 'star'], aralLarge: ['Large Aral', 'judge'], panawagan: ['Panawagan Token', 'horn'], banner: ['Harvest banner', 'banner'],
};
const days = (n: number): string => (n === 1 ? 'Last day' : `${n} days left`);
export const bannerPicture = (cls = ''): string => `<img class="ani ${cls}" src="${bannerArt}" alt="" decoding="async">`;

export function festivalSheet(v: KingdomView): [string, string] {
  const f = v.festival;
  const hang = v.banner.owned ? `<section class="panel row"><b>Harvest banner in the throne room</b>${button(v.banner.hung ? 'Take down' : 'Hang it', `banner:${v.banner.hung ? 0 : 1}`)}</section>` : '';
  if (!f.open) return ['Pista ng Ani', `${live('date|dance', DATE_ART.dance, 'showcase tower', 'Fires and dancers’ ground at the harvest festival')}<p>The harvest festival begins again ${f.weeks === 1 ? 'next Monday' : `in ${f.weeks} weeks`}.</p>${hang}`];
  const earn = (id: GameIcon, name: string, about: string, act: string, label: string): string => `<div class="mission pictured">${gameIcon(id, 40)}<div><b>${name}</b><br><small>${about}</small></div>${button(label, act)}</div>`;
  const goods = f.shop.map((g) => `<div class="deed">${GOOD[g.id][1] === 'banner' ? bannerPicture() : gameIcon(GOOD[g.id][1] as GameIcon, 60)}<b>${GOOD[g.id][0]}</b><small>${g.left > 0 ? g.id === 'banner' ? 'For your throne room' : `${g.left} left` : g.id === 'banner' ? 'It is yours' : 'All taken'}</small>
    ${button(`${g.price}<span class="sr"> Ani Marks</span>`, `ani:${g.id}`, { kind: g.left > 0 && g.affordable ? 'primary' : 'plain', wide: true, off: g.left === 0 || !g.affordable })}</div>`).join('');
  const decree = f.decree ? note('good', `Your harvest decree is in force: +${Math.round(f.decreeBonus * 100)}% Palay until the festival ends.`)
    : `<section class="panel"><div class="row"><b class="gold">Harvest decree</b><b>${Math.min(f.earned, f.decreeAt)} / ${f.decreeAt}</b></div>${bar(f.earned / f.decreeAt, 'Marks earned for the decree')}<p>Earn ${f.decreeAt} marks to proclaim it. Your fields then give ${Math.round(f.decreeBonus * 100)}% more Palay until the festival ends.</p>${button('Proclaim the decree', 'proclaim', { kind: 'primary', wide: true, off: f.earned < f.decreeAt })}</section>`;
  return ['Pista ng Ani', `${live('date|dance', DATE_ART.dance, 'showcase tower', 'The festival ground at night, with fires and harvest garlands')}
    <div class="summit"><small>${days(f.daysLeft)}</small><b>${num(f.marks)}</b><small>Ani Marks</small></div>
    <p>The harvest is in, and the whole kingdom celebrates.</p>${decree}
    <section class="panel missions"><b class="gold">Earn Ani Marks</b>
      ${earn('palay', 'Harvest Palay', `1 mark for every ${f.palayEach} Palay. Today: ${f.fromPalay} of ${f.perDay}`, 'building:palayan', 'Fields')}
      ${earn('judge', 'Judge a petition', `${f.hatol} marks each`, 'judge', 'Judge')}
      ${earn('chest', 'Give a gift', `${f.gift} marks to family, or once a day to each people`, 'tab:consorts', 'Family')}</section>
    <section><div class="row"><h3>Festival market</h3><b>${num(f.marks)} marks</b></div><div class="presents">${goods}</div></section>${hang}
    <p class="sub">When the festival ends, each mark you still have becomes 1 Ginto.</p>`];
}
