import type { ContestPlace, ContestView, KingdomView, OnlineProblem } from '../../application';
import { ART, DATE_ART, fieldArt, outfitOf, towerArt } from '../art';
import { bar, button, note, plain } from '../components/parts';
import { CONTEST, POWER_WAYS, SOURCE } from '../contest-text';
import { ONLINE_PROBLEM } from '../gate';
import { gameIcon, type GameIcon } from '../live/icons';
import { live } from '../live/live';
import { clock, num, rewardText } from '../text';
import { flag } from './samahan';

export type ContestTab = 'goals' | 'rulers' | 'unions';
/** `view` is null until the server has answered. */
export interface ContestState { readonly view: ContestView | null; readonly busy: boolean; readonly problem: OnlineProblem | null }

/** The prize of the week before, if there is one to take. */
export function contestPrize(v: KingdomView, s: ContestState): { readonly week: number; readonly place: number } | null {
  const last = s.view?.last;
  return last?.mine && last.week > v.contest.prized && last.week < v.contest.week ? { week: last.week, place: last.mine.place } : null;
}
const prizeOf = (v: KingdomView, place: number): string => rewardText(v.contest.prizes.find((p) => p.to === null || place <= p.to)!.reward);
const points = (n: number): string => `${num(n)} ${n === 1 ? 'point' : 'points'}`;
const days = (n: number): string => (n === 1 ? 'Last day' : `${n} days left`);
const MEDAL = ['gold', 'silver', 'bronze'] as const;
const line = (r: ContestPlace, face = ''): string => `<li class="${r.me ? 'me' : ''}"><b class="${MEDAL[r.place - 1] ? `medal ${MEDAL[r.place - 1]}` : ''}">${r.place}</b><span>${face}<b>${plain(r.name)}</b></span><b class="gold">${num(r.points)}</b></li>`;

function scene(v: KingdomView): string {
  const lead = v.heroes.find((h) => h.leads)?.id ?? 'bagwis';
  const cls = 'showcase tower';
  switch (v.contest.id) {
    case 'lakas': return live(`court|${outfitOf(lead)}`, ART.throneRoom, cls, 'Your leader in the throne room');
    case 'digma': return live('field', fieldArt, cls, 'A battlefield at the edge of a village');
    case 'gawa': return live('date|market', DATE_ART.market, cls, 'A busy market in the evening');
    case 'hukbo': return live('tower', towerArt, cls, 'A great lookout tower with fires on every floor');
    case 'puso': return live('date|dance', DATE_ART.dance, cls, 'The dancing ground at night');
    case 'aral': return live(`person|${outfitOf(lead)}|epic`, ART[outfitOf(lead)], cls, 'The hero who leads your army');
  }
}

export function contestSheet(v: KingdomView, s: ContestState, tab: ContestTab, online: boolean): [string, string] {
  const c = v.contest;
  const t = CONTEST[c.id];
  if (!c.open) return ['Weekly contest', `<p>Every week has its own contest, with chests for everyone and a ranking.</p>${note('info', `Contests open at Kingdom ${c.unlockKL}.`)}`];
  const tabs = online ? `<div class="pages" role="group" aria-label="Weekly contest">${([['goals', 'My points'], ['rulers', 'Rulers'], ['unions', 'Samahan']] as const).map(([id, name]) => `<button type="button" data-act="contest-tab:${id}" aria-pressed="${id === tab}">${name}</button>`).join('')}</div>` : '';
  const prize = contestPrize(v, s);
  const won = prize ? `<section class="panel won-week"><b class="gold">Last week you took place ${prize.place}</b><p>${prizeOf(v, prize.place)}</p>${button('Take the prize', `contest-prize:${prize.week}:${prize.place}`, { kind: 'primary', wide: true })}</section>` : '';
  return [t.title, `${scene(v)}<div class="summit"><small>${days(c.daysLeft)}</small><b>${num(c.points)}</b><small>${c.points === 1 ? 'point' : 'points'} this week</small></div>${tabs}${won}${tab === 'goals' || !online ? goals(v) : board(v, s, tab)}`];
}

