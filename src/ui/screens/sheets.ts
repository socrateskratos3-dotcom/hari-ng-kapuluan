import { STRIKE_NAME } from '../hero-text';
import type { KingdomView, ResourceId, WelcomeBack, BattleReport, GameBuildingId, TroopType } from '../../application';
import { troopTotal } from '../../application';
import { button, costRow, icon, note } from '../components/parts';
import { HERO, STRIKE, FOE_STRIKE, heroAt, bossOf, BOSS_SKILL, captainOf, SKILL, BLD, EFFECT, RES, TRP, clock, noticeText, num, rate, refusalText, span } from '../text';

const fmt = (v: number): string => (Number.isInteger(v) ? num(v) : v.toFixed(1));

export function buildingSheet(v: KingdomView, id: GameBuildingId): [title: string, body: string] {
  const b = v.buildings.find((x) => x.id === id);
  if (!b) return ['', ''];
  const [name, gloss, about] = BLD[id];
  const smithy = b.level === 0 ? '' : id === 'pandayan' ? button('Make equipment', 'smithy', { wide: true }) : id === 'pantalan' ? `${button('Trade', 'trade', { wide: true })}${button('Ships and voyages', 'sea', { wide: true })}` : '';
  const head = `<p class="sub">${gloss} · ${b.level > 0 ? `level ${b.level}` : 'not built yet'}</p><p>${about}</p>`;
  if (b.secondsLeft !== null) {
    return [name, `${head}<div class="panel"><div class="row"><b>${b.level > 0 ? `Raising to level ${b.level + 1}` : 'Building'}</b><b class="gold">${clock(b.secondsLeft)}</b></div>
      <div class="bar"><i style="width:${(b.progress * 100).toFixed(1)}%"></i></div></div>${button('Stop work', `ask:cancel:${id}`, { wide: true })}${smithy}`];
  }
  if (!b.next) return [name, `${head}${note('good', 'This building is at its highest level.')}${smithy}`];
  const n = b.next;
  const effects = n.effect.map(([k, a, c]) => `<div class="row"><span>${EFFECT[k][0]}</span><b>${fmt(a)}${EFFECT[k][1]} <span class="gold">→ ${fmt(c)}${EFFECT[k][1]}</span></b></div>`).join('');
  const missing = n.refusal?.code === 'NOT_ENOUGH_RESOURCES' ? n.refusal.missing : null;
  const uses = (n.cost.bakal ?? 0) > 0 && id !== 'bahayHari' && id !== 'sanayan';
  const reserve = uses && v.bakalReserve > 0 ? bakalWarning(v.bakalReserve) : '';
  const verb = b.level > 0 ? `Raise to level ${n.level}` : `Build ${name}`;
  return [name, `${head}<div class="panel">${effects}${costRow(n.cost, missing)}<div class="row"><span>Time</span><b>${n.instant ? 'Ready at once (first time only)' : span(n.timeMs)}</b></div></div>
    ${n.instant ? note('good', 'Your founders left 150 Bakal here. You receive it when Sanayan is finished.') : ''}${n.refusal ? note('warn', refusalText(n.refusal)) : ''}${reserve}
    ${button(verb, `upgrade:${id}`, { kind: 'primary', wide: true, off: n.refusal !== null })}
    ${id === 'sanayan' && b.level > 0 ? button('Open army', 'army', { wide: true }) : ''}${smithy}`];
}
export const bakalWarning = (n: number): string =>
  note('warn', `Keep ${n} Bakal for Bahay-Hari level 2. You need it to unlock the Minahan, and there is no other steady source of Bakal.`);

export function resourceSheet(v: KingdomView, id: ResourceId): [string, string] {
  const r = v.resources.find((x) => x.id === id);
  if (!r) return ['', ''];
  const left = r.cap - r.amount;
  const until = r.perHour > 0 ? (left > 0 ? `Full in ${span((left / r.perHour) * 3_600_000)}` : 'Storage is full. Anything more is lost.')
    : r.perHour < 0 && r.amount > 0 ? `Runs out in ${span((r.amount / -r.perHour) * 3_600_000)}` : 'Not growing';
  const source: Record<ResourceId, string> = {
    palay: 'Palayan grows it. People and troops eat it, including the wounded.', kahoy: 'Kahuyan supplies it.',
    bakal: 'Minahan digs it. You can build the Minahan at Kingdom Level 2.', ginto: 'Your people pay it, and Pantalan earns more.',
    dangal: 'Bulwagan earns it, and so do some judgments. Moving a hero between court posts can cost some.',
  };
  return [RES[id][0], `<p class="sub">${RES[id][1]}</p><div class="panel">
    <div class="row"><span>In storage</span><b>${num(r.amount)} / ${num(r.cap)}</b></div><div class="bar"><i style="width:${Math.min(100, (r.amount / r.cap) * 100).toFixed(1)}%"></i></div>
    <div class="row"><span>Made</span><b>${rate(r.gainPerHour)}</b></div>${r.usePerHour > 0 ? `<div class="row"><span>Eaten</span><b>${rate(-r.usePerHour)}</b></div>` : ''}
    <div class="row"><span>Next harvest</span><b>${clock(v.nextHarvestSeconds)}</b></div></div><p>${until}</p><p class="sub">${source[id]}</p>`];
}

