import type { EnvoyChoice, FactionId, HeroId, KingdomView, TradeGood, TradeQuote } from '../../application';
import { neighborArt, painting } from '../art';
import { bar, button, costRow, icon, note } from '../components/parts';
import { FOLK, HERO, RES, TRP, clock, num, refusalText, span } from '../text';
import { HOUSE, REQUEST, TRIAL } from '../folk-text';

type Folk = KingdomView['neighbors']['list'][number];
const standing = (f: Folk): string => (f.allied ? 'Ally' : STATUS[f.status]);
const STATUS = { hostile: 'Hostile', wary: 'Wary', neutral: 'Neutral', friendly: 'Friendly' } as const;
const signed = (n: number): string => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
const GOODS: readonly TradeGood[] = ['palay', 'kahoy', 'bakal', 'ginto'];

export function neighborsSheet(v: KingdomView): [string, string] {
  const n = v.neighbors;
  if (!n.open) return ['Neighbors', `<p>When your kingdom reaches level ${n.unlockKL}, five neighboring peoples will receive your gifts and envoys.</p>${button('See Bahay-Hari', 'building:bahayHari', { kind: 'primary', wide: true })}`];
  const row = (f: Folk): string => `<button type="button" class="post${f.envoy?.secondsLeft === 0 ? ' held' : ''}" data-act="folk:${f.id}">${neighborArt(f.id, '')}<span><b>${FOLK[f.id].name}</b>
    <small>${f.envoy ? f.envoy.secondsLeft > 0 ? `${HERO[f.envoy.hero]} returns in ${clock(f.envoy.secondsLeft)}` : `${HERO[f.envoy.hero]} is home with news` : `${standing(f)} · Ugnayan ${signed(f.ugnayan)}${f.request ? ' · Asks for help' : ''}`}</small></span></button>`;
  return ['Neighbors', `<p>Win the friendship of five peoples with gifts, envoys and festivals. Better Ugnayan, or friendship, means better trade, and at ${n.pactAt} they can become your allies.</p><div class="row"><b>Allies</b><b class="gold">${n.list.filter((f) => f.allied).length} of ${n.list.length}</b></div><div class="posts folk">${n.list.map(row).join('')}</div>${button('Trade', 'trade', { wide: true })}`];
}

function requestPanel(v: KingdomView, f: Folk): string {
  const q = f.request;
  if (!q) return `<section class="panel"><b class="gold">Request</b><p class="sub">${f.ugnayan < v.neighbors.requestAt ? `At ${v.neighbors.requestAt} Ugnayan, they will begin to ask for your help.` : 'They have no request now. They may have another after the daily reset.'}</p></section>`;
  return `<section class="panel"><b class="gold">Request${q.house ? ` · ${HOUSE[q.house]}` : ''}</b><p>“${REQUEST[q.id][0]}”</p>${costRow(q.cost, q.refusal?.missing ?? null)}
    ${q.gain < 10 ? `<p class="sub">Today’s limit leaves room for only +${q.gain} Ugnayan.</p>` : ''}<div class="pair">${button(`Help: +${q.gain}`, `help:${f.id}`, { kind: 'primary', off: q.refusal !== null })}${button(`Decline: −${v.neighbors.requestLoss}`, `decline:${f.id}`)}</div>
    <p class="sub">If you do not answer today, the request passes and nothing is lost.</p></section>`;
}
function alliancePanel(v: KingdomView, f: Folk): string {
  const n = v.neighbors;
  const troops = `${f.aid.count} ${TRP[f.aid.troops][0]}`;
  if (f.pact) {
    const g = f.guest;
    const guest = !g ? '<p class="sub">Their heroes already serve at your court.</p>' : g.here ? `<p>${HERO[g.hero]} serves at your court as their guest.</p>`
      : `<div class="nominee">${painting(g.hero)}<div><b class="gold">${HERO[g.hero]}</b><small>Would come to your court as a guest</small></div>${button(`Invite for ${n.guestDangal} Dangal`, `guest:${f.id}`, { kind: 'primary', wide: true, off: g.refusal !== null })}</div>${g.refusal ? `<p class="sub">${refusalText(g.refusal)}</p>` : ''}`;
    return `<section class="panel"><b class="gold">Alliance</b>${f.allied ? note('good', `They are your allies, and can send ${troops} to each of your battles.`) : note('info', `Your pact rests until Ugnayan is ${n.pactAt} again.`)}${guest}</section>`;
  }
  const gives = `<p class="sub">Allies send ${troops} to your battles${f.guest && !f.guest.here ? `, and ${HERO[f.guest.hero]} may join your court as a guest` : ''}.</p>`;
  if (f.ugnayan < n.pactAt) return `<section class="panel"><b class="gold">Alliance</b><p>At ${n.pactAt} Ugnayan, they will put you to a trial. Pass it, and you can sign a pact.</p>${gives}</section>`;
  const done = f.trials.filter((t) => t.done).length;
  const trial = (t: Folk['trials'][number]): string => `<div class="trial"><b>${t.house ? HOUSE[t.house] : 'Their trial'}</b><p>${t.done ? TRIAL[t.id][1] : `“${TRIAL[t.id][0]}”`}</p>${t.done ? '' : `${Object.keys(t.cost).length > 0 ? costRow(t.cost, t.refusal?.missing ?? null) : ''}
    ${t.stage ? `<p class="sub">Win Stage ${t.stage}.</p>` : ''}${t.judged ? `<div class="row"><span>Petitions judged</span><b>${t.judged[0]} / ${t.judged[1]}</b></div>` : ''}${button(Object.keys(t.cost).length > 0 ? 'Give this' : 'Show them', `trial:${f.id}:${t.id}`, { wide: true, off: t.refusal !== null })}`}</div>`;
  return `<section class="panel"><b class="gold">Alliance</b>${f.trialsNeeded > 1 ? `<p>Each house has its own trial. A pact needs ${f.trialsNeeded} of the ${f.trials.length}. Passed: ${done}.</p>` : ''}${f.trials.map(trial).join('')}
    ${button(`Sign the pact for ${n.pactDangal} Dangal`, `pact:${f.id}`, { kind: 'primary', wide: true, off: f.pactRefusal !== null })}${f.pactRefusal && done >= f.trialsNeeded ? `<p class="sub">${refusalText(f.pactRefusal)}</p>` : ''}${gives}</section>`;
}

