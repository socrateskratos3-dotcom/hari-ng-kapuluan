import type { BattleReport, FormationId, KingdomView, MarchView, OnlineProblem, Refusal, SamahanView, TroopCounts, WarView } from '../../application';
import { troopTotal } from '../../application';
import { hallArt, painting, ART } from '../art';
import { bar, button, note, plain } from '../components/parts';
import { ONLINE_PROBLEM } from '../gate';
import { live } from '../live/live';
import { COLORS, GIANT, SIGNS } from '../samahan-text';
import { BLD, num, refusalText, rewardText, span } from '../text';
import { march } from './screens';
import { warCalls, warCard, warPage } from './war';
import { showcase } from './showcase';

export interface SamahanState { readonly view: SamahanView | null; /** Null until the server has answered. */ readonly war: WarView | null; readonly busy: boolean; readonly problem: OnlineProblem | null }
export type SamahanTab = 'hall' | 'giant' | 'war' | 'people';
/** The banner and the door that are being chosen. */
export interface Flag { readonly color: number; readonly sign: number; readonly open: boolean }
type Mine = NonNullable<SamahanView['mine']>;

/** Drawn like woven cloth: the sign in the middle, bands above and below. */
const SHAPE = [
  '<circle cx="50" cy="58" r="13"/><path d="M50 34v9M50 73v9M26 58h9M65 58h9M33 41l6 6M61 69l6 6M67 41l-6 6M39 69l-6 6" stroke-width="5" stroke-linecap="round"/>',
  '<path d="M22 66q28 18 56 0l-7 13H29zM49 62V32q18 12 20 28zM45 60V40q-13 8-15 19z"/>',
  '<path d="M22 60q0-22 24-22 16 0 16 14-4-8-11-6-7 3-4 11 5 9 31 7v14H22z"/>',
  '<path d="M18 78l22-38 11 17 8-10 23 31z"/>',
  '<path d="M50 84V44" stroke-width="4"/><path d="M50 32q9 7 0 17-9-10 0-17zM36 42q12 1 12 13-13-1-12-13zM64 42q-12 1-12 13 13-1 12-13zM34 58q14 0 14 13-14 0-14-13zM66 58q-14 0-14 13 14 0 14-13z"/>',
  '<path d="M50 32l8 17 19 2-14 13 4 18-17-9-17 9 4-18-14-13 19-2z"/>',
];
export function flag(color: number, sign: number, cls = ''): string {
  const [name, top, low] = COLORS[color] ?? COLORS[0];
  const teeth = (y: number): string => `<path d="M8 ${y}${Array.from({ length: 7 }, (_, i) => `l6 ${i % 2 ? 7 : -7}l6 ${i % 2 ? -7 : 7}`).join('')}" fill="none" stroke="#ffe3a0" stroke-width="2"/>`;
  return `<svg class="flag ${cls}" viewBox="0 0 100 124" role="img" aria-label="${name} banner with a ${(SIGNS[sign] ?? SIGNS[0]).toLowerCase()}"><rect x="2" y="0" width="96" height="6" rx="3" fill="#7a4a1c"/><path d="M8 5h84v104l-21-9-21 16-21-16-21 9z" fill="${low}"/><path d="M8 5h84v82L50 104 8 87z" fill="${top}"/><path d="M8 5h84v104l-21-9-21 16-21-16-21 9z" fill="none" stroke="#f0c65a" stroke-width="2.5"/>${teeth(17)}${teeth(93)}<g fill="#ffe9ad" stroke="#ffe9ad">${SHAPE[sign] ?? SHAPE[0]}</g></svg>`;
}
const until = (seconds: number): string => (seconds >= 172_800 ? `${Math.floor(seconds / 86_400)} days` : span(seconds * 1000));
const who = (name: string | null): string => (name === null ? 'A ruler' : plain(name));
const quarters = (hp: number, done: number): number => Math.min(4, Math.floor((done * 4) / hp));
const taken = (v: KingdomView, week: number): number => v.samahan.taken.find((t) => t.week === week)?.tiers ?? 0;
/** Rewards from the giant that wait for the player. */
export const spoils = (v: KingdomView, s: SamahanState): SamahanView['rewards'] => (s.view?.rewards ?? []).filter((r) => r.tiers > taken(v, r.week));
/** Members who still need this player's hand. */
const needy = (m: Mine, max: number): number => m.builds.filter((b) => !b.me && !b.helped && b.helps < max).length;
/** How many things wait in the hall. */
export function samahanCalls(v: KingdomView, s: SamahanState): number {
  const m = s.view?.mine;
  return spoils(v, s).length + warCalls(v, s.war) + (m ? Number(needy(m, v.samahan.helps) > 0) + m.requests.length + Number(m.giant.left > 0 && m.giant.done < m.giant.hp) : 0);
}

