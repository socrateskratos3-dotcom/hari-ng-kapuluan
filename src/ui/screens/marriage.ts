import type { HeirCard, KingdomView, MarriageView, Match, OnlineProblem } from '../../application';
import { heirPerson, guestPerson, painting, weddingArt } from '../art';
import { bar, button, note, plain } from '../components/parts';
import { ONLINE_PROBLEM } from '../gate';
import { titleName } from '../heir-text';
import { live } from '../live/live';
import { HOPE, NO, VOWS, YES } from '../marriage-text';
import { APT, RES, percent, span } from '../text';
import { showcase } from './showcase';

export interface MarriageState { readonly view: MarriageView | null; readonly busy: boolean; readonly problem: OnlineProblem | null }
type Mine = MarriageView['heirs'][number];
type HeirView = KingdomView['heirs'][number];
const fill = (words: string, name: string, other: string): string => words.replaceAll('{name}', plain(name)).replaceAll('{other}', plain(other));
const of = (house: string | null): string => (house ? `of ${plain(house)}’s kingdom` : 'of another kingdom');
/** Which of the player's heirs this is, as the server knows them. */
export const mineOf = (s: MarriageState, i: number): Mine | undefined => s.view?.heirs.find((h) => h.card.heir === i);

/** What a marriage adds, in words. */
export function gains(b: NonNullable<HeirView['spouse']>['bonus']): string {
  const names = { palay: RES.palay[0], kahoy: RES.kahoy[0], bakal: RES.bakal[0], ginto: RES.ginto[0], dangal: RES.dangal[0], tahananTax: 'taxes' } as const;
  return (Object.entries(b) as [keyof typeof names, number][]).map(([k, n]) => `${percent(n)} ${names[k]}`).join(' and ');
}
const wedding = (i: number, other: number, cls: string, label: string): string => live(`wedding|${heirPerson(i)}|${guestPerson(other)}`, weddingArt, cls, label);

/** On the heir's page. */
export function marriagePanel(h: HeirView, i: number, s: MarriageState | null): string {
  if (h.stage !== 'adult') return '';
  const mine = s && mineOf(s, i);
  if (h.spouse) return `<div class="panel wedded"><b class="gold">Married</b><div class="wed-row"><i class="behind" style="background-image:url('${guestPic(h.spouse.heir)}')"></i><span><b>${h.spouse.name}</b><small>${of(mine?.married?.house ?? null)}</small><small>${gains(h.spouse.bonus)}</small></span>${button('See them', `wedding:${i}`)}</div></div>`;
  if (!s) return '';
  const n = mine?.offers.length ?? 0;
  return `<div class="panel${n > 0 ? ' secret' : ''}"><b class="gold">${n > 0 ? 'Someone has asked' : 'Marriage'}</b><p>${n > 0 ? `${n === 1 ? 'A family' : `${n} families`} would like ${h.name} to marry into their kingdom.` : mine?.sent ? `You have asked ${plain(mine.sent.card.name)} ${of(mine.sent.house)}.` : `${h.name} can marry an heir of another player’s kingdom, if both of you and both of them want it.`}</p>${button(n > 0 ? 'See who it is' : mine?.sent ? 'See the question' : 'Look for a match', `match:${i}`, { kind: 'primary', wide: true })}</div>`;
}
const guestPic = (nth: number): string => /url\('([^']+)'\)|src="([^"]+)"/.exec(painting(guestPerson(nth)))?.slice(1).find(Boolean) ?? '';

const scores = (c: HeirCard): string => `<span class="scores">${(['pamamahala', 'digma', 'kalakalan'] as const).map((a) => `<small>${APT[a][0]} <b>${c.aptitudes[a]}</b></small>`).join('')}</span>`;
const likes = (a: HeirCard, b: HeirCard, admires: number): boolean => b.aptitudes[a.seeks] >= admires;
const tile = (c: HeirCard, house: string, level: number, act: string, line: string, cls = ''): string =>
  `<button type="button" class="behind-card suitor ${cls}" data-act="${act}"><i class="behind" style="background-image:url('${guestPic(c.heir)}')"></i><span><b>${plain(c.name)}</b><small>${of(house)} · Kingdom ${level}</small>${scores(c)}<small class="gold">${line}</small></span></button>`;

