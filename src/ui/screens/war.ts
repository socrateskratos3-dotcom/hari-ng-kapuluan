import type { BattleReport, FormationId, KingdomView, MarchView, Refusal, SamahanView, TroopCounts, WarFighter, WarView } from '../../application';
import { troopTotal, warOutcome } from '../../application';
import { MAPS, fieldArt, painting, seaPicture } from '../art';
import { bar, button, note, plain } from '../components/parts';
import { ONLINE_PROBLEM } from '../gate';
import { FRM, HERO, num, refusalText, rewardText, span } from '../text';
import { WAR } from '../war-text';
import { mix } from './arena';
import { flag, type SamahanState } from './samahan';
import { march } from './screens';
import { showcase } from './showcase';

type Mine = NonNullable<SamahanView['mine']>;
type War = NonNullable<WarView['war']>;
const who = (name: string | null): string => (name === null ? 'A ruler' : plain(name));
const starRow = (n: number, cls = ''): string => `<span class="war-stars ${cls}" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</span>`;
const count = (n: number, one: string, many = `${one}s`): string => `${num(n)} ${n === 1 ? one : many}`;
/** Rewards of finished wars that wait for the player. */
const gifts = (v: KingdomView, w: WarView | null): WarView['rewards'] => (w?.rewards ?? []).filter((r) => r.war > v.samahan.war.last);
/** Rewards to take, or attacks to make. */
export const warCalls = (v: KingdomView, w: WarView | null): number => gifts(v, w).length + (w?.war ? w.war.left : 0);

/** Both banners, with the stars between them. */
const clash = (m: Mine, w: War): string => `<div class="war-clash" style="--sea:url('${seaPicture}')"><div>${flag(m.color, m.sign)}<b>${plain(m.name)}</b></div>
  <p><strong>${w.us.stars}<i>★</i></strong><small>${span(w.endsSeconds * 1000)} left</small><strong>${w.them.stars}<i>★</i></strong></p><div>${flag(w.foe.color, w.foe.sign)}<b>${plain(w.foe.name)}</b></div></div>`;

/** In the hall, only while there is a war. */
export function warCard(v: KingdomView, m: Mine, w: WarView | null): string {
  if (gifts(v, w).length) return `<button type="button" class="behind-card war-card" data-act="samahan-tab:war">${flag(m.color, m.sign)}<span><b>The war is over</b><small>Gifts wait for you</small></span></button>`;
  if (!w?.war) return '';
  const { foe, us, them, left } = w.war;
  return `<button type="button" class="behind-card war-card" data-act="samahan-tab:war">${flag(foe.color, foe.sign)}<span><b>War with ${plain(foe.name)}</b><small>${us.stars} to ${them.stars} stars · ${left > 0 ? `${count(left, 'attack')} left for you` : `${span(w.war.endsSeconds * 1000)} left`}</small></span></button>`;
}

function field(w: War, ours: boolean): string {
  const token = (f: WarFighter): string => {
    const label = `${who(f.name)}, Kingdom ${f.level}`;
    const inner = `${painting(f.army.leader, '', '', true)}${f.stars === null ? '' : starRow(f.stars)}<b>${who(f.name)}</b><small>Kingdom ${f.level}</small>`;
    const can = !ours && w.fights && w.left > 0 && !f.fought;
    return ours ? `<div class="token ${f.me ? 'me' : ''}">${inner}</div>` : `<button type="button" class="token ${can ? 'can' : ''} ${f.stars === 3 ? 'fallen' : ''}" data-act="war-prep:${f.tag}" aria-label="${label}">${inner}</button>`;
  };
  return `<div class="war-field" style="background-image:linear-gradient(#0a142fa0, #0a142f60 40%, #0a142fd0), url('${ours ? MAPS[1] : fieldArt}')">${w.fighters.filter((f) => f.ours === ours).map(token).join('')}</div>`;
}

