import { missionsReady } from './missions';
import { CONTEST } from '../contest-text';
import { ENDING } from '../finale-text';
import type { ChoiceId } from '../../application';
import { DECISION } from '../story-text';
import type { ConsortId, Cost, HeroId, JudgmentOption, KingdomView, Parting, ResourceId, Scene, SkillSlot, SkillView, Verdict } from '../../application';
import { animalBadge } from './animals';
import { outfitBadge } from './outfit';
import { gearPlaces } from './gear';
import { weaponBadge, weaponPanel } from './weapon';
import { heirPerson, ART, outfitOf, painting, petitionerFace, raftsArt, shoreArt, forgeArt, gongArt, villageArt, oldtreeArt, wayArt } from '../art';
import { gameIcon, type GameIcon } from '../live/icons';
import { live } from '../live/live';
import { cutout } from '../live/scenes';
import { bar, button, icon, note } from '../components/parts';
import { CONSORT } from '../consort-text';
import { PETITION } from '../petition-text';
import { HISTORICAL, IMAGINED, LEGEND, RARITY, SIGNATURE, SIGNATURE_TEXT, STRIKE_NAME } from '../hero-text';
import { APT, ATTR, BLD, CLASS, COMMAND, HERO, PASSIVE, SKILL, STRIKE, RES, TRP, clock, num } from '../text';
import { CONSORTS, consortSheet, looks, trustWord, behindRow } from './family';
import { card, showcase, type PersonId } from './showcase';
import { bannerPicture } from './festival';
import { LOOK_ART } from '../art';
import { guide } from './screens';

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
  const next = v.heirs.findIndex((x) => x.successor);
  const speaks = h.arrived && h.waitSeconds === 0 && h.scene !== null && !h.needs;
  const asker = c.petition ? `<button type="button" class="asker-call" data-act="judge"><span>${petitionerFace(c.petition.id, 'big')}</span><b>Someone asks for justice</b></button>` : '';
  const f = v.festival;
  const flag = v.shop.find((x) => x.kind === 'banner' && x.on);
  const pista = f.open ? `<button type="button" class="pista" data-act="pista">${flag ? `<img class="ani" src="${LOOK_ART[flag.id]}" alt="" decoding="async">` : bannerPicture()}<b>Pista ng Ani</b><small>${f.earned >= f.decreeAt && !f.decree ? 'Your decree is ready' : `${num(f.marks)} marks`}</small></button>` : v.banner.hung ? `<button type="button" class="pista quiet" data-act="pista" aria-label="Harvest banner">${bannerPicture()}</button>` : flag ? `<button type="button" class="pista quiet" data-act="shop-pick:${flag.id}" aria-label="Your banner"><img class="ani" src="${LOOK_ART[flag.id]}" alt="" decoding="async"></button>` : '';
  const w = v.habagat;
  const voyage = w.days > 0 || w.ready > 0 ? `<button type="button" class="pista" data-act="habagat">${wayArt('voyage')}<b>Habagat Voyage</b><small>${w.ready > 0 ? 'A chest is ready' : `${num(w.points)} points`}</small></button>` : '';
  const k = v.contest;
  const contest = k.open ? `<button type="button" class="contest-call${k.ready > 0 ? ' calls' : ''}" data-act="contest">${gameIcon(CONTEST[k.id].icon, 46)}<b>${CONTEST[k.id].title}</b>${k.ready > 0 ? '' : `<small>${num(k.points)} points</small>`}${k.ready > 0 ? `<em>${k.ready}</em>` : ''}</button>` : '';
  const person = (id: PersonId, name: string, about: string, side: string, bubble = ''): string =>
    `<button type="button" class="stand ${side}" data-act="person:${id}">${cutout(isConsort(id) ? looks(v, id) : outfitOf(id))}${bubble ? `<span class="bubble">${bubble}</span>` : ''}<span class="plate"><b>${name}</b><small>${about}</small></span></button>`;
  return `<div class="court${g ? ' led' : ''}${next >= 0 && h.arrived ? ' trio' : ''}">${live(h.arrived ? `court|${outfitOf(lead)}|${looks(v, her)}${next >= 0 ? `|${heirPerson(next)}` : ''}` : `court|${outfitOf(lead)}`, ART.throneRoom, 'hall')}
    <div class="throne"><h2 class="sr">Throne room</h2>${v.finale?.ending ? `<small class="gold">${ENDING[v.finale.ending.id].title}</small>` : ''}${voyage || pista}${contest}${asker}</div>
    ${next >= 0 && h.arrived ? `<button type="button" class="next-ruler" data-act="heir:${next}"><b>${v.heirs[next]!.name}</b><small>Your successor</small></button>` : ''}
    <div class="stands${h.arrived ? '' : ' one'}">${person(lead, HERO[lead], 'Leads your army', 'left')}${h.arrived ? person(her, CONSORT[her].name, h.waitSeconds > 0 ? `Meet in ${clock(h.waitSeconds)}` : trustWord(h), 'right', speaks ? 'May I speak with you?' : v.moment?.waitSeconds === 0 && v.moment.her === her ? 'Come home a while. You must see this.' : '') : ''}</div>
    <div class="altar">${g ? `<div class="card guide"><span>${g[0]}</span>${button(g[2], g[1], { kind: 'primary' })}</div>` : ''}
    <div class="doors">${door('judge', 'judge', 'Judge', !c.open ? `From Kingdom ${c.unlockKL}` : c.waiting > 0 ? 'Someone waits' : 'The court is quiet', c.waiting, !c.open)}${door('army', 'army', 'Army', 'Train troops')}${door('missions', 'chest', 'Missions', m.ready + m.week.ready > 0 ? 'Claim your reward' : ready > 0 ? 'A gift for today' : m.list.length === 0 ? `From Kingdom ${m.unlockKL}` : `${m.points} of 100 points`, ready)}${door('summons', 'horn', 'Summon', 'Call heroes', v.inventory.panawagan)}
    ${door('posts', 'sash', 'Court posts', v.posts.seats === 0 ? `From Kingdom ${v.posts.seatsKL[0]}` : `${v.posts.used} of ${v.posts.seats} filled`, 0, v.posts.seats === 0)}${door('neighbors', 'boat', 'Neighbors', !n.open ? `From Kingdom ${n.unlockKL}` : n.list.some((f) => f.envoy?.secondsLeft === 0) ? 'An envoy has news' : n.list.some((f) => f.request) ? 'Someone asks for help' : 'Gifts and envoys', news, !n.open)}${door('trade', 'trade', 'Trade', v.trade.slots.length === 0 ? 'Needs a Pantalan' : v.trade.slots.some((x) => x.restSeconds === 0 && x.left >= 1) ? 'A trader is ready' : 'Traders are resting', 0, v.trade.slots.length === 0)}${online ? door('arena', 'cup', 'Arena', 'Fight other rulers') : door('smithy', 'swords', 'Smithy', 'Equipment')}</div></div></div>`;
}

