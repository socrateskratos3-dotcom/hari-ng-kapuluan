import { missionsReady } from './missions';
import { ENDING } from '../finale-text';
import type { ChoiceId } from '../../application';
import { DECISION } from '../story-text';
import type { ConsortId, Cost, HeroId, JudgmentOption, KingdomView, Parting, ResourceId, Scene, SkillSlot, SkillView, Verdict } from '../../application';
import { gearPlaces } from './gear';
import { ART, painting, petitionerFace } from '../art';
import { gameIcon, type GameIcon } from '../live/icons';
import { live } from '../live/live';
import { cutout } from '../live/scenes';
import { bar, button, icon, note } from '../components/parts';
import { CONSORT } from '../consort-text';
import { PETITION } from '../petition-text';
import { HISTORICAL, IMAGINED, RARITY } from '../hero-text';
import { APT, ATTR, BLD, CLASS, COMMAND, HERO, PASSIVE, SKILL, RES, clock, num } from '../text';
import { heirsSection } from './heirs';
import { guide } from './screens';

type Bond = KingdomView['consorts'][ConsortId];
export type PersonId = HeroId | ConsortId;
const CONSORTS = Object.keys(CONSORT) as ConsortId[];
const isConsort = (id: PersonId): id is ConsortId => Object.hasOwn(CONSORT, id);

export function courtScreen(v: KingdomView, online = false): string {
  const g = guide(v);
  const c = v.court;
  // The consort who has something to say comes first, then one who is free.
  const here = CONSORTS.filter((id) => v.consorts[id].arrived);
  const free = here.filter((id) => v.consorts[id].waitSeconds === 0);
  const her = free.find((id) => v.consorts[id].scene && !v.consorts[id].needs) ?? free[0] ?? here[0] ?? 'hiyas';
  const h = v.consorts[her];
  // A painted object to touch. What it says in small print is spoken by screen readers and shown where there is room.
  const door = (act: string, art: GameIcon, name: string, about: string, count = 0, shut = false): string =>
    `<button type="button" class="door${shut ? ' shut' : ''}${count > 0 ? ' calls' : ''}" data-act="${act}">${gameIcon(art, 58)}${shut ? gameIcon('lock', 24, 'bolt') : ''}<b>${name}</b><small>${about}</small>${count > 0 ? `<em>${count}</em>` : ''}</button>`;
  const m = v.missions;
  const ready = missionsReady(m);
  const n = v.neighbors;
  const news = n.list.filter((f) => f.envoy?.secondsLeft === 0 || f.request).length;
  const lead = v.heroes.find((x) => x.leads)?.id ?? 'bagwis';
  const speaks = h.arrived && h.waitSeconds === 0 && h.scene !== null && !h.needs;
  const asker = c.petition ? `<button type="button" class="asker-call" data-act="judge"><span>${petitionerFace(c.petition.id, 'big')}</span><b>Someone asks for justice</b></button>` : '';
  const person = (id: PersonId, name: string, about: string, side: string, bubble = ''): string =>
    `<button type="button" class="stand ${side}" data-act="person:${id}">${cutout(id)}${bubble ? `<span class="bubble">${bubble}</span>` : ''}<span class="plate"><b>${name}</b><small>${about}</small></span></button>`;
  return `<div class="court${g ? ' led' : ''}">${live(h.arrived ? `court|${lead}|${her}` : `court|${lead}`, ART.throneRoom, 'hall')}
    <div class="throne"><h2 class="sr">Throne room</h2>${v.finale?.ending ? `<small class="gold">${ENDING[v.finale.ending.id].title}</small>` : ''}${asker}</div>
    <div class="stands${h.arrived ? '' : ' one'}">${person(lead, HERO[lead], 'Leads your army', 'left')}${h.arrived ? person(her, CONSORT[her].name, h.waitSeconds > 0 ? `Meet in ${clock(h.waitSeconds)}` : trustWord(h), 'right', speaks ? 'May I speak with you?' : '') : ''}</div>
    <div class="altar">${g ? `<div class="card guide"><span>${g[0]}</span>${button(g[2], g[1], { kind: 'primary' })}</div>` : ''}
    <div class="doors">${door('judge', 'judge', 'Judge', !c.open ? `From Kingdom ${c.unlockKL}` : c.waiting > 0 ? 'Someone waits' : 'The court is quiet', c.waiting, !c.open)}${door('army', 'army', 'Army', 'Train troops')}${door('missions', 'chest', 'Missions', m.ready + m.week.ready > 0 ? 'Claim your reward' : ready > 0 ? 'A gift for today' : m.list.length === 0 ? `From Kingdom ${m.unlockKL}` : `${m.points} of 100 points`, ready)}${door('summons', 'horn', 'Summon', 'Call heroes', v.inventory.panawagan)}
    ${door('posts', 'sash', 'Court posts', v.posts.seats === 0 ? `From Kingdom ${v.posts.seatsKL[0]}` : `${v.posts.used} of ${v.posts.seats} filled`, 0, v.posts.seats === 0)}${door('neighbors', 'boat', 'Neighbors', !n.open ? `From Kingdom ${n.unlockKL}` : n.list.some((f) => f.envoy?.secondsLeft === 0) ? 'An envoy has news' : n.list.some((f) => f.request) ? 'Someone asks for help' : 'Gifts and envoys', news, !n.open)}${door('trade', 'trade', 'Trade', v.trade.slots.length === 0 ? 'Needs a Pantalan' : v.trade.slots.some((x) => x.restSeconds === 0 && x.left >= 1) ? 'A trader is ready' : 'Traders are resting', 0, v.trade.slots.length === 0)}${online ? door('arena', 'cup', 'Arena', 'Fight other rulers') : door('smithy', 'swords', 'Smithy', 'Equipment')}</div></div></div>`;
}