export function folkSheet(v: KingdomView, id: FactionId, parts: number, hero: HeroId, choice: (h: HeroId) => EnvoyChoice): [string, string] {
  const f = v.neighbors.list.find((x) => x.id === id);
  if (!f) return ['', ''];
  const t = FOLK[id];
  const n = v.neighbors;
  const picked = choice(hero);
  const crew = v.heroes.filter((h) => h.joined).map((h) => ({ h, worth: choice(h.id).worth })).sort((a, b) => Number(a.h.busy) - Number(b.h.busy) || b.worth - a.worth)
    .map(({ h, worth }) => `<button type="button" class="leader" data-act="envoy-pick:${h.id}" aria-pressed="${h.id === hero}"${h.busy ? ' disabled' : ''}>${painting(h.id)}<b>${HERO[h.id]}</b><small>${h.busy ? 'Has a duty' : `+${worth}`}</small></button>`).join('');
  const envoy = f.envoy
    ? f.envoy.secondsLeft === 0
      ? `<p>${HERO[f.envoy.hero]} is home with news worth +${f.envoy.worth}.</p>${f.room < f.envoy.worth ? note('warn', `Today’s limit leaves room for only +${f.room}. You can wait until the reset to hear it in full.`) : ''}${button('Hear the news', `envoy-home:${id}`, { kind: 'primary', wide: true })}`
      : `<div class="row"><span>${HERO[f.envoy.hero]} returns in</span><b class="gold">${clock(f.envoy.secondsLeft)}</b></div>${bar(f.envoy.progress, 'Envoy journey')}<p class="sub">Brings +${f.envoy.worth} Ugnayan.</p>`
    : f.envoySent ? '<p class="sub">You have already sent an envoy today. You can send another after the daily reset.</p>'
      : `<div class="leaders">${crew}</div><p class="sub">A higher Talino, and a home among this people, make a better envoy.${v.heroes.find((h) => h.id === hero)?.leads ? ` ${HERO[hero]} leads your army, and cannot fight until the journey is over.` : ''}</p>
        ${picked.refusal ? `<p class="sub">${refusalText(picked.refusal)}</p>` : ''}${button(`Send for ${n.envoyDangal} Dangal (${span(n.envoyMs)})`, `envoy:${id}:${hero}`, { kind: 'primary', wide: true, off: picked.refusal !== null })}`;
  const count = Math.max(1, Math.min(parts, f.gifts.length));
  const cost = count * n.giftGinto;
  const poor = (v.resources.find((r) => r.id === 'ginto')?.amount ?? 0) < cost;
  const gift = f.gifts.length === 0 ? `<p class="sub">${f.room === 0 ? 'Ugnayan cannot rise any further today.' : 'They have received enough gifts today.'}</p>`
    : `<div class="choose">${button('−', 'gift-size:-1', { off: count <= 1 })}<output><b>${num(cost)} Ginto</b><small>+${f.gifts[count - 1] ?? 0} Ugnayan</small></output>${button('+', 'gift-size:1', { off: count >= f.gifts.length })}</div>${poor ? '<p class="sub">You do not have enough Ginto.</p>' : ''}${button('Send the gift', `gift:${id}:${count}`, { wide: true, off: poor })}`;
  return [t.name, `${neighborArt(id, 'wide-art')}<p>${t.about}</p>
    <section class="panel"><div class="row"><b>Ugnayan</b><b class="gold">${signed(f.ugnayan)} · ${standing(f)}</b></div>${bar((f.ugnayan + n.limit) / (2 * n.limit), 'Ugnayan')}
      <p class="sub">Today: +${f.gained} of +${n.dailyGain}. Known for ${RES[f.specialty][0]} (${RES[f.specialty][1]}).</p></section>
    ${requestPanel(v, f)}${f.ugnayan >= n.pactAt || f.pact ? alliancePanel(v, f) : ''}<section class="panel"><b class="gold">Envoy</b>${envoy}</section>
    <section class="panel"><b class="gold">Gift</b>${gift}</section>
    <section class="panel"><b class="gold">Festival</b><p>Invite them to a shared feast, once every ${n.festivalDays} days.</p>${f.festival.refusal && !f.festival.refusal.missing ? `<p class="sub">${refusalText(f.festival.refusal)}</p>` : button(`Hold for ${n.festivalDangal} Dangal: +${f.festival.gain}`, `festival:${id}`, { wide: true, off: f.festival.refusal !== null })}</section>${f.ugnayan >= n.pactAt || f.pact ? '' : alliancePanel(v, f)}
    ${button(`Trade with ${t.short}`, `trade:${id}`, { wide: true })}<p class="sub">Invented for this game. ${t.roots}${f.ugnayan > n.decayAbove ? ` Friendship above ${n.decayAbove} cools a little each day after ${n.decayDays} days without contact.` : ''}</p>`];
}