/** Your own heroes first. The arrows on a hero's page follow the same order. */
const inOrder = (v: KingdomView): KingdomView['heroes'] => [...v.heroes].sort((a, b) => Number(b.joined) - Number(a.joined));

export function heroesScreen(v: KingdomView): string {
  const inv = v.inventory;
  const role = (id: HeroId): string => {
    const h = v.heroes.find((x) => x.id === id);
    return !h?.joined ? h?.joinsAfterStage === null ? `${RARITY[h.rarity][0]} · can be called` : `Joins after Stage ${h?.joinsAfterStage}` : h.sails ? 'At sea' : h.envoyTo ? 'On an envoy journey' : h.post ? `Serves at ${BLD[h.post][0]}` : h.teaches !== null ? `Teaches ${v.heirs[h.teaches]?.name ?? 'your heir'}` : h.leads ? 'Leads your army' : h.squad ? `Leads your ${TRP[h.squad][0]}` : 'Free for a post';
  };
  return `<div class="head"><h2>Heroes</h2></div><div class="body"><div class="panel"><div class="row"><span>Panawagan Tokens</span><b>${inv.panawagan}</b></div>${button('Call heroes', 'summons', { kind: inv.panawagan > 0 ? 'primary' : 'plain', wide: true })}</div><div class="people-grid">${inOrder(v).map((h) => card(h.id, HERO[h.id], h.joined ? `Lv ${h.level} · ${'★'.repeat(h.star)} · ${role(h.id)}` : role(h.id), h.rarity, !h.joined)).join('')}</div>
    <div class="panel"><div class="row"><span>Aral: Small, Medium, Large</span><b>${inv.aralSmall}, ${inv.aralMedium}, ${inv.aralLarge}</b></div><div class="row"><span>Alaala Fragments</span><b>${v.summon.fragments}</b></div><p class="sub">Tap a hero to use Aral for XP, or Fragments for stars.</p></div>
    ${button('Court posts', 'posts', { wide: true })}<p class="sub">Some of these heroes lived in different ages, some only in epics, and some were imagined for this game. The game gathers them in a fictional archipelago.</p></div>`;
}