const problem = (s: SamahanState): string => (s.problem ? note('warn', ONLINE_PROBLEM[s.problem]) : '');
const prizes = (v: KingdomView, s: SamahanState): string => spoils(v, s).map((r) => `<section class="panel secret"><b class="gold">The giant’s gifts</b><p>Your samahan has earned ${r.tiers - taken(v, r.week) === 1 ? 'a reward' : `${r.tiers - taken(v, r.week)} rewards`}${r.week === s.view?.mine?.giant.week ? '' : ' last week'}.</p>${button('Take them', `giant-take:${r.week}`, { kind: 'primary', wide: true })}</section>`).join('');

export function samahanSheet(v: KingdomView, s: SamahanState, tab: SamahanTab, warOurs = false): [string, string] {
  if (!s.view) return ['Samahan', s.busy ? '<p role="status">Asking the server…</p>' : `${problem(s)}${button('Try again', 'samahan-load', { kind: 'primary', wide: true })}`];
  const m = s.view.mine;
  const top = live('hall', hallArt, 'showcase evening', 'An open meeting hall above a harbor, with cloths from many kingdoms');
  if (!m) {
    const about = '<p>A samahan is a union of rulers. You help each other build, and every week you face a giant together.</p>';
    if (!s.view.ranked) return ['Samahan', `${top}${about}${problem(s)}${note('info', ONLINE_PROBLEM.not_ranked)}${button('Open the ranking', 'ranking', { kind: 'primary', wide: true })}${prizes(v, s)}`];
    const small = v.kingdomLevel < v.samahan.foundKL;
    const list = s.view.list.map((x) => `<div class="panel union">${flag(x.color, x.sign)}<span><b>${plain(x.name)}</b><small>${x.size} of ${v.samahan.members} members · about Kingdom ${x.level}</small><small>${x.open ? 'Open to everyone' : 'The chief decides'}</small></span>${button(x.asked ? 'Take back' : x.open ? 'Join' : 'Ask', `samahan-join:${x.id}`, { kind: x.asked ? 'plain' : 'primary', off: s.busy })}</div>`).join('');
    return ['Samahan', `${top}${about}${problem(s)}${prizes(v, s)}${small ? note('info', `From Kingdom ${v.samahan.foundKL}, you can found your own.`) : button('Found my own', 'samahan-new', { kind: 'primary', wide: true })}<h3>Looking for members</h3>${list || note('info', 'No samahan has room now. You can be the first to found one.')}`];
  }
  const g = m.giant;
  const waiting = needy(m, v.samahan.helps);
  const tabs = `<div class="pages four" role="group" aria-label="Samahan">${([['hall', 'Hall', waiting], ['giant', 'Giant', spoils(v, s).length], ['war', 'War', warCalls(v, s.war)], ['people', 'Members', m.requests.length]] as const).map(([id, name, n]) => `<button type="button" data-act="samahan-tab:${id}" aria-pressed="${id === tab}">${name}${n > 0 ? ` <em>${n}</em>` : ''}</button>`).join('')}</div>`;
  if (tab === 'giant') return [m.name, `${tabs}<div class="tab" data-key="giant">${giantPage(v, m, s)}</div>`];
  if (tab === 'war') return [m.name, `${tabs}<div class="tab" data-key="war">${problem(s)}${warPage(v, m, s.war, s.busy, warOurs)}</div>`];
  if (tab === 'people') return [m.name, `${tabs}<div class="tab" data-key="people">${problem(s)}${peoplePage(m, s, v.samahan.members)}</div>`];
  const mine = m.builds.find((b) => b.me);
  const work = v.buildings.find((b) => b.secondsLeft !== null);
  const own = mine && work && mine.building === work.id ? `<p>${mine.helps} of ${v.samahan.helps} members have helped with your ${BLD[mine.building][0]}.</p>${bar(mine.helps / v.samahan.helps, 'Help received')}`
    : work ? `<p>Your ${BLD[work.id][0]} is being built. Each member who helps takes over ${Math.round(v.samahan.helpEach * 100)}% of the work.</p>${button('Ask for help', 'samahan-ask', { kind: 'primary', wide: true, off: s.busy })}`
      : '<p>Nothing is being built in your kingdom. When you build, you can ask for help here.</p>';
  const others = m.builds.filter((b) => !b.me).map((b) => `<div class="row"><span><b>${who(b.name)}</b><br><small class="sub">${BLD[b.building]?.[0] ?? 'A building'}, level ${b.level}</small></span><b class="${b.helped ? 'good' : 'gold'}">${b.helped ? 'You helped' : `${b.helps} of ${v.samahan.helps}`}</b></div>`).join('');
  return [m.name, `${tabs}<div class="tab" data-key="hall"><div class="hall">${top}${flag(m.color, m.sign, 'large')}</div>${problem(s)}${prizes(v, s)}
    <button type="button" class="behind-card giant-card" data-act="samahan-tab:giant"><i class="behind" style="background-image:url('${ART[g.id]}')"></i><span><b>${GIANT[g.id].name}</b><small>${g.done >= g.hp ? 'Driven home this week' : `${Math.ceil((1 - g.done / g.hp) * 100)}% strength left · ${g.left} of ${v.samahan.strikes} battles left today`}</small>${bar(Math.max(0, 1 - g.done / g.hp), 'The giant’s strength', 'red')}</span></button>
    ${warCard(v, m, s.war)}
    <section class="panel"><b class="gold">Your building</b>${own}</section>
    <section class="panel"><b class="gold">They are building</b>${others || '<p>No member needs help now.</p>'}${others ? button(waiting > 0 ? `Help ${waiting === 1 ? 'one ruler' : `${waiting} rulers`}` : 'Everyone is helped', 'samahan-help', { kind: 'primary', wide: true, off: s.busy || waiting === 0 }) : ''}</section></div>`];
}