/** The person alive on a stage of their own, in the light of their rarity. */
const LIGHT: Readonly<Record<string, string>> = { love: 'love', karaniwan: 'common', bihira: 'rare' };
export const showcase = (id: PersonId, grade: string, label = ''): string => live(`person|${id}|${LIGHT[grade] ?? 'epic'}`, ART[id], 'showcase', label);

const card = (id: PersonId, name: string, role: string, grade: string, away: boolean): string =>
  `<button type="button" class="person ${grade}${away ? ' away' : ''}" data-act="person:${id}">${painting(id)}<span><b>${name}</b><small>${role}</small></span></button>`;

export function heroesScreen(v: KingdomView): string {
  const inv = v.inventory;
  const role = (id: HeroId): string => {
    const h = v.heroes.find((x) => x.id === id);
    return !h?.joined ? h?.joinsAfterStage === null ? `${RARITY[h.rarity][0]} · can be called` : `Joins after Stage ${h?.joinsAfterStage}` : h.sails ? 'At sea' : h.envoyTo ? 'On an envoy journey' : h.post ? `Serves at ${BLD[h.post][0]}` : h.teaches !== null ? `Teaches ${v.heirs[h.teaches]?.name ?? 'your heir'}` : h.leads ? 'Leads your army' : h.lieutenant ? 'Lieutenant' : 'Free for a post';
  };
  return `<div class="head"><h2>Heroes</h2></div><div class="body"><div class="panel"><div class="row"><span>Panawagan Tokens</span><b>${inv.panawagan}</b></div>${button('Call heroes', 'summons', { kind: inv.panawagan > 0 ? 'primary' : 'plain', wide: true })}</div><div class="people-grid">${[...v.heroes].sort((a, b) => Number(b.joined) - Number(a.joined)).map((h) => card(h.id, HERO[h.id], h.joined ? `Lv ${h.level} · ${'★'.repeat(h.star)} · ${role(h.id)}` : role(h.id), h.rarity, !h.joined)).join('')}</div>
    <div class="panel"><b class="gold">Heroes still to be painted</b><p>Rajah Humabon, Diego Silang, Lam-ang, Humadapnon, Labaw Donggon and Bernardo Carpio.</p></div>
    <div class="panel"><div class="row"><span>Aral: Small, Medium, Large</span><b>${inv.aralSmall}, ${inv.aralMedium}, ${inv.aralLarge}</b></div><div class="row"><span>Alaala Fragments</span><b>${v.summon.fragments}</b></div><p class="sub">Tap a hero to use Aral for XP, or Fragments for stars.</p></div>
    ${button('Court posts', 'posts', { wide: true })}<p class="sub">Some of these heroes lived in different ages, some only in epics, and some were imagined for this game. The game gathers them in a fictional archipelago.</p></div>`;
}