export function warPage(v: KingdomView, m: Mine, w: WarView | null, busy: boolean, ours: boolean): string {
  const r = v.samahan.war;
  if (!w) return busy ? '<p role="status">Asking the server…</p>' : note('info', 'Wars are not ready on the server yet. Try again later.');
  const prizes = gifts(v, w).slice(0, 1).map((g) => {
    const t = WAR[warOutcome(g.result)];
    return `<section class="panel secret"><b class="gold">${t.title}</b><p>${t.line}</p><p>You won ${count(g.stars, 'star')} in it.</p>${button('Take the gifts', `war-take:${g.war}`, { kind: 'primary', wide: true })}</section>`;
  }).join('');
  const top = `<section class="panel"><b class="gold">Best samahan this month</b>${w.top.length ? `<ol class="ranking unions">${w.top.map((x) => `<li class="${x.me ? 'me' : ''}"><b>${x.place}</b>${flag(x.color, x.sign)}<span><b>${plain(x.name)}</b><small>${count(x.won, 'war')} won</small></span><b class="gold">${num(x.points)}</b></li>`).join('')}</ol>` : '<p>No samahan has won a war this month. Yours can be the first.</p>'}<p class="sub">A war won gives 3 points, and an even one 1 point.</p></section>`;
  const paid = `<section class="panel"><b class="gold">Gifts for everyone who attacks</b><ol class="floors war-gifts">${(['won', 'even', 'lost'] as const).map((k) => `<li><b>${{ won: 'Won', even: 'Even', lost: 'Lost' }[k]}</b><span>${rewardText(r.rewards[k])}</span></li>`).join('')}</ol><p class="sub">Each star you win yourself adds ${r.dangalPerStar} Dangal.</p></section>`;
  const army = w.army ? '' : note('warn', `You have no defending army, so you cannot join a war. ${w.war ? 'Choose one for the next war.' : ''}`) + button('Choose my defenders', 'arena-army', { kind: w.war ? 'plain' : 'primary', wide: true });
  if (w.war) {
    const x = w.war;
    const own = !x.fights ? note('info', 'You are not one of the fighters in this war. You can still watch it here.')
      : x.left > 0 ? note('info', `You have ${count(x.left, 'attack')} left. Attack a ruler on the other side.`) : note('good', 'You have used your attacks. Now your friends must fight.');
    const log = x.log.map((l) => `<div class="row"><div><b class="${l.ours ? 'good' : 'bad'}">${who(l.by)}</b> attacked ${who(l.on)}<br><small class="sub">${l.agoSeconds < 60 ? 'Just now' : `${span(l.agoSeconds * 1000)} ago`}</small></div>${l.stars > 0 ? starRow(l.stars) : '<b>Held</b>'}</div>`).join('');
    return `${clash(m, x)}${prizes}${own}<div class="pages two" role="group" aria-label="Side"><button type="button" data-act="war-side:0" aria-pressed="${!ours}">Their army</button><button type="button" data-act="war-side:1" aria-pressed="${ours}">Our army</button></div>
      ${field(x, ours)}<p class="sub">The best attack on each ruler counts. If the stars are even, the side whose armies came back stronger wins. Nobody dies.</p>${log ? `<section class="panel"><b class="gold">Latest attacks</b>${log}</section>` : ''}${paid}${top}`;
  }
  const last = w.last ? `<section class="panel union">${flag(w.last.foe.color, w.last.foe.sign)}<span><small>Last war</small><b>${WAR[warOutcome(w.last.result)].title.replace('Your samahan', 'You')}</b><small>${plain(w.last.foe.name)} · ${w.last.us} to ${w.last.them} stars</small></span></section>` : '';
  const few = w.ready < r.min;
  const seek = w.left === 0 ? note('info', 'Your samahan has fought all its wars for this week. New ones come on Monday at 04:00, Philippine time.')
    : w.seeking !== null ? `${note('info', `Your samahan is looking for a rival of about the same strength. The war begins when one is found, also while you are away.`)}${m.chief ? button('Stop looking', 'war-seek:0', { wide: true, off: busy }) : ''}`
      : m.chief ? button('Look for a rival', 'war-seek:1', { kind: 'primary', wide: true, off: busy || few }) : note('info', 'Your chief decides when to look for a rival.');
  return `${prizes}<div class="hall war-gate">${seaView()}${flag(m.color, m.sign, 'large')}</div><p>Two samahan fight for ${r.hours} hours. Each fighter attacks ${r.attacks} rulers of the other side, and every win brings one to three stars.</p>
    <section class="panel"><div class="row"><span>Members who can fight</span><b class="${few ? 'bad' : 'good'}">${w.ready}</b></div><div class="row"><span>Wars left this week</span><b>${w.left} / ${r.perWeek}</b></div>${few ? `<p class="sub">You need at least ${r.min}. Each fighter needs a defending army and a place in the ranking.</p>` : `<p class="sub">Up to ${r.fighters} fight on each side, the highest Kingdom Levels first.</p>`}</section>
    ${army}${seek}${last}${paid}${top}`;
}
const seaView = (): string => `<div class="showcase evening war-sea" role="img" aria-label="A sea passage between high rocks" style="--sea:url('${seaPicture}')"></div>`;

