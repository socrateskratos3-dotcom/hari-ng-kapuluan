import type { FeatGroup, KingdomView, MissionId, WeeklyId } from '../../application';
import { bar, button, icon, note } from '../components/parts';
import { FEAT, FEAT_GROUP } from '../feat-text';
import { gameIcon } from '../live/icons';
import { BLD, clock, num, rewardText, span } from '../text';

/** What to do, and the button that leads there. */
const MISSION: Record<MissionId, readonly [name: string, act: string]> = {
  collect: ['Harvest Palay', 'building:palayan'], upgrade: ['Improve a building', 'tab:kingdom'], train: ['Train troops', 'army'],
  win: ['Win battles', 'tab:campaign'], hatol: ['Judge a petition', 'judge'], aral: ['Use Aral on a hero', 'tab:heroes'], summon: ['Call a hero', 'summons'], gear: ['Make or improve equipment', 'smithy'], expedition: ['Send a ship to sea', 'sea'], trade: ['Trade with a neighbor', 'trade'], envoy: ['Send an envoy', 'neighbors'], gift: ['Send a gift to a neighbor', 'neighbors'],
};
const WEEKLY: Record<WeeklyId, readonly [name: string, act: string]> = {
  win: ['Win battles', 'tab:campaign'], expedition: ['Finish expeditions', 'sea'], bond: ['Gain Ugnayan with one people', 'neighbors'],
};
export type MissionTab = 'daily' | 'weekly' | 'login' | 'feats';
const TABS: readonly (readonly [MissionTab, string])[] = [['daily', 'Daily'], ['weekly', 'Weekly'], ['login', 'Login'], ['feats', 'Goals']];
const tick = (label: string): string => `<span class="tick">${icon('i-check', 22, 'gold')}<span class="sr">${label}</span></span>`;
/** Things to claim on all four pages. */
export const missionsReady = (m: KingdomView['missions']): number => m.ready + m.week.ready + (m.login.ready ? 1 : 0) + m.feats.ready;

export function missionsSheet(v: KingdomView, tab: MissionTab, group?: FeatGroup): [string, string] {
  const m = v.missions;
  const ready = { daily: m.ready, weekly: m.week.ready, login: m.login.ready ? 1 : 0, feats: m.feats.ready };
  const tabs = `<div class="pages four" role="group" aria-label="Missions">${TABS.map(([id, name]) => `<button type="button" data-act="missions-tab:${id}" aria-pressed="${id === tab}">${name}${ready[id] > 0 ? ` <b class="count">${ready[id]}<span class="sr"> to claim</span></b>` : ''}</button>`).join('')}</div>`;
  return ['Missions', tabs + (tab === 'daily' ? daily(v) : tab === 'weekly' ? weekly(v) : tab === 'login' ? login(v) : feats(v, group))];
}

const days = (seconds: number): string => {
  const n = Math.floor(seconds / 86_400);
  return n === 0 ? span(seconds * 1000) : `${n} ${n === 1 ? 'day' : 'days'} ${Math.floor((seconds % 86_400) / 3600)} h`;
};
function weekly(v: KingdomView): string {
  const w = v.missions.week;
  const row = (x: (typeof w.list)[number]): string => {
    const [name, act] = WEEKLY[x.id];
    const why = v.kingdomLevel < x.needsKL ? `Opens at Kingdom ${x.needsKL}` : x.needs ? `Build ${BLD[x.needs][0]} first` : '';
    return `<div class="mission${x.state === 'claimed' ? ' over' : ''}"><div><div class="row"><b>${name}</b><small>${num(Math.floor(x.progress))} / ${num(x.target)}</small></div>${x.state === 'locked' ? `<small>${why}</small>` : bar(x.progress / x.target, name)}</div>
      ${x.state === 'claimed' ? tick('Claimed') : x.state === 'locked' ? `<span class="tick">${icon('i-lock', 18)}<span class="sr">Not yet</span></span>` : x.state === 'ready' ? button('Claim', `weekly:${x.id}`, { kind: 'primary' }) : button('Go', act)}</div>`;
  };
  return `<p>Each mission gives <b class="gold">${rewardText(w.reward)}</b>.</p>${w.list.every((x) => x.state === 'claimed') ? note('good', 'Everything is done for this week. New missions come on Monday.') : ''}
    <section class="panel missions">${w.list.map(row).join('')}</section>
    <p class="sub">New missions in ${days(w.resetSeconds)}, on Monday at 04:00 in the time zone you started in. If you forget to claim, finished missions are given to you then.</p>
    <p class="sub">Campaign battles count, and repeat wins too. Arena battles do not. A ship counts when you welcome it home, even if the voyage failed.</p>`;
}

function login(v: KingdomView): string {
  const { ready, days: gifts } = v.missions.login;
  const day = (d: (typeof gifts)[number], i: number): string => `<li class="${d.state}"${d.state === 'today' ? ' aria-current="true"' : ''}><b>Day ${i + 1}</b><small>${rewardText(d.reward)}</small>${d.state === 'taken' ? tick('Received') : ''}</li>`;
  return `<p>One gift for each day you visit. A missed day only pauses the calendar, so you never lose your place.</p>
    <ol class="gifts">${gifts.map(day).join('')}</ol>
    ${ready ? button('Take today’s gift', 'login-gift', { kind: 'primary', wide: true }) : note('good', `You have today’s gift. The next one is ready in ${clock(v.missions.resetSeconds)}.`)}
    <p class="sub">After Day 7 the calendar starts again. What your storage cannot hold is lost.</p>`;
}