export const familyScreen = (v: KingdomView): string => `<div class="head"><h2>Family</h2></div><div class="body"><h3>Consorts</h3><div class="people-grid">${CONSORTS.map((id) => { const c = v.consorts[id]; return card(id, CONSORT[id].name, c.arrived ? trustWord(c) : `Comes after Stage ${c.arrivesAfterStage}`, 'love', !c.arrived); }).join('')}
  <div class="person empty"><span><b>Others will come</b><small>Each with her own story</small></span></div></div><p class="sub">Every consort is an adult who comes to court by her own choice, with her own work and goals.</p>${heirsSection(v)}</div>`;

export function personSheet(v: KingdomView, id: PersonId): [string, string] {
  if (isConsort(id)) return consortSheet(v, id);
  const h = v.heroes.find((x) => x.id === id);
  if (!h) return ['', ''];
  const names: (keyof typeof ATTR)[] = ['lakas', 'liksi', 'tatag', 'talino', 'pamumuno'];
  const busy = h.busy;
  const have = v.inventory.aralSmall;
  const next = Math.min(h.aralToNext, have);
  const all = Math.min(h.aralToCap, have);
  const bigAral = (size: string, n: number, xp: number): string => (n > 0 ? button(`Use 1 ${size} Aral of ${n} (${num(xp)} XP)`, `aral:${id}:1:${size.toLowerCase()}`, { wide: true }) : '');
  const training = !h.joined ? '' : `<div class="panel growth"><div class="row"><b class="gold">Level ${h.level}</b><span>${h.aralToCap === 0 ? `Limit: ${h.levelCap}` : `${num(h.xp)} / ${num(h.xpNeeded)} XP`}</span></div>
    ${bar(h.aralToCap === 0 ? 1 : h.xp / h.xpNeeded, 'Progress to the next level')}
    ${h.aralToCap === 0 ? `<p class="sub">${h.level >= 50 ? 'This is the highest level.' : `Heroes can grow 5 levels for each Kingdom Level.${h.xp > 0 ? ' Extra XP is kept until then.' : ''}`}</p>${h.level >= 50 ? '' : button('See Bahay-Hari', 'building:bahayHari', { wide: true })}`
      : `<p class="sub">You have ${have} Small Aral. Each gives 100 XP. Winning battles also trains the heroes in your army.</p>${have > 0 ? `<div class="pair">${button(`Use ${next}`, `aral:${id}:${next}`, { kind: 'primary' })}${all > next ? button(`Use ${all}`, `aral:${id}:${all}`) : ''}</div>` : ''}${bigAral('Medium', v.inventory.aralMedium, 500)}${bigAral('Large', v.inventory.aralLarge, 2500)}`}</div>
    <div class="panel growth"><div class="row"><b class="gold">Stars</b><span class="stars" role="img" aria-label="${h.star} of ${h.maxStar} stars">${'★'.repeat(h.star)}<i>${'★'.repeat(h.maxStar - h.star)}</i></span></div>
      ${h.starCost === null ? '<p class="sub">Every star is won.</p>' : `<p class="sub">Each star adds ${Math.round(h.starBonus * 100)}% to every attribute. The next star needs ${h.starCost} Alaala Fragments. You have ${v.summon.fragments}.</p>${button(`Raise to ${h.star + 1} stars`, `star:${id}`, { wide: true, kind: v.summon.fragments >= h.starCost ? 'primary' : 'plain', off: v.summon.fragments < h.starCost })}`}</div>`;
  const skillPanel = (slot: SkillSlot, k: SkillView, name: string, when: string, says: (pct: number) => string): string => {
    const pct = (n: number): number => Math.round(n * 1000) / 10;
    return `<div class="panel growth"><div class="row"><b class="gold">${name}</b><span>${k.unlocked ? `Skill level ${k.level}` : `${icon('i-lock', 16)} Level ${k.unlockLevel}`}</span></div><p>${when}: ${says(pct(k.effect))}.</p>
      ${!h.joined || !k.unlocked ? '' : k.cost === null || k.next === null ? '<p class="sub">This is the highest level.</p>' : button(`Raise to ${pct(k.next)}% for ${k.cost} Husay`, `skill:${id}:${slot}`, { wide: true, kind: v.inventory.husay >= k.cost ? 'primary' : 'plain', off: v.inventory.husay < k.cost })}</div>`;
  };
  const war = `${training}<div class="attrs">${names.map((k) => `<div><small>${ATTR[k]}</small><b>${Math.round(h.attributes[k])}</b></div>`).join('')}</div>
    ${h.joined ? gearPlaces(v, id) : ''}<h3>Skills</h3>${h.joined ? `<div class="row"><span>Husay Tokens</span><b>${v.inventory.husay}</b></div>` : ''}
    ${h.skill ? skillPanel('active', h.skill, SKILL[h.skill.id][0], 'When leading, in rounds 2 and 6', SKILL[h.skill.id][1]) : ''}${skillPanel('passive', h.passive, PASSIVE[h.passive.id][0], 'When leading, in every round', PASSIVE[h.passive.id][1])}
    ${h.command ? skillPanel('command', h.command, COMMAND[h.command.id][0], 'Only when leading', COMMAND[h.command.id][1]) : ''}
    ${h.joined ? '<p class="sub">A lieutenant’s every-round skill works at half strength. Husay Tokens come from daily missions.</p>' : ''}
    ${!h.joined ? h.joinsAfterStage === null ? `${button('Call heroes', 'summons', { kind: 'primary', wide: true })}${v.neighbors.list.some((f) => f.guest?.hero === id) ? note('info', `Allies of your kingdom can also send ${HERO[id]} as a guest.`) : ''}` : note('info', `Win Stage ${h.joinsAfterStage} to welcome ${HERO[id]} to your court.`) : h.leads ? note('good', `${HERO[id]} leads your army.`) : button('Lead the army', `lead:${id}`, { kind: 'primary', wide: true, off: busy })}
    ${h.joined && busy ? `<p class="sub">${HERO[id]} ${h.sails ? 'is at sea and cannot go to battle until the ship is home.' : h.envoyTo ? 'is on an envoy journey and cannot go to battle until it is over.' : 'has a duty at court and cannot go to battle until called back.'}</p>` : ''}`;
  const best = v.posts.list.filter((p) => p.affinity === h.heroClass).map((p) => BLD[p.building][0]).join(' or ');
  const atCourt = `<div class="panel"><b class="gold">At court</b><p>Best posted at ${best}.${h.subject ? ` Can teach an heir ${APT[h.subject][0]} (${APT[h.subject][1]}).` : ''}</p></div>`;
  const real = HISTORICAL[id];
  if (real) {
    return [HERO[id], `${showcase(id, h.rarity, real.alt)}<p class="sub">${real.title} · ${CLASS[h.heroClass][0]} · ${RARITY[h.rarity][0]}</p>
      <div class="panel"><b class="gold">Based on history</b><p>${real.record}</p></div>
      <div class="panel"><b class="gold">Imagined for this game</b><p>${real.imagined} This portrait is an artist’s interpretation.</p></div>${atCourt}${war}${button('Court posts', 'posts', { wide: true })}`];
  }
  const t = IMAGINED[id];
  if (t) {
    return [HERO[id], `${showcase(id, h.rarity, t.alt)}<p class="sub">${t.role}</p><p>${t.about}</p>
      ${atCourt}${war}<p class="sub">An original character, imagined for this game.</p>${button('Court posts', 'posts', { wide: true })}`];
  }
  return ['Bagwis', `${showcase('bagwis', h.rarity, 'Bagwis, a young captain in blue with a spear and shield')}<p class="sub">River-guard captain · Mandirigma · Ilaya</p>
    ${war}${button('Open army', 'army', { wide: true })}`];
}