export type HeroTab = 'grow' | 'skills' | 'gear' | 'story';
const HERO_TABS: Record<HeroTab, string> = { grow: 'Grow', skills: 'Skills', gear: 'Gear', story: 'Story' };

export function personSheet(v: KingdomView, id: PersonId, tab?: HeroTab): [string, string] {
  if (isConsort(id)) return consortSheet(v, id);
  const h = v.heroes.find((x) => x.id === id);
  if (!h) return ['', ''];
  const list = inOrder(v);
  const at = list.indexOf(h);
  const turn = (by: 1 | -1): string => {
    const to = list[(at + by + list.length) % list.length]!.id;
    return `<button type="button" class="turn ${by > 0 ? 'next' : 'prev'}" data-act="hero-turn:${to}" aria-label="${by > 0 ? 'Next' : 'Previous'} hero: ${HERO[to]}">${icon('i-back', 24, by > 0 ? 'flip' : '')}</button>`;
  };
  const story = heroStory(v, h);
  const tabs = (Object.keys(HERO_TABS) as HeroTab[]).filter((t) => h.joined || t === 'skills' || t === 'story');
  const now = tab && tabs.includes(tab) ? tab : h.joined ? 'grow' : 'story';
  const page = now === 'grow' ? growPage(v, h) : now === 'skills' ? skillsPage(v, h) : now === 'gear' ? `${attributes(h)}${weaponPanel(v, h)}${gearPlaces(v, id)}<p class="sub">Tap a place to give ${HERO[id]} an item from your store.</p>` : story.page;
  const duty = h.leads ? 'Commands your army' : h.squad ? `Leads your ${TRP[h.squad][0]}` : h.busy ? 'Has a duty' : h.joined ? 'Free' : '';
  const act = !h.joined ? h.joinsAfterStage === null ? `${button('Call heroes', 'summons', { kind: 'primary', wide: true })}${v.neighbors.list.some((f) => f.guest?.hero === id) ? note('info', `Allies of your kingdom can also send ${HERO[id]} as a guest.`) : ''}` : note('info', `Win Stage ${h.joinsAfterStage} to welcome ${HERO[id]} to your court.`)
    : h.leads ? note('good', `${HERO[id]} leads your army.`) : button('Lead the army', `lead:${id}`, { wide: true, off: h.busy });
  return [HERO[id], `<div class="hero-stage">${showcase(id, h.rarity, story.alt)}${turn(-1)}${turn(1)}${outfitBadge(h)}${animalBadge(v, id)}${weaponBadge(h)}<div class="hero-plate"><b>${h.joined ? `Level ${h.level}` : RARITY[h.rarity][0]}</b>${h.joined ? `<span class="stars" role="img" aria-label="${h.star} of ${h.maxStar} stars">${'★'.repeat(h.star)}<i>${'★'.repeat(h.maxStar - h.star)}</i></span>` : ''}<small>${CLASS[h.heroClass][0]} · ${RARITY[h.rarity][0]}${duty ? ` · ${duty}` : ''}</small></div></div>
    <div class="hero-tabs" role="group" aria-label="Pages">${tabs.map((t) => `<button type="button" data-act="hero-tab:${t}" aria-pressed="${t === now}">${HERO_TABS[t]}</button>`).join('')}</div>
    <div class="hero-page" data-key="${now}">${page}</div>${act}
    ${h.joined && h.busy ? `<p class="sub">${HERO[id]} ${h.sails ? 'is at sea and cannot go to battle until the ship is home.' : h.envoyTo ? 'is on an envoy journey and cannot go to battle until it is over.' : 'has a duty at court and cannot go to battle until called back.'}</p>` : ''}`];
}

type Hero = KingdomView['heroes'][number];
const attributes = (h: Hero): string => `<div class="attrs">${(['lakas', 'liksi', 'tatag', 'talino', 'pamumuno'] as const).map((k) => `<div><small>${ATTR[k]}</small><b>${Math.round(h.attributes[k])}</b></div>`).join('')}</div>`;