function daily(v: KingdomView): string {
  const m = v.missions;
  if (m.list.length === 0) return note('info', `Daily missions begin at Kingdom ${m.unlockKL}.`);
  const mission = (x: (typeof m.list)[number]): string => `<div class="mission${x.claimed ? ' over' : ''}"><div><div class="row"><b>${MISSION[x.id][0]}</b><small>${num(Math.floor(x.progress))} / ${num(x.target)}</small></div>${bar(x.progress / x.target, MISSION[x.id][0])}</div>
    ${x.claimed ? tick('Claimed') : x.done ? button('Claim', `claim:${x.id}`, { kind: 'primary' }) : button('Go', MISSION[x.id][1])}</div>`;
  const chest = (c: (typeof m.chests)[number]): string => `<div class="mission${c.state === 'open' ? ' over' : ''}"><div><b class="gold">${c.at} points</b><br><small>${rewardText(c.reward)}</small></div>
    ${c.state === 'open' ? tick('Opened') : c.state === 'ready' ? button('Open', `chest:${c.at}`, { kind: 'primary' }) : `<span class="tick">${icon('i-lock', 18)}<span class="sr">Not yet</span></span>`}</div>`;
  const over = m.chests.every((c) => c.state === 'open');
  return `<div class="row"><span>Points today</span><b class="gold">${m.points} / 100</b></div>${bar(m.points / 100, 'Points today')}
    ${over ? note('good', 'Everything is done for today. New missions come after the reset.') : m.ready > 1 ? button('Claim all', 'claim-all', { kind: 'primary', wide: true }) : ''}
    <section class="panel missions">${m.list.map(mission).join('')}</section>
    <section class="panel missions"><b class="gold">Chests</b><small>Each mission gives ${m.pointsEach} points.</small>${m.chests.map(chest).join('')}</section>
    <p class="sub">New missions in ${clock(m.resetSeconds)}. If you forget to claim, finished missions and earned chests are given to you at the reset. What your storage cannot hold is lost.</p>
    <p class="sub">The reset is at 04:00 in the time zone you started in. Husay Tokens raise skills on a hero’s page. You have ${v.inventory.perlas} Perlas, which have no use in this version yet.</p>`;
}

/** The 30 achievements, one of six kinds at a time. */
function feats(v: KingdomView, chosen?: FeatGroup): string {
  const { list, ready, xp } = v.missions.feats;
  const groups = Object.keys(FEAT_GROUP) as FeatGroup[];
  const of = (g: FeatGroup, state?: string): typeof list => list.filter((x) => x.group === g && (!state || x.state === state));
  const group = chosen ?? groups.find((g) => of(g, 'ready').length > 0) ?? groups.find((g) => of(g, 'open').length > 0) ?? 'kaharian';
  const had = list.filter((x) => x.state === 'claimed').length;
  const kind = (g: FeatGroup): string => {
    const [name, gloss, art] = FEAT_GROUP[g];
    const wait = of(g, 'ready').length;
    return `<button type="button" data-act="feats:${g}" aria-pressed="${g === group}">${gameIcon(art, 46)}<b>${name}</b><small>${gloss} ${of(g, 'claimed').length}/${of(g).length}</small>${wait > 0 ? `<b class="count">${wait}<span class="sr"> to claim</span></b>` : ''}</button>`;
  };
  const row = (x: (typeof list)[number]): string => {
    const [name, how, act] = FEAT[x.id];
    return `<div class="feat ${x.state}"><i class="seal" aria-hidden="true">${icon(x.state === 'claimed' ? 'i-check' : 'i-star', 24)}</i><div><b>${name}</b><small>${how}</small>
      ${x.state === 'claimed' ? '' : `<div class="row">${bar(x.progress / x.target, how)}<small>${num(x.progress)}/${num(x.target)}</small></div>`}<small class="gold">${xp} XP · ${rewardText(x.reward)}</small></div>
      ${x.state === 'claimed' ? '<span class="sr">Claimed</span>' : x.state === 'ready' ? button('Claim', `feat:${x.id}`, { kind: 'primary' }) : button('Go', act)}</div>`;
  };
  return `<div class="row"><h3>Achievements</h3><b class="gold">${had} / ${list.length}</b></div>${bar(had / list.length, 'Achievements')}
    ${ready > 1 ? button(`Claim all ${ready}`, 'feat-all', { kind: 'primary', wide: true }) : ''}
    <div class="feat-kinds" role="group" aria-label="Kinds of achievements">${groups.map(kind).join('')}</div>
    <section class="panel feats">${(['ready', 'open', 'claimed'] as const).flatMap((s) => of(group, s)).map(row).join('')}</section>
    <p class="sub">Each achievement can be claimed once and stays forever. XP is for your Ruler Level. A voyage counts when you welcome the ship home. Arena battles do not count as wins. What your storage cannot hold is lost.</p>
    <p class="sub">You have ${v.inventory.perlas} Perlas. They have no use in this version yet.</p>`;
}