const trustWord = (c: Bond): string => (c.status === 'consort' ? 'Your consort' : c.status === 'friend' ? 'Your friend and counselor'
  : c.trust < 12 ? 'Curious about you' : c.trust < 35 ? 'Beginning to trust you' : 'Trusts you');
const trustBar = (c: Bond): string => `<div class="panel"><div class="row"><b class="gold">${trustWord(c)}</b><span>Trust ${c.trust}</span></div>${bar(c.trust / c.maxTrust, 'Trust')}</div>`;

function consortSheet(v: KingdomView, id: ConsortId): [string, string] {
  const c = v.consorts[id];
  const t = CONSORT[id];
  if (!c.arrived) return [t.name, `${showcase(id, 'love', t.alt)}<p class="sub">Age ${c.age} · ${t.role.toLowerCase()}</p><p>${t.about}</p>${note('info', `The road to your court is not safe yet. Win Stage ${c.arrivesAfterStage}, and she will come.`)}`];
  const n = c.needs;
  const need = !n ? '' : n.stage !== undefined ? `Win Stage ${n.stage}, and she will want to talk about it.`
    : n.judged !== undefined ? `Give ${n.judged} judgments in the throne room. She is watching how you rule.` : 'She would like to know you better first. Share a meal with her.';
  const busy = c.waitSeconds > 0;
  const talk = c.scene && !n && !busy ? button(c.status === 'friend' ? 'Talk about the future' : 'Speak with her', `talk:${id}`, { kind: 'primary', wide: true }) : '';
  return [t.name, `${showcase(id, 'love', t.alt)}<p class="sub">Age ${c.age} · ${t.role.toLowerCase()}</p><p>${t.about}</p>${trustBar(c)}
    ${c.status === 'consort' ? note('good', t.work(Math.round(c.bonus * 100))) : ''}
    ${busy ? note('info', `She has her own work to do. You can meet again in ${clock(c.waitSeconds)}.`) : need ? note('info', need) : ''}
    ${talk}${busy ? '' : button(`Share a meal (${c.meal.palay} Palay)`, `meal:${id}`, { wide: true, kind: talk ? 'plain' : 'primary', off: !c.meal.affordable })}
    <p class="sub">You can spend time together once every ${c.meetEveryHours} hours.</p>`];
}