export function matchSheet(v: KingdomView, i: number, s: MarriageState): [string, string] {
  const h = v.heirs[i];
  if (!h?.name) return ['', ''];
  const bad = s.problem ? note('warn', ONLINE_PROBLEM[s.problem]) : '';
  if (!s.view) return ['A match', s.busy ? '<p role="status">Asking the server…</p>' : `${bad}${button('Try again', 'match-load', { kind: 'primary', wide: true })}`];
  const head = `<div class="suitor-head">${painting(heirPerson(i), 'large')}</div>`;
  if (h.spouse) return ['A match', `${head}<p>${h.name} is married to ${h.spouse.name}.</p>`];
  if (!s.view.ranked) return ['A match', `${head}<p>Other rulers have to know you before their heirs can meet ${h.name}. Join the player ranking first.</p>${bad}${button('Open the ranking', 'ranking', { kind: 'primary', wide: true })}`];
  const m = mineOf(s, i);
  if (!m) return ['A match', `${head}<p>The server does not know yet that ${h.name} has grown up. Please try again in a moment.</p>${bad}${button('Try again', 'match-load', { kind: 'primary', wide: true, off: s.busy })}`];
  const hope = `<p>${h.name} hopes for ${HOPE[m.card.seeks]}: <b>${APT[m.card.seeks][0]} ${v.admires} or more</b>.</p>`;
  if (!m.seeking) return ['A match', `${head}${hope}<p>If you let ${h.name} meet other families, other players see the heir’s name, title and aptitudes, and your ruler name. ${h.name} stays at home with you, before and after a wedding.</p>
    ${note('info', 'A marriage needs four yeses: yours, the other ruler’s, and one from each heir. It cannot be undone.')}${bad}${button(`Let ${h.name} meet others`, `match-offer:${i}:1`, { kind: 'primary', wide: true, off: s.busy })}`];
  const sent = m.sent ? `<h3>You have asked</h3><div class="behind-list">${tile(m.sent.card, m.sent.house, m.sent.level, `match-see:${i}:sent`, `They can answer for ${span(m.sent.leftSeconds * 1000)}`)}</div>` : '';
  const asks = m.offers.length > 0 ? `<h3>They ask for ${h.name}</h3><div class="behind-list">${m.offers.map((o) => tile(o.card, o.house, o.level, `match-see:${i}:${o.id}`, `Answer within ${span(o.leftSeconds * 1000)}`, 'on')).join('')}</div>` : '';
  const people = [...s.view.people].filter((p) => !m.offers.some((o) => o.card.key === p.card.key && o.house === p.house) && !(m.sent?.card.key === p.card.key && m.sent.house === p.house))
    .map((p) => ({ p, fit: Number(likes(m.card, p.card, v.admires)) + Number(likes(p.card, m.card, v.admires)) })).sort((a, b) => Number(a.p.asked) - Number(b.p.asked) || b.fit - a.fit);
  const list = people.map(({ p, fit }) => tile(p.card, p.house, p.level, `match-see:${i}:${p.tag}`, p.asked ? 'They said no for now' : fit === 2 ? 'Both of them would say yes' : fit === 1 ? 'Only one of them would say yes' : 'Neither of them is sure', fit === 2 && !p.asked ? '' : 'cold')).join('');
  return ['A match', `${head}${hope}${bad}${asks}${sent}<h3>Heirs of other rulers</h3>${list ? `<div class="behind-list">${list}</div>` : note('info', 'Nobody else is looking today. Your heir stays on the list, and other rulers can ask while you are away.')}
    ${button(`Call ${h.name} home`, `match-offer:${i}:0`, { wide: true, off: s.busy })}<p class="sub">This ends the search, and any question that is still open.</p>`];
}

