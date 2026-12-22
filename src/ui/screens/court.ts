import type { Cost, HeroId, JudgmentOption, KingdomView, ResourceId, Verdict } from '../../application';
import { painting } from '../art';
import { button, icon, note } from '../components/parts';
import { PETITION } from '../petition-text';
import { BLD, RES, clock, num } from '../text';
import { guide } from './screens';

export type PersonId = 'bagwis' | 'lapuLapu' | 'hiyas';

export function courtScreen(v: KingdomView): string {
  const g = guide(v);
  const c = v.court;
  const door = (act: string, ic: string, name: string, about: string): string =>
    `<button type="button" class="door" data-act="${act}">${icon(ic, 26, 'gold')}<span><b>${name}</b><small>${about}</small></span></button>`;
  const next = v.stages.find((s) => s.stars === 0);
  return `<div class="court">${painting('throneRoom', 'hall')}<div class="throne"><h2>Throne room</h2></div>
    <div class="dock">${g ? `<div class="card guide"><span>${g[0]}</span>${button(g[2], g[1], { kind: 'primary' })}</div>` : ''}
    <div class="doors">${door('posts', 't-heroes', 'Court posts', v.posts.seats === 0 ? `From Kingdom ${v.posts.seatsKL[0]}` : `${v.posts.used} of ${v.posts.seats} filled`)}${door('army', 'c-mandirigma', 'Army', 'Train troops')}
    ${door('judge', 't-council', c.waiting > 0 ? `Judge (${c.waiting})` : 'Judge', !c.open ? `From Kingdom ${c.unlockKL}` : c.waiting > 0 ? 'Someone waits' : 'The court is quiet')}${door('person:hiyas', 'i-people', 'Hiyas', 'Waits to speak')}
    ${door('tab:campaign', 't-campaign', 'Campaign', next ? `Stage ${next.stage} awaits` : 'All stages won')}${door('tab:more', 't-more', 'More', 'Save and settings')}</div></div></div>`;
}

const card = (id: PersonId, name: string, role: string): string =>
  `<button type="button" class="person" data-act="person:${id}">${painting(id)}<span><b>${name}</b><small>${role}</small></span></button>`;

export function heroesScreen(v: KingdomView): string {
  const inv = v.inventory;
  const role = (id: HeroId): string => {
    const h = v.heroes.find((x) => x.id === id);
    return !h?.joined ? `Joins after Stage ${h?.joinsAfterStage}` : h.post ? `Serves at ${BLD[h.post][0]}` : h.leads ? 'Leads your army' : 'Free for a post';
  };
  return `<div class="head"><h2>Heroes</h2></div><div class="body"><div class="people-grid">${card('bagwis', 'Bagwis', role('bagwis'))}${card('lapuLapu', 'Lapu-Lapu', role('lapuLapu'))}</div>
    <div class="panel"><b class="gold">Heroes still to be painted</b><p>Rajah Humabon, Rajah Sulayman, Lakandula, Sultan Kudarat, Diego Silang, Gabriela Silang, Lam-ang, Humadapnon, Labaw Donggon and Bernardo Carpio.</p></div>
    <div class="panel"><div class="row"><span>Panawagan Tokens</span><b>${inv.panawagan}</b></div><div class="row"><span>Small Aral</span><b>${inv.aralSmall}</b></div></div>
    ${button('Court posts', 'posts', { wide: true })}<p class="sub">These heroes lived in different ages, and some only in epics. The game gathers them in a fictional archipelago.</p></div>`;
}

export const consortsScreen = (): string => `<div class="head"><h2>Consorts</h2></div><div class="body"><div class="people-grid">${card('hiyas', 'Hiyas', 'Diplomat and pearl trader')}
  <div class="person empty"><span><b>Others will come</b><small>Each with her own story</small></span></div></div><p class="sub">Every consort is an adult who comes to court by her own choice, with her own work and goals.</p></div>`;