/** Which exchange a conversation has reached, or null if it has ended. */
export const exchangeAt = (scene: Scene, path: readonly number[]): number | null =>
  path.reduce<number | null>((at, i) => (at === null ? null : scene.exchanges[at]?.[i]?.next ?? null), 0);

export function talkSheet(v: KingdomView, id: ConsortId, scene: Scene, path: readonly number[]): [string, string] {
  const x = CONSORT[id].scenes[scene.id]?.[exchangeAt(scene, path) ?? 0];
  const another = CONSORTS.some((o) => o !== id && v.consorts[o].status === 'consort');
  return [CONSORT[id].name, `${showcase(id, 'love')}<blockquote>${(another && x?.withAnother) || (x?.line ?? '')}</blockquote>${(x?.says ?? []).map(([king], i) => button(king, `say:${i}`, { wide: true })).join('')}`];
}

export interface Farewell { readonly id: ConsortId; readonly words: string; readonly spoken: boolean; readonly trust: number; readonly parting: Parting | 'meal' }
/** Her words at the end of a conversation. */
export function closingWords(id: ConsortId, scene: Scene, path: readonly number[], parting: Parting): string {
  if (parting === 'notYet') return CONSORT[id].notYet;
  const at = exchangeAt(scene, path.slice(0, -1)) ?? 0;
  return CONSORT[id].scenes[scene.id]?.[at]?.says[path.at(-1) ?? 0]?.[1] ?? '';
}
export const mealWords = (id: ConsortId, count: number): string => CONSORT[id].meals[count % CONSORT[id].meals.length] ?? '';

export function farewellSheet(v: KingdomView, f: Farewell): [string, string] {
  const feeling = f.parting === 'consort' ? `${CONSORT[f.id].name} is now your consort.` : f.trust > 0 ? `Her trust in you grew by ${f.trust}.` : f.trust < 0 ? `Her trust in you fell by ${-f.trust}.` : '';
  return [f.parting === 'meal' ? 'An evening together' : CONSORT[f.id].name, `${showcase(f.id, 'love')}${f.spoken ? `<blockquote>${f.words}</blockquote>` : `<p>${f.words}</p>`}
    ${feeling ? note(f.trust < 0 ? 'warn' : 'good', feeling) : ''}${trustBar(v.consorts[f.id])}${button('Farewell for now', 'close', { kind: 'primary', wide: true })}`];
}