function giantPage(v: KingdomView, m: Mine, s: SamahanState): string {
  const g = m.giant;
  const t = GIANT[g.id];
  const beaten = g.done >= g.hp;
  const have = quarters(g.hp, g.done);
  const by = 1 + v.samahan.perLevel * (g.level - 1);
  const rewards = v.samahan.rewards.map((r, i) => `<li class="${have > i ? 'now' : ''}"><b>${i === 3 ? 'All' : `${(i + 1) * 25}%`}</b><span>${rewardText({ resources: Object.fromEntries(Object.entries(r.resources).map(([k, n]) => [k, Math.round(n * by)])), items: r.items })}</span></li>`).join('');
  const best = [...m.members].filter((x) => x.damage > 0).sort((a, b) => b.damage - a.damage);
  return `${live(`giant|${g.id}`, ART[g.id], 'showcase giant', t.alt)}<h3 class="couple">${t.name}</h3><p class="sub">${t.role} · Level ${g.level}</p>
    <div class="row"><b>${num(g.hp - g.done)}</b><span class="sub">of ${num(g.hp)} strength left</span></div>${bar(1 - g.done / g.hp, 'The giant’s strength', 'red')}
    <p>${beaten ? t.beaten : t.before}</p>${problem(s)}${prizes(v, s)}
    ${beaten ? note('good', `You did it together. The next giant comes in ${until(g.endsSeconds)}.`) : `${button('Fight the giant', 'giant-prep', { kind: 'primary', wide: true, off: g.left === 0 })}<p class="sub">${g.left === 0 ? 'No battles left today. New ones come at 04:00, Philippine time.' : `${g.left} of ${v.samahan.strikes} battles left today.`} It stays for ${until(g.endsSeconds)}. Nobody is hurt, and every hit counts for all of you.</p>`}
    <section class="panel"><b class="gold">Rewards for everyone who fights</b><ol class="floors">${rewards}</ol></section>
    <section class="panel"><b class="gold">This week’s fighters</b>${best.length ? `<ol class="ranking">${best.map((x, i) => `<li class="${x.me ? 'me' : ''}"><b>${i + 1}</b><span><b>${who(x.name)}</b></span><b class="gold">${num(x.damage)}</b></li>`).join('')}</ol>` : '<p>Nobody has fought it yet. Be the first.</p>'}</section>`;
}

