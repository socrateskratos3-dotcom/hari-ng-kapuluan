import type { KingdomView } from '../../application';
import { painting } from '../art';
import { button, icon, note } from '../components/parts';
import { guide } from './screens';

export type PersonId = 'bagwis' | 'lapuLapu' | 'hiyas';

export function courtScreen(v: KingdomView): string {
  const g = guide(v);
  const door = (act: string, ic: string, name: string, about: string): string =>
    `<button type="button" class="door" data-act="${act}">${icon(ic, 26, 'gold')}<span><b>${name}</b><small>${about}</small></span></button>`;
  const next = v.stages.find((s) => s.stars === 0);
  return `<div class="court">${painting('throneRoom', 'hall')}<div class="throne"><h2>Throne room</h2></div>
    <div class="dock">${g ? `<div class="card guide"><span>${g[0]}</span>${button(g[2], g[1], { kind: 'primary' })}</div>` : ''}
    <div class="doors">${door('tab:kingdom', 't-kingdom', 'Kingdom', 'Build and gather')}${door('army', 'c-mandirigma', 'Army', 'Train troops')}
    ${door('person:bagwis', 't-heroes', 'Bagwis', 'Your commander')}${door('person:hiyas', 'i-people', 'Hiyas', 'Waits to speak')}
    ${door('tab:campaign', 't-campaign', 'Campaign', next ? `Stage ${next.stage} awaits` : 'All stages won')}${door('tab:more', 't-more', 'More', 'Save and settings')}</div></div></div>`;
}

const card = (id: PersonId, name: string, role: string): string =>
  `<button type="button" class="person" data-act="person:${id}">${painting(id)}<span><b>${name}</b><small>${role}</small></span></button>`;

export function heroesScreen(inv: KingdomView['inventory']): string {
  return `<div class="head"><h2>Heroes</h2></div><div class="body"><div class="people-grid">${card('bagwis', 'Bagwis', 'Leads your army')}${card('lapuLapu', 'Lapu-Lapu', 'Meet him')}</div>
    <div class="panel"><b class="gold">Heroes still to be painted</b><p>Rajah Humabon, Rajah Sulayman, Lakandula, Sultan Kudarat, Diego Silang, Gabriela Silang, Lam-ang, Humadapnon, Labaw Donggon and Bernardo Carpio.</p></div>
    <div class="panel"><div class="row"><span>Panawagan Tokens</span><b>${inv.panawagan}</b></div><div class="row"><span>Small Aral</span><b>${inv.aralSmall}</b></div></div>
    <p class="sub">These heroes lived in different ages, and some only in epics. The game gathers them in a fictional archipelago.</p></div>`;
}

export const consortsScreen = (): string => `<div class="head"><h2>Consorts</h2></div><div class="body"><div class="people-grid">${card('hiyas', 'Hiyas', 'Diplomat and pearl trader')}
  <div class="person empty"><span><b>Others will come</b><small>Each with her own story</small></span></div></div><p class="sub">Every consort is an adult who comes to court by her own choice, with her own work and goals.</p></div>`;

export function personSheet(id: PersonId, attributes: Readonly<Record<string, number>>): [string, string] {
  if (id === 'hiyas') {
    return ['Hiyas', `${painting('hiyas', 'large', 'Hiyas, a woman in a teal blouse and crimson woven cloth, holding a pearl in a shell')}<p class="sub">Age 30 · diplomat and pearl trader</p>
      <p>She knows every harbor chief on the coast, and which of them pays late. She came to Dalisay to see whether its king is worth her counsel.</p>${button('Speak with her', 'talk', { kind: 'primary', wide: true })}`];
  }
  if (id === 'lapuLapu') {
    return ['Lapu-Lapu', `${painting('lapuLapu', 'large', 'Artist’s idea of Lapu-Lapu, a tattooed Visayan warrior with a red headwrap and kampilan')}<p class="sub">Chief of Mactan</p>
      <div class="panel"><b class="gold">Based on history</b><p>He was a chief of Mactan who refused to submit to Ferdinand Magellan. Magellan was killed in the battle there on April 27, 1521.</p></div>
      <div class="panel"><b class="gold">Imagined for this game</b><p>His face, clothes, tattoos and words. No portrait from his lifetime is known.</p></div>${note('info', 'He cannot lead your army yet.')}`];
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
