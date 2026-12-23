import type { ArenaArmy, ArenaResult, ArenaRival, ArenaView, FormationId, KingdomView, MarchView, OnlineProblem, Refusal, TroopCounts } from '../../application';
import { showcase } from './showcase';
import { TROOP_TYPES, troopTotal } from '../../application';
import { painting } from '../art';
import { bar, button, note, plain, troopArt } from '../components/parts';
import { ONLINE_PROBLEM } from '../gate';
import { FRM, HERO, TRP, num, refusalText, span } from '../text';
import { march } from './screens';

export interface ArenaState { readonly view: ArenaView | null; readonly busy: boolean; readonly problem: OnlineProblem | null }

/** PROVISIONAL - NOT CANON: titles by place. */
const title = (place: number): string => (place === 1 ? 'Champion of the Arena' : place <= 3 ? 'Master of the Arena' : place <= 10 ? 'Veteran of the Arena' : '');
const points = (n: number): string => `${num(n)} ${n === 1 ? 'point' : 'points'}`;
const signed = (n: number): string => `${n < 0 ? '−' : '+'}${Math.abs(n)}`;
export const mix = (a: ArenaArmy): string => `<div class="mix">${TROOP_TYPES.filter((t) => a.troops[t] > 0).map((t) => `<div>${troopArt(t)}<b>${num(a.troops[t])}</b><small>${TRP[t][0]}</small></div>`).join('')}</div>`;

const battles = (log: NonNullable<ArenaState['view']>['log'], name = 'Latest battles'): string => log.length === 0 ? '' : `<section class="panel"><b class="gold">${name}</b>${log.map((b) => {
    const who = b.name === null ? 'a ruler who left' : plain(b.name);
    return `<div class="row"><div>${b.attacked ? `You attacked ${who}` : `${b.name === null ? 'A ruler who left' : who} attacked you`} and ${b.won === b.attacked ? 'won' : 'lost'}<br><small class="sub">${b.agoSeconds < 60 ? 'Just now' : `${span(b.agoSeconds * 1000)} ago`}</small></div><b class="${b.change < 0 ? 'bad' : 'gold'}">${signed(b.change)}</b></div>`;
  }).join('')}</section>`;
/** What happened while the player was away, for the letters. */
export const arenaNews = (s: ArenaState): string => (s.view ? battles(s.view.log.filter((b) => !b.attacked), 'News from the Arena') : '');

export function arenaSheet(s: ArenaState): [string, string] {
  const bad = s.problem ? note('warn', ONLINE_PROBLEM[s.problem]) : '';
  if (!s.view) return ['Arena', s.busy ? '<p role="status">Asking the server…</p>' : `${bad}${button('Try again', 'arena-load', { kind: 'primary', wide: true })}`];
  const { ranked, mine, offers, top, log, left } = s.view;
  const about = '<p>Attack the armies of other rulers, who do not need to be online. Nobody loses troops or resources here: you fight for points and a title.</p>';
  if (!ranked) return ['Arena', `${about}${bad}${note('info', ONLINE_PROBLEM.not_ranked)}${button('Open the ranking', 'ranking', { kind: 'primary', wide: true })}`];
  const you = !mine ? `${about}<section class="panel"><b class="gold">Your defending army</b><p>Choose the army that other rulers will face. After that, you can attack too.</p>${button('Choose my defenders', 'arena-army', { kind: 'primary', wide: true })}</section>`
    : `<section class="panel"><div class="row"><b class="gold">${points(mine.points)}</b><b>${mine.place ? `Place ${mine.place}` : ''}</b></div>${mine.place && title(mine.place) ? `<p>${title(mine.place)}</p>` : ''}
      <div class="row"><span>Battles left today</span><b>${left} / 5</b></div></section>`;
  const rival = (r: ArenaRival): string => `<section class="panel foe"><div class="rival">${painting(r.army.leader, '', '', true)}<span><b class="gold">${plain(r.name)}</b><small>Kingdom ${r.level} · ${points(r.points)}</small></span>${button('Attack', `arena-prep:${r.tag}`, { kind: 'primary', off: left === 0 })}</div></section>`;
  const fights = !mine ? '' : `<section><h3>Rulers you can attack</h3>${left === 0 ? note('info', 'You have used all your battles for today. New ones come at 04:00, Philippine time.') : ''}${offers.map(rival).join('') || note('info', 'No ruler near your Kingdom Level is waiting now. You can fight each ruler once a day.')}</section>`;
  const army = !mine ? '' : `<section class="panel"><b class="gold">Your defending army</b><p>${HERO[mine.army.leader]} leads ${num(troopTotal(mine.army.troops))} troops in ${FRM[mine.army.formation][0]}.</p>${mix(mine.army)}<p class="sub">It stays as strong as on the day you chose it. Choose again when your army grows.</p>${button('Change my defenders', 'arena-army', { wide: true })}</section>`;
  const past = battles(log);
  const best = `<section class="panel"><b class="gold">Best this month</b>${top.length ? `<ol class="ranking">${top.map((r) => `<li class="${r.me ? 'me' : ''}"><b>${r.place}</b><span><b>${plain(r.name)}</b><small>${title(r.place)}</small></span><b class="gold">${num(r.points)}</b></li>`).join('')}</ol>` : '<p>No army defends here yet.</p>'}<p class="sub">Everyone starts again at 1,000 points in ${span(s.view.seasonEnds * 1000)}.</p></section>`;
  return ['Arena', `${bad}${you}${fights}${past}${army}${best}`];
}