/** One heir of another ruler: from the list, asked already, or asking. `which` is a tag, "sent" or the number of a proposal. */
export function suitorSheet(v: KingdomView, i: number, which: string, s: MarriageState): [string, string] {
  const h = v.heirs[i];
  const m = mineOf(s, i);
  const offer: Match | undefined = m?.offers.find((o) => o.id === which);
  const sent = which === 'sent' ? m?.sent : null;
  const person = s.view?.people.find((p) => p.tag === which);
  const them = offer ?? sent ?? person;
  if (!h?.name || !m || !them) return ['A match', `<p>That family is no longer looking.</p>${button('Back', 'close', { wide: true })}`];
  const c = them.card;
  const [ours, theirs] = [likes(m.card, c, v.admires), likes(c, m.card, v.admires)];
  const both = ours && theirs;
  const says = (yes: boolean, a: HeirCard, b: HeirCard): string => `<div class="opinion ${yes ? 'yes' : 'no'}"><b>${plain(a.name)}</b><p>${fill((yes ? YES : NO)[a.seeks], a.name, b.name)}</p></div>`;
  const act = offer ? `${button(`Yes, let them marry`, `match-answer:${offer.id}:1`, { kind: 'primary', wide: true, off: s.busy || !both })}${button('Not this time', `match-answer:${offer.id}:0`, { wide: true, off: s.busy })}`
    : sent ? `${note('info', `${plain(sent.house)} can answer for ${span(sent.leftSeconds * 1000)}.`)}${button('Take the question back', `match-answer:${sent.id}:0`, { wide: true, off: s.busy })}`
      : person?.asked ? note('info', 'They said no for now. You can ask again a week after their answer.')
        : m.sent ? note('info', `${h.name} already waits for an answer from ${plain(m.sent.card.name)}.`)
          : button(s.busy ? 'One moment…' : 'Ask their family', `match-ask:${i}:${which}`, { kind: 'primary', wide: true, off: s.busy || !both });
  return [plain(c.name), `${showcase(guestPerson(c.heir), c.title >= 3 ? 'dakila' : c.title >= 1 ? 'bihira' : 'karaniwan', `${plain(c.name)}, a grown heir`)}
    <p class="sub">Heir ${of(them.house)} · Kingdom ${them.level} · ${titleName(c.best, c.title)}</p>
    <div class="panel skills">${(['pamamahala', 'digma', 'kalakalan'] as const).map((a) => `<div><div class="row"><span><b>${APT[a][0]}</b> <small>${APT[a][1]}</small></span><b>${c.aptitudes[a]}</b></div>${bar(c.aptitudes[a] / 100, APT[a][0])}</div>`).join('')}</div>
    ${says(ours, m.card, c)}${says(theirs, c, m.card)}
    ${note('good', `If they marry, your kingdom gains ${gains(v.marriageBonus[c.best])}. Their kingdom gains ${gains(v.marriageBonus[m.card.best])}.`)}
    ${s.problem ? note('warn', ONLINE_PROBLEM[s.problem]) : ''}${act}${offer ? '<p class="sub">A marriage cannot be undone.</p>' : ''}`];
}

export function weddingSheet(v: KingdomView, i: number, s: MarriageState | null, gift: string | null): [string, string] {
  const h = v.heirs[i];
  if (!h?.name || !h.spouse) return ['', ''];
  const house = (s && mineOf(s, i)?.married?.house) ?? null;
  return [gift === null ? 'Married' : 'A wedding', `${wedding(i, h.spouse.heir, 'showcase evening', `${h.name} and ${h.spouse.name} at their wedding by the sea`)}<h3 class="couple">${h.name} and ${h.spouse.name}</h3><p class="sub">${h.spouse.name} ${of(house)}</p>
    <p>${fill(VOWS, h.name, h.spouse.name)}</p>${note('good', `Your two families help each other: ${gains(h.spouse.bonus)}.`)}${gift ? note('good', `Wedding presents: ${gift}.`) : ''}${button(`See ${h.name}`, gift === null ? 'close' : `heir:${i}`, { kind: 'primary', wide: true })}`];
}