function peoplePage(m: Mine, s: SamahanState, max: number): string {
  const asks = m.requests.map((r) => `<div class="row"><span><b>${plain(r.name)}</b><br><small class="sub">Kingdom ${r.level}</small></span><span class="pair">${button('Accept', `samahan-lead:accept:${r.tag}`, { kind: 'primary', off: s.busy })}${button('Refuse', `samahan-lead:refuse:${r.tag}`, { off: s.busy })}</span></div>`).join('');
  const people = m.members.map((x) => `<li class="${x.me ? 'me' : ''}"><b>${x.level}</b><span><b>${who(x.name)}</b><small>${x.chief ? 'Chief' : 'Member'}${x.damage > 0 ? ` · ${num(x.damage)} against the giant` : ''}</small></span>${m.chief && !x.me ? button('Manage', `samahan-member:${x.tag}`) : ''}</li>`).join('');
  return `${asks ? `<section class="panel secret"><b class="gold">They want to join</b>${asks}</section>` : ''}<section class="panel"><div class="row"><b class="gold">Members</b><b>${m.members.length} / ${max}</b></div><ol class="ranking">${people}</ol></section>
    ${m.chief ? button('Change the banner', 'samahan-edit', { wide: true }) : ''}${button('Leave the samahan', 'samahan-leaving', { wide: true })}`;
}
export function memberSheet(s: SamahanState, tag: string): [string, string] {
  const x = s.view?.mine?.members.find((p) => p.tag === tag);
  if (!x) return ['Member', '<p>This ruler is no longer a member.</p>'];
  return [x.name === null ? 'Member' : plain(x.name), `<p>Kingdom ${x.level}</p>${problem(s)}${button('Make this ruler the chief', `samahan-lead:chief:${tag}`, { wide: true, off: s.busy })}${button('Remove from the samahan', `samahan-lead:remove:${tag}`, { kind: 'danger', wide: true, off: s.busy })}<p class="sub">If you make someone else the chief, you become a member.</p>`];
}
export const leavingSheet = (s: SamahanState): [string, string] => ['Leave the samahan?', `<p>${s.view?.mine?.members.length === 1 ? 'You are the last member, so the samahan ends.' : s.view?.mine?.chief ? 'The oldest member becomes the chief.' : 'You can join another one at any time.'}${(s.view?.mine?.members.length ?? 0) > 1 ? ' Your battles against this week’s giant still count for them.' : ''}</p>${problem(s)}${button('Leave', 'samahan-leave', { kind: 'danger', wide: true, off: s.busy })}${button('Stay', 'close', { wide: true })}`];