export function personSheet(v: KingdomView, id: PersonId, attributes: Readonly<Record<string, number>>): [string, string] {
  if (id === 'hiyas') {
    return ['Hiyas', `${painting('hiyas', 'large', 'Hiyas, a woman in a teal blouse and crimson woven cloth, holding a pearl in a shell')}<p class="sub">Age 30 · diplomat and pearl trader</p>
      <p>She knows every harbor chief on the coast, and which of them pays late. She came to Dalisay to see whether its king is worth her counsel.</p>${button('Speak with her', 'talk', { kind: 'primary', wide: true })}`];
  }
  if (id === 'lapuLapu') {
    return ['Lapu-Lapu', `${painting('lapuLapu', 'large', 'Artist’s idea of Lapu-Lapu, a tattooed Visayan warrior with a red headwrap and kampilan')}<p class="sub">Chief of Mactan</p>
      <div class="panel"><b class="gold">Based on history</b><p>He was a chief of Mactan who refused to submit to Ferdinand Magellan. Magellan was killed in the battle there on April 27, 1521.</p></div>
      <div class="panel"><b class="gold">Imagined for this game</b><p>His face, clothes, tattoos and words. No portrait from his lifetime is known.</p></div>${v.heroes.find((h) => h.id === 'lapuLapu')?.joined ? note('info', 'He can hold a court post. He cannot lead your army yet.') : note('info', 'Win Stage 1 and he will join your court.')}${button('Court posts', 'posts', { wide: true })}`];
  }
  const names: [string, string][] = [['lakas', 'Lakas'], ['liksi', 'Liksi'], ['tatag', 'Tatag'], ['talino', 'Talino'], ['pamumuno', 'Pamumuno']];
  return ['Bagwis', `${painting('bagwis', 'large', 'Bagwis, a young captain in blue with a spear and shield')}<div class="row"><span class="sub">River-guard captain · Mandirigma · Ilaya</span><span><b class="lv">Lv 1</b> ${icon('i-star', 18, 'gold')}</span></div>
    <div class="attrs">${names.map(([k, n]) => `<div><small>${n}</small><b>${attributes[k] ?? 0}</b></div>`).join('')}</div>
    <div class="panel"><b class="gold">Sugod</b><p>In rounds 2 and 6, your whole army attacks 30% harder for that round.</p></div>${button('Open army', 'army', { wide: true })}`];
}

/** Hiyas's first meeting. Story only: it changes no numbers and is not saved. */
const TALK: readonly { readonly line: string; readonly choices: readonly (readonly [text: string, next: number])[] }[] = [
  { line: 'Most kings send a servant to ask my business. You came yourself. Is that courtesy, or are you short of servants?', choices: [['Courtesy. You crossed the sea to be here.', 1], ['Both, if I am honest.', 2]] },
  { line: 'Then I will repay it with the truth. Three harbor chiefs doubt that Dalisay will last the season. I told them I would look for myself.', choices: [['And what do you see?', 3], ['Tell me what they fear.', 4]] },
  { line: 'An honest king. I had begun to think they were a story for children. Ask me something, and I will be as honest with you.', choices: [['Why did you leave your own harbor?', 5], ['What would you change here first?', 4]] },
  { line: 'A roof that needs mending, and people who stay anyway. That second part is rare. I will remain a while, if the invitation stands.', choices: [['It stands for as long as you wish.', 6]] },
  { line: 'Raiders on the river, and no one to answer for it. Make the water safe and the traders will argue your case better than I can.', choices: [['Stay, and hold me to it.', 6]] },
  { line: 'My brothers wanted a wedding to settle a debt. I paid the debt with pearls and bought a boat. I choose my own shores now.', choices: [['Then I hope you choose this one.', 6]] },
  { line: 'We will see. Keep this pearl until I ask for it back. If you lose it, I will know what sort of king you are.', choices: [] },
];
export function talkSheet(step: number): [string, string] {
  const t = TALK[step] ?? TALK[0]!;
  return ['Hiyas', `${painting('hiyas', 'large')}<blockquote>${t.line}</blockquote>${t.choices.map(([text, next]) => button(text, `say:${next}`, { wide: true })).join('') || button('Farewell for now', 'close', { kind: 'primary', wide: true })}`];
}