/** `rival` is null when the player chooses the defending army. */
export function arenaPrepSheet(v: KingdomView, rival: ArenaRival | null, army: TroopCounts, formation: FormationId, p: MarchView, refusal: Refusal | null, s: ArenaState): [string, string] {
  const m = march(v, army, formation, p);
  const foe = !rival ? '<p>These troops defend while you are away. They also stay in your kingdom, and you can still use them.</p>'
    : `<section class="panel foe"><div class="row"><b>${HERO[rival.army.leader]} leads</b><b>${num(troopTotal(rival.army.troops))} troops</b></div>${mix(rival.army)}<p class="sub">Formation: ${FRM[rival.army.formation][0]}</p></section>`;
  const act = refusal?.code === 'COMMANDER_AWAY' ? '' : button(s.busy ? 'One moment…' : rival ? 'Battle!' : 'Defend with this army', 'arena-go', { kind: 'primary', wide: true, off: s.busy || refusal !== null });
  return [rival ? plain(rival.name) : 'Your defending army', `${foe}${m.leaders}${m.team}${m.rows}${m.hurt}${m.forms}
    <div class="stick">${s.problem ? note('warn', ONLINE_PROBLEM[s.problem]) : refusal ? note('warn', refusalText(refusal)) : ''}${act}</div>`];
}

export function arenaResultScreen(r: ArenaResult): string {
  const { result: b, rival, own } = r.report;
  const won = b.winner === 'player';
  return `<div class="body results ${won ? 'won' : 'lost'}">${showcase(r.report.leader, won ? 'dakila' : 'karaniwan')}<h2>${won ? 'Victory' : 'Defeat'}</h2><p>Against ${plain(rival?.name ?? '')} · ${b.rounds} ${b.rounds === 1 ? 'round' : 'rounds'}${b.reason === 'round_limit' ? ' · time ran out' : ''}</p>
    <div class="panel"><div class="row"><b class="gold">${signed(r.change)} Arena points</b><b>${points(r.points)}</b></div></div>
    <div class="panel"><div class="row"><span>Your army’s strength left</span><b>${Math.round(b.player.hpPct * 100)}%</b></div>${bar(b.player.hpPct, 'Your strength left')}<div class="row"><span>Enemy strength left</span><b>${Math.round(b.enemy.hpPct * 100)}%</b></div>${bar(b.enemy.hpPct, 'Enemy strength left', 'red')}
    <p class="sub">${num(troopTotal(own.standing))} of ${num(troopTotal(own.sent))} troops were still standing. All of them go home unhurt.</p></div>${button('Back to the Arena', 'arena-back', { kind: 'primary', wide: true })}</div>`;
}