function goals(v: KingdomView): string {
  const c = v.contest;
  const t = CONTEST[c.id];
  const way = (icon: GameIcon, name: string, about: string, act: string): string => `<div class="mission pictured">${gameIcon(icon, 40)}<div><b>${name}</b>${about ? `<br><small>${about}</small>` : ''}</div>${button('Go', act)}</div>`;
  const each = (n: number): string => (n === 0.1 ? '1 point' : `${n} ${n === 1 ? 'point' : 'points'}`);
  const ways = c.id === 'lakas' ? POWER_WAYS.map(([name, icon, act]) => way(icon, name, '', act)).join('')
    : (Object.entries(c.each) as [keyof typeof SOURCE, number][]).map(([id, n]) => way(SOURCE[id]![1], SOURCE[id]![0], each(n), SOURCE[id]![2])).join('');
  const top = c.chests.at(-1)!.at;
  const chest = (x: (typeof c.chests)[number], i: number): string => `<li class="${x.state}"><button type="button" data-act="contest-chest:${i}"${x.state === 'ready' ? '' : ' disabled'} aria-label="Chest at ${num(x.at)} points: ${rewardText(x.reward)}. ${x.state === 'ready' ? 'Open it' : x.state === 'open' ? 'Opened' : 'Not yet'}">${gameIcon('chest', 46)}<b>${num(x.at)}</b></button></li>`;
  const now = c.chests.find((x) => x.state !== 'open');
  return `<p class="mid"><b class="gold">${t.gloss[0]!.toUpperCase()}${t.gloss.slice(1)}.</b> ${t.say}</p>
    <section class="panel"><ol class="stakes">${c.chests.map(chest).join('')}</ol>${bar(Math.min(1, c.points / top), 'Points this week')}
      ${now ? `<p class="mid">${now.state === 'ready' ? 'Ready to open' : `${points(now.at - c.points)} to the next chest`}: <b>${rewardText(now.reward)}</b></p>` : note('good', 'You opened all five chests this week.')}</section>
    <section class="panel missions"><b class="gold">${c.id === 'lakas' ? 'Make your kingdom stronger' : 'Earn points'}</b>${c.id === 'lakas' ? `<div class="row"><span>Your power now</span><b class="gold">${num(v.power)}</b></div><small>When your buildings, heroes or equipment add to it, you get as many points. Losses take none away.</small>` : ''}${ways}</section>
    <section class="panel"><b class="gold">Coming next</b><ol class="upcoming">${c.next.map((id, i) => `<li>${gameIcon(CONTEST[id].icon, 34)}<span><b>${CONTEST[id].title}</b><small>${CONTEST[id].gloss}</small></span><small>${i === 0 ? 'Next Monday' : `In ${i + 1} weeks`}</small></li>`).join('')}</ol></section>
    <p class="sub">A new contest begins on Monday at 04:00. If you forget to open a chest, you still get what is in it.</p>`;
}

function board(v: KingdomView, s: ContestState, tab: ContestTab): string {
  const bad = s.problem ? note('warn', ONLINE_PROBLEM[s.problem]) : '';
  if (!s.view) return s.busy ? '<p role="status">Asking the server…</p>' : `${bad}${button('Try again', 'contest-load', { kind: 'primary', wide: true })}`;
  const { top, mine, unions, last, ranked, seconds } = s.view;
  const list = (rows: string, none: string): string => `<section class="panel">${rows ? `<ol class="ranking">${rows}</ol>` : `<p>${none}</p>`}</section>`;
  if (tab === 'unions') return `${bad}<p class="mid">The points of all members together.</p>${list(unions.map((u) => line(u, flag(u.color, u.sign))).join(''), 'No samahan has points yet this week.')}`;
  const you = !ranked ? `<section class="panel"><b class="gold">Join the ranking</b><p>You can open your chests without it. For a place and a prize, choose a ruler name first.</p>${button('Join the ranking', 'ranking', { kind: 'primary', wide: true })}</section>`
    : `<section class="panel"><div class="row"><b>${mine ? `You are in place ${num(mine.place)}` : 'You have no place yet'}</b><b class="gold">${mine ? num(mine.points) : ''}</b></div>${mine ? `<small>If the week ended now: ${prizeOf(v, mine.place)}</small>` : '<small>Earn your first point this week. A kingdom that the server could not confirm has no place.</small>'}</section>`;
  const from = (i: number): number => (v.contest.prizes[i - 1]?.to ?? 0) + 1;
  const prizes = v.contest.prizes.map((p, i) => `<li><b>${p.to === null ? `From ${from(i)}` : p.to === from(i) ? `${p.to}` : `${from(i)} to ${p.to}`}</b><small>${rewardText(p.reward)}</small></li>`).join('');
  const before = last.top.length ? `<section class="panel"><b class="gold">Best of last week</b><ol class="ranking">${last.top.map((r) => line(r)).join('')}</ol></section>` : '';
  return `${bad}${you}${list(top.map((r) => line(r)).join(''), 'Nobody has points yet this week. You can be the first.')}
    <section class="panel"><b class="gold">Prizes for your place</b><ol class="place-prizes">${prizes}</ol></section>${before}
    <p class="sub">The ranking closes in ${clock(seconds)}, on Monday at 04:00 Philippine time. If two rulers are equal, the first to get there stands higher. Take your prize during the week after.</p>`;
}