function growPage(v: KingdomView, h: Hero): string {
  const { id } = h;
  const have = v.inventory.aralSmall;
  const next = Math.min(h.aralToNext, have);
  const all = Math.min(h.aralToCap, have);
  const bigAral = (size: string, n: number, xp: number): string => (n > 0 ? button(`Use 1 ${size} Aral of ${n} (${num(xp)} XP)`, `aral:${id}:1:${size.toLowerCase()}`, { wide: true }) : '');
  return `${attributes(h)}${behindRow(h)}<div class="panel growth"><div class="row"><b class="gold">Level ${h.level}</b><span>${h.aralToCap === 0 ? `Limit: ${h.levelCap}` : `${num(h.xp)} / ${num(h.xpNeeded)} XP`}</span></div>
    ${bar(h.aralToCap === 0 ? 1 : h.xp / h.xpNeeded, 'Progress to the next level')}
    ${h.aralToCap === 0 ? `<p class="sub">${h.level >= 50 ? 'This is the highest level.' : `Heroes can grow 5 levels for each Kingdom Level.${h.xp > 0 ? ' Extra XP is kept until then.' : ''}`}</p>${h.level >= 50 ? '' : button('See Bahay-Hari', 'building:bahayHari', { wide: true })}`
      : `<p class="sub">You have ${have} Small Aral. Each gives 100 XP. Winning battles also trains the heroes in your army.</p>${have > 0 ? `<div class="pair">${button(`Use ${next}`, `aral:${id}:${next}`, { kind: 'primary' })}${all > next ? button(`Use ${all}`, `aral:${id}:${all}`) : ''}</div>` : ''}${bigAral('Medium', v.inventory.aralMedium, 500)}${bigAral('Large', v.inventory.aralLarge, 2500)}`}</div>
    <div class="panel growth"><div class="row"><b class="gold">Stars</b><span class="stars" role="img" aria-label="${h.star} of ${h.maxStar} stars">${'★'.repeat(h.star)}<i>${'★'.repeat(h.maxStar - h.star)}</i></span></div>
      ${h.starCost === null ? '<p class="sub">Every star is won.</p>' : `<p class="sub">Each star adds ${Math.round(h.starBonus * 100)}% to every attribute. The next star needs ${h.starCost} Alaala Fragments. You have ${v.summon.fragments}.</p>${button(`Raise to ${h.star + 1} stars`, `star:${id}`, { wide: true, kind: v.summon.fragments >= h.starCost ? 'primary' : 'plain', off: v.summon.fragments < h.starCost })}`}</div>`;
}

function skillsPage(v: KingdomView, h: Hero): string {
  const { id } = h;
  const pct = (n: number): number => Math.round(n * 1000) / 10;
  const panel = (slot: SkillSlot, k: SkillView, name: string, text: string): string => `<div class="panel growth"><div class="row"><b class="gold">${name}</b><span>${k.unlocked ? `Skill level ${k.level}` : `${icon('i-lock', 16)} Level ${k.unlockLevel}`}</span></div>${text}
      ${!h.joined || !k.unlocked ? '' : k.cost === null || k.next === null ? '<p class="sub">This is the highest level.</p>' : button(`Raise to ${pct(k.next)}% for ${k.cost} Husay`, `skill:${id}:${slot}`, { wide: true, kind: v.inventory.husay >= k.cost ? 'primary' : 'plain', off: v.inventory.husay < k.cost })}</div>`;
  const p = h.passive;
  const strike = `<p><b class="strike ${h.strike.kind}">${STRIKE_NAME[id]}</b> <small>${STRIKE[h.strike.kind][0]}</small></p><p>Leading one kind of troops: ${STRIKE[h.strike.kind][1](pct(h.strike.effect), 'those troops')} for a round.</p>`;
  return `${h.joined ? `<div class="row"><span>Husay Tokens</span><b>${v.inventory.husay}</b></div>` : ''}${h.signature ? `<div class="panel signature"><small>Signature</small><b class="gold">${SIGNATURE[id]}</b><p>${SIGNATURE_TEXT[h.signature.kind](Math.round(h.signature.value * 100))}</p></div>` : ''}
    ${h.skill ? panel('active', h.skill, 'Battle skill', `${strike}<p><b class="gold">${SKILL[h.skill.id][0]}</b></p><p>Commanding the army, in rounds 2 and 6: ${SKILL[h.skill.id][1](pct(h.skill.effect))}.</p><p class="sub">Raising this skill makes both stronger.</p>`) : ''}
    ${panel('passive', p, PASSIVE[p.id][0], `<p>In every round: ${PASSIVE[p.id][1](pct(p.effect))}.</p>${h.suits ? `<p class="sub">Full strength when ${HERO[id]} commands the army or leads ${TRP[h.suits][0]}. Half strength when leading other troops.</p>` : ''}`)}
    ${h.command ? panel('command', h.command, COMMAND[h.command.id][0], `<p>Only when commanding the army: ${COMMAND[h.command.id][1](pct(h.command.effect))}.</p>`) : ''}
    ${h.joined ? '<p class="sub">Husay Tokens come from daily missions.</p>' : ''}`;
}