const amounts = (a: Cost | undefined, sign: string): string => (Object.entries(a ?? {}) as [ResourceId, number][]).filter(([, n]) => n > 0)
  .map(([k, n]) => `<span class="cost">${icon(`r-${k}`, 18)}<b>${sign}${num(n)}</b> ${RES[k][0]}</span>`).join('');
const lean = (n: number): string => (n === 0 ? '' : `<span class="cost lean"><b>▲ ${n > 0 ? 'Habag' : 'Higpit'} ${Math.abs(n)}</b></span>`);
const bonds = (n: number | undefined): string => (n ? `<span class="cost"><b>${n > 0 ? '+' : '−'}${Math.abs(n)}</b> Ugnayan with every people</span>` : '');
const effectsOf = (habag: number, paid?: Cost, gained?: Cost, ugnayan?: number): string =>
  `<span class="costs">${lean(habag) + amounts(paid, '−') + amounts(gained, '+') + bonds(ugnayan) || '<span class="cost">No cost</span>'}</span>`;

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
  return ['Judgment', `<div class="plea">${petitionerFace(c.petition.id)}<div><b class="gold who">${t.who}</b><blockquote>${t.plea}</blockquote></div></div>
    <div class="choices">${c.petition.options.map((o, i) => `<button type="button" class="choice" data-act="choose-verdict:${i}" aria-pressed="${choice === i}"${o.refusal ? ' disabled' : ''}><b>${t.options[i]?.[0] ?? ''}</b>${effectsOf(o.habag, o.cost, o.gain)}${o.refusal ? `<small>${why(o, o.refusal.code)}</small>` : ''}</button>`).join('')}</div>
    ${button(choice === null ? 'Choose a judgment' : 'Give this judgment', `verdict:${c.petition.id}:${choice ?? ''}`, { kind: 'primary', wide: true, off: choice === null || c.petition.options[choice]?.refusal !== null })}${reputation(c)}`];
}

export interface Heard { readonly id: keyof typeof PETITION; readonly option: number; readonly verdict: Verdict }
export function verdictSheet(v: KingdomView, h: Heard): [string, string] {
  const t = PETITION[h.id].options[h.option];
  return ['Your word is given', `<div class="plea">${petitionerFace(h.id)}<div><b class="gold who">${t?.[0] ?? ''}</b><blockquote>${t?.[1] ?? ''}</blockquote></div></div><div class="panel">${effectsOf(h.verdict.habag, h.verdict.paid, h.verdict.gained)}</div>${reputation(v.court)}
    ${v.court.waiting > 0 ? button(`Hear the next (${v.court.waiting})`, 'judge', { kind: 'primary', wide: true }) : ''}${button('Return to court', 'close', { kind: v.court.waiting > 0 ? 'plain' : 'primary', wide: true })}`];
}

/** One of the story's moral choices, and what came of it. */
export function decisionSheet(v: KingdomView, id: ChoiceId, choice: number | null, verdict: Verdict | null): [string, string] {
  const c = v.choices.find((x) => x.id === id);
  const t = DECISION[id];
  if (!c) return ['', ''];
  if (c.chosen !== null) {
    return [t.options[c.chosen]?.[0] ?? '', `<p>${t.options[c.chosen]?.[1] ?? ''}</p>${verdict ? `<div class="panel">${effectsOf(verdict.habag, verdict.paid, verdict.gained, c.options[c.chosen]?.ugnayan)}</div>${reputation(v.court)}` : ''}${button('Continue', 'close', { kind: 'primary', wide: true })}`];
  }
  return [t.title, `<p>${t.ask}</p>
    <div class="choices">${c.options.map((o, i) => `<button type="button" class="choice" data-act="choose-verdict:${i}" aria-pressed="${choice === i}"${o.refusal ? ' disabled' : ''}><b>${t.options[i]?.[0] ?? ''}</b>${effectsOf(o.habag, o.cost, o.gain, o.ugnayan)}${o.refusal ? '<small>You do not have enough</small>' : ''}</button>`).join('')}</div>
    <p class="sub">You decide this only once.</p>
    ${button(choice === null ? 'Make a choice' : 'This is my decision', `decided:${id}:${choice ?? ''}`, { kind: 'primary', wide: true, off: choice === null || c.options[choice]?.refusal !== null })}${reputation(v.court)}`];
}