const amounts = (a: Cost | undefined, sign: string): string => (Object.entries(a ?? {}) as [ResourceId, number][]).filter(([, n]) => n > 0)
  .map(([k, n]) => `<span class="cost">${icon(`r-${k}`, 18)}<b>${sign}${num(n)}</b> ${RES[k][0]}</span>`).join('');
const lean = (n: number): string => (n === 0 ? '' : `<span class="cost lean"><b>▲ ${n > 0 ? 'Habag' : 'Higpit'} ${Math.abs(n)}</b></span>`);
const effectsOf = (habag: number, paid?: Cost, gained?: Cost): string =>
  `<span class="costs">${lean(habag) + amounts(paid, '−') + amounts(gained, '+') || '<span class="cost">No cost</span>'}</span>`;

function reputation(c: KingdomView['court']): string {
  const name = c.habag >= 20 ? 'Your people call you compassionate.' : c.habag <= -20 ? 'Your people call you strict.' : 'Your people see an even hand.';
  return `<div class="axis"><small>Higpit <i>strictness</i></small><div class="track" role="img" aria-label="${c.habag === 0 ? 'Balanced' : `${c.habag > 0 ? 'Habag' : 'Higpit'} ${Math.abs(c.habag)} of ${c.limit}`}"><i style="left:${(50 + (c.habag / c.limit) * 50).toFixed(1)}%"></i></div><small>Habag <i>compassion</i></small></div><p class="sub">${name}</p>`;
}

export function judgeSheet(v: KingdomView, choice: number | null): [string, string] {
  const c = v.court;
  if (!c.open) return ['Judgment', `<p>When your kingdom reaches level ${c.unlockKL}, people will come to the throne room for your judgment.</p>${button('See Bahay-Hari', 'building:bahayHari', { kind: 'primary', wide: true })}`];
  if (!c.petition) return ['Judgment', `<p>The court is quiet.${c.nextSeconds !== null ? ` The next petitioner arrives in ${clock(c.nextSeconds)}.` : ''}</p>${reputation(c)}${button('Close', 'close', { wide: true })}`];
  const t = PETITION[c.petition.id];
  const why = (o: JudgmentOption, code: string): string => (code === 'NEEDS_REPUTATION' && o.needs
    ? `Needs ${o.needs.side === 'habag' ? 'Habag' : 'Higpit'} ${o.needs.at}` : 'You do not have enough');
  return ['Judgment', `<b class="gold who">${t.who}</b><blockquote>${t.plea}</blockquote>
    <div class="choices">${c.petition.options.map((o, i) => `<button type="button" class="choice" data-act="choose-verdict:${i}" aria-pressed="${choice === i}"${o.refusal ? ' disabled' : ''}><b>${t.options[i]?.[0] ?? ''}</b>${effectsOf(o.habag, o.cost, o.gain)}${o.refusal ? `<small>${why(o, o.refusal.code)}</small>` : ''}</button>`).join('')}</div>
    ${button(choice === null ? 'Choose a judgment' : 'Give this judgment', `verdict:${c.petition.id}:${choice ?? ''}`, { kind: 'primary', wide: true, off: choice === null || c.petition.options[choice]?.refusal !== null })}${reputation(c)}`];
}

export interface Heard { readonly id: keyof typeof PETITION; readonly option: number; readonly verdict: Verdict }
export function verdictSheet(v: KingdomView, h: Heard): [string, string] {
  const t = PETITION[h.id].options[h.option];
  return ['Your word is given', `<b class="gold who">${t?.[0] ?? ''}</b><blockquote>${t?.[1] ?? ''}</blockquote><div class="panel">${effectsOf(h.verdict.habag, h.verdict.paid, h.verdict.gained)}</div>${reputation(v.court)}
    ${v.court.waiting > 0 ? button(`Hear the next (${v.court.waiting})`, 'judge', { kind: 'primary', wide: true }) : ''}${button('Return to court', 'close', { kind: v.court.waiting > 0 ? 'plain' : 'primary', wide: true })}`];
}