/** What the game says about a hero, with the record, the tale and the invention kept apart. */
function heroStory(v: KingdomView, h: Hero): { readonly alt: string; readonly page: string } {
  const { id } = h;
  const best = v.posts.list.filter((p) => p.affinity === h.heroClass).map((p) => BLD[p.building][0]).join(' or ');
  const atCourt = `<div class="panel"><b class="gold">At court</b><p>Best posted at ${best}.${h.subject ? ` Can teach an heir ${APT[h.subject][0]} (${APT[h.subject][1]}).` : ''}</p></div>${button('Court posts', 'posts', { wide: true })}`;
  const told = (title: string, head: string, text: string, imagined: string): string => `<p class="sub">${title}</p><div class="panel"><b class="gold">${head}</b><p>${text}</p></div><div class="panel"><b class="gold">Imagined for this game</b><p>${imagined}</p></div>${atCourt}`;
  const real = HISTORICAL[id];
  if (real) return { alt: real.alt, page: told(real.title, 'Based on history', real.record, `${real.imagined} This portrait is an artist’s interpretation.`) };
  const tale = LEGEND[id];
  if (tale) return { alt: tale.alt, page: told(tale.title, 'The tale', tale.tale, tale.imagined) };
  const t = IMAGINED[id];
  if (t) return { alt: t.alt, page: `<p class="sub">${t.role}</p><p>${t.about}</p>${atCourt}<p class="sub">An original character, imagined for this game.</p>` };
  return { alt: 'Bagwis, a young captain in blue with a spear and shield', page: `<p class="sub">River-guard captain · Mandirigma · Ilaya</p><p>He has guarded the river gate since he was old enough to lift a shield, and he led your army before anyone else would.</p>${atCourt}<p class="sub">An original character, imagined for this game.</p>` };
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

/** The painted scene of a choice, if it has one. */
const sceneArt = (id: ChoiceId): string => (id === 'rafts' ? `<img class="ending" src="${raftsArt}" alt="A town of rafts tied together in the storm, with lamps in its windows">`
  : id === 'shore' ? `<img class="ending" src="${shoreArt}" alt="The morning after the storm: leaders around a wet map on a table, and thousands of rafts on a bright sea">`
  : id === 'forge' ? `<img class="ending" src="${forgeArt}" alt="Smiths strike their anvils in a long row at night, under a smoking mountain, while boats wait at the black steps">`
  : id === 'gong' ? `<img class="ending" src="${gongArt}" alt="A great gong on a beach in the morning, with Alipato, many people and their boats, and a new black island across the sea">`
  : id === 'path' ? `<img class="ending" src="${villageArt}" alt="A hidden village of wooden houses and hanging bridges between great trees, in the evening fog">`
  : id === 'wood' ? `<img class="ending" src="${oldtreeArt}" alt="Ulop and leaders of the five peoples stand under an enormous old tree. The axes lie on the ground, and young trees wait in baskets">` : '');
/** One of the story's moral choices, and what came of it. */
export function decisionSheet(v: KingdomView, id: ChoiceId, choice: number | null, verdict: Verdict | null): [string, string] {
  const c = v.choices.find((x) => x.id === id);
  const t = DECISION[id];
  if (!c) return ['', ''];
  if (c.chosen !== null) {
    return [t.options[c.chosen]?.[0] ?? '', `${sceneArt(id)}<p>${t.options[c.chosen]?.[1] ?? ''}</p>${verdict ? `<div class="panel">${effectsOf(verdict.habag, verdict.paid, verdict.gained, c.options[c.chosen]?.ugnayan)}</div>${reputation(v.court)}` : ''}${button('Continue', 'close', { kind: 'primary', wide: true })}`];
  }
  return [t.title, `${sceneArt(id)}<p>${t.ask}</p>
    <div class="choices">${c.options.map((o, i) => `<button type="button" class="choice" data-act="choose-verdict:${i}" aria-pressed="${choice === i}"${o.refusal ? ' disabled' : ''}><b>${t.options[i]?.[0] ?? ''}</b>${effectsOf(o.habag, o.cost, o.gain, o.ugnayan)}${o.refusal ? '<small>You do not have enough</small>' : ''}</button>`).join('')}</div>
    <p class="sub">You decide this only once.</p>
    ${button(choice === null ? 'Make a choice' : 'This is my decision', `decided:${id}:${choice ?? ''}`, { kind: 'primary', wide: true, off: choice === null || c.options[choice]?.refusal !== null })}${reputation(v.court)}`];
}