export function warPrepSheet(v: KingdomView, tag: string, army: TroopCounts, formation: FormationId, p: MarchView, refusal: Refusal | null, s: SamahanState): [string, string] {
  const w = s.war?.war;
  const f = w?.fighters.find((x) => x.tag === tag);
  if (!w || !f) return ['The war', note('info', ONLINE_PROBLEM.war_over)];
  const foe = `<section class="panel foe"><div class="row"><b>${HERO[f.army.leader]} leads</b><b>${num(troopTotal(f.army.troops))} troops</b></div>${mix(f.army)}<p class="sub">Kingdom ${f.level} · Formation: ${FRM[f.army.formation][0]}</p>${f.stars === null ? '' : `<div class="row"><span>Best attack so far</span>${starRow(f.stars)}</div>`}</section>`;
  const no = !w.fights ? 'You are not one of the fighters in this war.' : f.fought ? ONLINE_PROBLEM.fought : w.left === 0 ? ONLINE_PROBLEM.no_attacks : null;
  if (no) return [who(f.name), `${foe}${note('info', no)}`];
  const m = march(v, army, formation, p);
  const act = refusal?.code === 'COMMANDER_AWAY' ? '' : button(s.busy ? 'One moment…' : 'Battle!', 'war-go', { kind: 'primary', wide: true, off: s.busy || refusal !== null });
  return [who(f.name), `${foe}${m.leaders}${m.team}${m.rows}${m.hurt}${m.forms}
    <div class="stick">${s.problem ? note('warn', ONLINE_PROBLEM[s.problem]) : refusal ? note('warn', refusalText(refusal)) : ''}${act}</div>`];
}
export function warResultScreen(r: BattleReport): string {
  const { result: b, own } = r;
  const n = r.war!.stars;
  return `<div class="body results ${n > 0 ? 'won' : 'lost'}">${showcase(r.leader, n > 0 ? 'dakila' : 'karaniwan')}<h2>${n > 0 ? 'Victory' : 'They held'}</h2>${starRow(n, 'big')}<p>Against ${plain(r.rival?.name ?? '')} · ${count(b.rounds, 'round')}${b.reason === 'round_limit' ? ' · time ran out' : ''}</p>
    <div class="panel"><div class="row"><span>Your army’s strength left</span><b>${Math.round(b.player.hpPct * 100)}%</b></div>${bar(b.player.hpPct, 'Your strength left')}<div class="row"><span>Enemy strength left</span><b>${Math.round(b.enemy.hpPct * 100)}%</b></div>${bar(b.enemy.hpPct, 'Enemy strength left', 'red')}
    <p class="sub">${n === 3 ? 'Nobody can do better against this ruler.' : 'The more strength you have left, the more stars you win.'} ${num(troopTotal(own.standing))} of ${num(troopTotal(own.sent))} troops were still standing, and all of them go home unhurt.</p></div>${button('Back to the war', 'war-back', { kind: 'primary', wide: true })}</div>`;
}
