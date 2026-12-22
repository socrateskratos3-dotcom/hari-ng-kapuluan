import type { KingdomView, MissionId } from '../../application';
import { bar, button, icon, note } from '../components/parts';
import { clock, num, rewardText } from '../text';

/** What to do, and the button that leads there. */
const MISSION: Record<MissionId, readonly [name: string, act: string]> = {
  collect: ['Harvest Palay', 'building:palayan'], upgrade: ['Improve a building', 'tab:kingdom'], train: ['Train troops', 'army'],
  win: ['Win battles', 'tab:campaign'], hatol: ['Judge a petition', 'judge'], aral: ['Use Aral on a hero', 'tab:heroes'], summon: ['Call a hero', 'summons'], gear: ['Make or improve equipment', 'smithy'], expedition: ['Send a ship to sea', 'sea'], trade: ['Trade with a neighbor', 'trade'], envoy: ['Send an envoy', 'neighbors'], gift: ['Send a gift to a neighbor', 'neighbors'],
};
export function missionsSheet(v: KingdomView): [string, string] {
  const m = v.missions;
  if (m.list.length === 0) return ['Daily missions', note('info', `Daily missions begin at Kingdom ${m.unlockKL}.`)];
  const mission = (x: (typeof m.list)[number]): string => `<div class="mission${x.claimed ? ' over' : ''}"><div><div class="row"><b>${MISSION[x.id][0]}</b><small>${num(Math.floor(x.progress))} / ${num(x.target)}</small></div>${bar(x.progress / x.target, MISSION[x.id][0])}</div>
    ${x.claimed ? `<span class="tick">${icon('i-check', 22, 'gold')}<span class="sr">Claimed</span></span>` : x.done ? button('Claim', `claim:${x.id}`, { kind: 'primary' }) : button('Go', MISSION[x.id][1])}</div>`;
  const chest = (c: (typeof m.chests)[number]): string => `<div class="mission${c.state === 'open' ? ' over' : ''}"><div><b class="gold">${c.at} points</b><br><small>${rewardText(c.reward)}</small></div>
    ${c.state === 'open' ? `<span class="tick">${icon('i-check', 22, 'gold')}<span class="sr">Opened</span></span>` : c.state === 'ready' ? button('Open', `chest:${c.at}`, { kind: 'primary' }) : `<span class="tick">${icon('i-lock', 18)}<span class="sr">Not yet</span></span>`}</div>`;
  const over = m.chests.every((c) => c.state === 'open');
  return ['Daily missions', `<div class="row"><span>Points today</span><b class="gold">${m.points} / 100</b></div>${bar(m.points / 100, 'Points today')}
    ${over ? note('good', 'Everything is done for today. New missions come after the reset.') : m.ready > 1 ? button('Claim all', 'claim-all', { kind: 'primary', wide: true }) : ''}
    <section class="panel missions">${m.list.map(mission).join('')}</section>
    <section class="panel missions"><b class="gold">Chests</b><small>Each mission gives ${m.pointsEach} points.</small>${m.chests.map(chest).join('')}</section>
    <p class="sub">New missions in ${clock(m.resetSeconds)}. If you forget to claim, finished missions and earned chests are given to you at the reset. What your storage cannot hold is lost.</p>
    <p class="sub">The reset is at 04:00 in the time zone you started in. Husay Tokens raise skills on a hero’s page. You have ${v.inventory.perlas} Perlas, which have no use in this version yet.</p>`];
}