/** Founding a samahan, or a new banner for the one the player leads. */
export function bannerSheet(s: SamahanState, f: Flag, typed: string): [string, string] {
  const edit = s.view?.mine != null;
  const pick = (kind: 'color' | 'sign', names: readonly string[]): string => `<div class="picks" role="group" aria-label="${kind === 'color' ? 'Color' : 'Sign'}">${names.map((n, i) => `<button type="button" data-act="samahan-${kind}:${i}" aria-pressed="${f[kind] === i}" aria-label="${n}">${kind === 'color' ? flag(i, f.sign) : flag(f.color, i)}</button>`).join('')}</div>`;
  return [edit ? 'Your banner' : 'Found a samahan', `<div class="hall">${live('hall', hallArt, 'showcase evening', 'The meeting hall')}${flag(f.color, f.sign, 'large')}</div>
    ${edit ? '' : '<label for="union">Name</label><input id="union" maxlength="20" autocomplete="off" spellcheck="false"><p class="sub">3 to 20 letters. Everyone can see it. It cannot be changed later.</p>'}
    <h3>Color</h3>${pick('color', COLORS.map((c) => c[0]))}<h3>Sign</h3>${pick('sign', SIGNS)}
    <h3>Who may join?</h3><div class="pages two" role="group" aria-label="Who may join">${[[1, 'Everyone'], [0, 'I decide']].map(([x, n]) => `<button type="button" data-act="samahan-open:${x}" aria-pressed="${Number(f.open) === x}">${n}</button>`).join('')}</div>
    ${problem(s)}${button(s.busy ? 'One moment…' : edit ? 'Save' : 'Raise the banner', edit ? 'samahan-save' : 'samahan-found', { kind: 'primary', wide: true, off: s.busy || (!edit && typed.trim().length < 3) })}`];
}

export function giantPrepSheet(v: KingdomView, army: TroopCounts, formation: FormationId, p: MarchView, refusal: Refusal | null, s: SamahanState): [string, string] {
  const g = s.view?.mine?.giant;
  if (!g) return ['The giant', ''];
  const t = GIANT[g.id];
  const m = march(v, army, formation, p);
  const act = refusal?.code === 'COMMANDER_AWAY' ? '' : button(s.busy ? 'One moment…' : 'Battle!', 'giant-go', { kind: 'primary', wide: true, off: s.busy || refusal !== null });
  return [t.name, `<section class="boss">${painting(g.id, 'large')}<p>No single army can stop it. Do as much damage as you can, and the next ruler goes on from there.</p></section>${m.leaders}${m.team}${m.rows}${m.hurt}${m.forms}
    <div class="stick">${s.problem ? note('warn', ONLINE_PROBLEM[s.problem]) : refusal ? note('warn', refusalText(refusal)) : ''}${act}</div>`];
}
export function giantResultScreen(r: BattleReport): string {
  const g = r.giant!;
  const t = GIANT[g.id];
  const done = Math.min(g.hp, g.before + g.damage);
  const beaten = done >= g.hp;
  const more = quarters(g.hp, done) - quarters(g.hp, g.before);
  return `<div class="body results won">${showcase(r.leader, 'dakila')}<h2>${beaten ? 'It goes home!' : num(g.damage)}</h2><p>${beaten ? `${num(g.damage)} damage, and ${t.name} has had enough` : `damage to ${t.name}`} · ${r.result.rounds} ${r.result.rounds === 1 ? 'round' : 'rounds'}</p>
    <div class="panel"><div class="row"><span>${t.name}</span><b>${num(g.hp - done)} left</b></div>${bar(1 - done / g.hp, 'The giant’s strength', 'red')}<p class="sub">${g.before > 0 ? `Your samahan had done ${num(g.before)} damage before this battle.` : 'You struck first this week.'}</p></div>
    ${beaten ? `<section class="boss">${painting(g.id, 'large')}<p>${t.beaten}</p></section>` : ''}
    ${more > 0 ? note('good', `Your samahan has earned ${more === 1 ? 'a new reward' : `${more} new rewards`} for everyone who fights this week.`) : ''}
    <div class="panel"><p>${troopTotal(r.own.standing) > 0 ? `${num(troopTotal(r.own.standing))} of ${num(troopTotal(r.own.sent))} troops were still standing.` : 'Your army fought until nobody could lift a shield.'} All of them go home unhurt.</p></div>${button('Back to the samahan', 'giant-back', { kind: 'primary', wide: true })}</div>`;
}