export function tradeSheet(v: KingdomView, f: FactionId, give: TradeGood, take: TradeGood, share: number, q: TradeQuote): [string, string] {
  const t = v.trade;
  if (t.slots.length === 0) return ['Trade', `${neighborArt('market', 'wide-art')}<p>Build a Pantalan, and traders will come to your harbor.</p>${button('See Pantalan', 'building:pantalan', { kind: 'primary', wide: true })}`];
  const who = v.neighbors.list.map((x) => `<button type="button" class="leader" data-act="trade-with:${x.id}" aria-pressed="${x.id === f}">${neighborArt(x.id, '')}<b>${FOLK[x.id].short}</b><small>${x.specialty === 'dangal' ? 'All goods' : RES[x.specialty][0]}</small></button>`).join('');
  const goods = (act: string, on: TradeGood, other: TradeGood | null): string => `<div class="goods">${GOODS.map((g) => `<button type="button" data-act="${act}:${g}" aria-pressed="${g === on}"${g === other ? ' disabled' : ''}>${icon(`r-${g}`, 24)}<b>${RES[g][0]}</b></button>`).join('')}</div>`;
  const pct = (n: number): string => `${Math.round(n * 1000) / 10}%`;
  return ['Trade', `<div class="traders">${t.slots.map((s, i) => `<span><b>Trader ${i + 1}</b><small>${s.left < 1 ? 'Done for today' : s.restSeconds > 0 ? `Back in ${clock(s.restSeconds)}` : 'Ready'}</small></span>`).join('')}</div>
    <section><h3>With whom?</h3><div class="leaders spots">${who}</div></section>
    <section><h3>You give</h3>${goods('trade-give', give, null)}</section><section><h3>You receive</h3>${goods('trade-take', take, give)}</section>
    <div class="shares" role="group" aria-label="Amount">${[0.25, 0.5, 1].map((x) => `<button type="button" data-act="trade-share:${x}" aria-pressed="${x === share}">${x === 1 ? 'Most' : `${x * 100}%`}</button>`).join('')}</div>
    <section class="panel"><div class="row"><span>${num(q.amount)} ${RES[give][0]}</span><b>→</b><b class="gold">${num(q.received)} ${RES[take][0]}</b></div>
      <p class="sub">You get ${pct(q.rate)} of the value: harbor ${pct(q.harbor)}, Ugnayan × ${q.ties.toFixed(3)}, specialty × ${q.specialty.toFixed(2)}${q.heroes > 1 ? `, heroes × ${q.heroes.toFixed(2)}` : ''}. Never above ${pct(t.best)}.</p></section>
    ${q.refusal ? note('warn', q.refusal.code === 'INVALID_AMOUNT' ? `You do not have enough ${RES[give][0]} to trade.` : refusalText(q.refusal)) : ''}${button('Trade', `trade-now:${f}:${give}:${take}`, { kind: 'primary', wide: true, off: q.refusal !== null })}
    <p class="sub">Goods have different values, so amounts differ. A trader needs ${span(t.restMs)} between trades, and can carry goods worth up to ${num(t.maxUnits)} Palay at a time and ${num(t.dailyUnits)} a day.${t.nextLevel === null ? '' : ` Another trader comes at Pantalan ${t.nextLevel}.`}</p>`];
}