export function peopleSheet(v: KingdomView): [string, string] {
  const palay = v.resources.find((r) => r.id === 'palay');
  return ['Your people', `<div class="panel"><div class="row"><span>People</span><b>${num(v.population)} / ${num(v.populationCap)}</b></div>
    <div class="row"><span>Food balance</span><b>${rate(palay?.perHour ?? 0)} Palay</b></div></div>
    ${v.starving ? note('warn', 'There is no Palay left. People leave each hour and troops fight 10% weaker until food returns.')
      : v.population >= v.populationCap ? note('info', 'Every home is full. Raise Tahanan or Bahay-Hari for more room.') : note('good', 'Your people are fed and their number is growing.')}`];
}

export function welcomeSheet(w: WelcomeBack): [string, string] {
  const limited = w.creditedMs < w.awayMs;
  const rows = (Object.entries(w.change) as [ResourceId, number][]).filter(([, v]) => Math.abs(v) >= 1)
    .map(([k, v]) => `<div class="row"><span>${icon(`r-${k}`)} ${RES[k][0]}</span><b class="${v < 0 ? 'bad' : 'gold'}">${v < 0 ? '−' : '+'}${num(Math.abs(v))}</b></div>`).join('');
  const done = [
    ...w.built.map((b) => noticeText({ type: 'built', ...b })), w.trained ? noticeText({ type: 'trained', count: troopTotal(w.trained) }) : '',
    w.healed > 0 ? noticeText({ type: 'healed', count: w.healed }) : '',
    w.petitions > 0 ? `${w.petitions === 1 ? 'A petitioner has' : `${w.petitions} petitioners have`} come to the throne room` : '',
    ...w.family.map(noticeText), w.owed ? noticeText({ type: 'chests', granted: w.owed }) : '',
  ].filter(Boolean).map((t) => `<li>${t}</li>`).join('');
  return ['Welcome back', `<p>You were away for ${span(w.awayMs)}.</p><div class="panel">${rows || '<p>Your stores did not change.</p>'}</div>${done ? `<ul class="done">${done}</ul>` : ''}
    <p class="sub">${limited ? `Harvest and food counted for ${span(w.creditedMs)}, the longest your Kamalig allows. The kingdom rested after that.` : 'Harvest, taxes and food are already counted.'}</p>
    ${button('Continue', 'close', { kind: 'primary', wide: true })}`];
}

export function reportSheet(r: BattleReport): [string, string] {
  const name = (s: string): string => (s === 'player' ? 'Dalisay' : 'Enemy');
  const out: string[] = [];
  for (const e of r.result.events) {
    if (e.type === 'round_start') out.push(`<h3>Round ${e.round}</h3>`);
    if (e.type === 'skill') {
      const boss = bossOf(r);
      const pct = Math.round(e.effect * 1000) / 10;
      out.push(e.side === 'enemy' && boss ? `<p>${boss.name} uses <b>${SKILL[e.skill][0]}</b>: ${BOSS_SKILL[e.skill](pct)} this round${e.skill === 'hasik' ? ' and the next' : ''}.</p>` : `<p>${captainOf(r).name} uses <b>${SKILL[e.skill][0]}</b>: ${SKILL[e.skill][1](pct)} this round${e.skill === 'hasik' ? ' and the next' : ''}.</p>`);
    }
    if (e.type === 'strike') {
      const who = heroAt(r, e.side, e.troop);
      out.push(`<p>${e.side === 'enemy' ? 'Enemy: ' : ''}${who ? `${HERO[who]} uses <b>${STRIKE_NAME[who]}</b>` : STRIKE[e.kind][0]}: ${(e.side === 'enemy' ? FOE_STRIKE : (k: typeof e.kind) => STRIKE[k][1])(e.kind)(Math.round(e.effect * 1000) / 10, TRP[e.troop][0])} this round.</p>`);
    }
    if (e.type === 'fog') out.push(`<p>Fog hides the enemy. Your army hits ${Math.round((1 - e.hit) * 100)}% less hard this round.</p>`);
    if (e.type === 'fire') out.push(`<p>Burning stones fall. Dalisay loses ${troopTotal(e.losses.player)}, the enemy ${troopTotal(e.losses.enemy)}.</p>`);
    if (e.type === 'attack') {
      const lost = (Object.entries(e.losses) as [TroopType, number][]).filter(([, n]) => n > 0).map(([t, n]) => `${n} ${TRP[t][0]}`).join(', ');
      out.push(`<p>${name(e.side)} strikes for ${num(e.damage)}. ${lost ? `${e.side === 'player' ? 'Enemy loses' : 'Dalisay loses'} ${lost}.` : 'No one falls.'}</p>`);
    }
  }
  return ['Battle report', `<div class="log">${out.join('')}</div>`];
}
