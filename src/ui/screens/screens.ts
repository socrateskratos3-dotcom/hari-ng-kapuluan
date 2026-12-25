import type { OnlinePlay } from '../../application';
import { showcase } from './showcase';
import type { TroopRank } from '../../application';
import { DECISION } from '../story-text';
import type { ChoiceId, FactionId, BattleReport, FormationId, KingdomView, MarchView, PrepView, SaveStatus, TrainQuote, TroopCounts, TroopType } from '../../application';
import { ENDING, AT_COUNCIL, JUDGED } from '../finale-text';
import { ART, outfitOf, towerArt, neighborArt, seaArt, gearArt, MAPS, painting } from '../art';
import { TROOP_TYPES, troopTotal } from '../../application';
import { gearName } from './gear';
import { STRIKE_NAME } from '../hero-text';
import { plain, bar, button, costRow, icon, note, stars, troopArt } from '../components/parts';
import { WEATHER, fireText, fogText, weatherText, FOLK, BOSS, BOSS_SKILL, CHAPTER, COMMAND, STORY, chapterOf, HERO, PASSIVE, SKILL, STRIKE, BLD, FRM, RES, TRP, clock, compact, missingText, num, refusalText, span } from '../text';
import { bakalWarning } from './sheets';
import { kingdomScene } from './kingdom-scene';
import { gameIcon } from '../live/icons';
import { live } from '../live/live';
import { soundOn } from '../live/sound';

export function topBar(v: KingdomView): string {
  const chips = v.resources.map((r) => {
    const full = r.amount >= r.cap;
    return `<button type="button" class="chip${full ? ' full' : ''}${r.id === 'palay' && v.starving ? ' empty' : ''}" data-act="resource:${r.id}"
      aria-label="${RES[r.id][0]}: ${num(r.amount)} of ${num(r.cap)}">${gameIcon(r.id, 30)}<b>${compact(r.amount)}</b><i class="fill" style="width:${Math.min(100, (r.amount / r.cap) * 100).toFixed(0)}%"></i></button>`;
  }).join('');
  const lead = v.heroes.find((h) => h.leads)?.id ?? 'bagwis';
  const ring = v.shop.find((x) => x.kind === 'frame' && x.on);
  return `<header class="top"><div class="title"><button type="button" class="avatar f${v.ruler.title}${ring ? ` ${ring.id}` : ''}" style="--p:${v.ruler.next === null ? 100 : ((v.ruler.xp / v.ruler.next) * 100).toFixed(1)}%" data-act="ruler" aria-label="Ruler Level ${v.ruler.level}${v.ruler.gifts > 0 ? ', gifts wait for you' : ''}"><img src="${ART[outfitOf(lead)]}" alt=""><span class="kl">${v.ruler.level}</span>${v.ruler.gifts > 0 ? '<i class="gift"></i>' : ''}</button>
    <div class="realm"><h1>Dalisay</h1><small>Kingdom ${v.kingdomLevel}</small></div><button type="button" class="people top-perlas" data-act="shop" aria-label="Perlas shop. You have ${num(v.inventory.perlas)} Perlas"><i class="pearl" aria-hidden="true"></i>${num(v.inventory.perlas)}</button><button type="button" class="people" data-act="people" aria-label="People: ${num(v.population)} of ${num(v.populationCap)}">
    ${icon('i-people', 18)} ${num(v.population)}</button><button type="button" class="round cog" data-act="tab:more" aria-label="More: save and settings">${gameIcon('gear', 34)}</button></div><div class="chips">${chips}</div></header>`;
}
export function tabBar(tab: string): string {
  const tabs = [['court', 'Court', 'court'], ['kingdom', 'Kingdom', 'house'], ['heroes', 'Heroes', 'hero'], ['consorts', 'Family', 'flower'], ['campaign', 'Campaign', 'map']] as const;
  return `<nav class="tabs" aria-label="Main">${tabs.map(([id, label, ic]) =>
    `<button type="button" data-act="tab:${id}"${tab === id ? ' aria-current="page"' : ''}>${gameIcon(ic, 44)}<span>${label}</span></button>`).join('')}</nav>`;
}

/** The next useful step while the kingdom is new. */
export function guide(v: KingdomView): [text: string, act: string, label: string] | null {
  const level = (id: string): number => v.buildings.find((b) => b.id === id)?.level ?? 0;
  const unnamed = v.heirs.findIndex((h) => h.name === null);
  if (unnamed >= 0) return ['An heir has come to your family. The court awaits a name.', `heir:${unnamed}`, 'Choose'];
  const back = v.heirs.findIndex((h) => h.journey?.secondsLeft === 0);
  if (back >= 0) return [`${v.heirs[back]!.name} is home from the journey, and has a story to tell.`, `heir-home:${back}`, 'Listen'];
  if (level('sanayan') === 0) return ['Raiders are on the river. Build a Sanayan to train defenders.', 'building:sanayan', 'Build'];
  if (v.army.firstMuster && troopTotal(v.army.available) === 0) return ['Call the first muster: 40 Bantay and 40 Talim.', 'army', 'Train'];
  if ((v.stages[0]?.stars ?? 0) === 0 && troopTotal(v.army.available) > 0) return ['Your troops are ready. Face the first raiders.', 'tab:campaign', 'March'];
  if (v.kingdomLevel === 1 && v.buildings.every((b) => b.secondsLeft === null)) return ['Raise Bahay-Hari to level 2 to unlock the Minahan.', 'building:bahayHari', 'View'];
  const home = v.sea.ships.find((x) => x.voyage?.secondsLeft === 0)?.voyage;
  if (home) return [`${HERO[home.captain]} is home from the sea.`, 'sea', 'Welcome'];
  const news = v.neighbors.list.find((f) => f.envoy?.secondsLeft === 0);
  if (news?.envoy) return [`${HERO[news.envoy.hero]} is home with news from ${FOLK[news.id].short}.`, `folk:${news.id}`, 'Listen'];
  const open = v.choices.find((c) => c.chosen === null);
  if (open) return [DECISION[open.id].title, `decide:${open.id}`, 'Decide'];
  const asks = v.neighbors.list.find((f) => f.request && !f.request.refusal);
  if (v.missions.ready > 0) return ['You finished a daily mission. Your reward is waiting.', 'missions', 'Claim'];
  if (v.missions.week.ready > 0) return ['You finished a weekly mission. Your reward is waiting.', 'missions-tab:weekly', 'Claim'];
  if (asks) return [`${FOLK[asks.id].name} asks for your help.`, `folk:${asks.id}`, 'Listen'];
  const best = [...v.army.ranks].reverse().find((x) => x.open)!;
  if (best.rank > 1 && !v.army.training && TROOP_TYPES.every((t) => (v.army.byRank[t][best.rank - 1] ?? 0) === 0) && troopTotal(v.army.wounded) === 0) return [`Your Sanayan can train rank ${best.rank} troops now.`, 'army', 'Train'];
  if (v.finale && !v.finale.ending) return ['The Council waits for you at Limang Ilog.', 'council', 'View'];
  return null;
}

export function kingdomScreen(v: KingdomView, online = false, hour = 12, calling = false): string {
  const g = guide(v);
  const working = v.buildings.filter((b) => b.secondsLeft !== null).length;
  const builder = v.buildings.flatMap((work) => (work.secondsLeft === null ? []
    : [`<button type="button" class="card" data-act="building:${work.id}">${icon('i-hammer', 24, 'gold')}<span><b>${BLD[work.id][0]} ${working + v.builders.free > 1 ? '' : 'to level '}${work.level + 1}</b>${bar(work.progress, 'Building progress')}</span><b class="gold">${clock(work.secondsLeft)}</b></button>`])).join('')
    + (v.builders.free > 0 ? `<div class="card idle">${icon('i-hammer', 24)}<span>${v.builders.count === 1 ? 'Your builder is free.' : v.builders.free === 2 ? 'Both builders are free.' : 'One builder is free.'}${working > 0 ? '' : ' Tap a building to improve it.'}</span></div>` : '');
  // The ship or envoy who is home, or will be home first.
  const out = [
    ...v.sea.ships.flatMap((x) => (x.voyage ? [{ ...x.voyage, who: x.voyage.captain, act: 'sea', art: seaArt(x.voyage.to, 'tiny'), say: ['is at sea', 'is home from the sea'] }] : [])),
    ...v.neighbors.list.flatMap((f) => (f.envoy ? [{ ...f.envoy, who: f.envoy.hero, act: `folk:${f.id}`, art: neighborArt(f.id, 'tiny'), say: [`visits ${FOLK[f.id].short}`, 'is home with news'] }] : [])),
  ].sort((a, b) => a.secondsLeft - b.secondsLeft)[0];
  const ship = out ? `<button type="button" class="card" data-act="${out.act}">${out.art}<span><b>${HERO[out.who]} ${out.say[out.secondsLeft > 0 ? 0 : 1]}</b>${bar(out.progress, 'Journey')}</span><b class="gold">${out.secondsLeft > 0 ? clock(out.secondsLeft) : 'Welcome'}</b></button>` : '';
  const training = v.army.training ? `<button type="button" class="card" data-act="army">${icon('c-mandirigma', 24, 'gold')}<span><b>Training ${troopTotal(v.army.training.troops)}</b>${bar(v.army.training.progress, 'Training progress')}</span><b class="gold">${clock(v.army.training.secondsLeft)}</b></button>` : '';
  const wounded = troopTotal(v.army.wounded) > 0 && v.army.nextHealSeconds !== null
    ? `<button type="button" class="card" data-act="army"><span>${troopTotal(v.army.wounded)} wounded are resting</span><b class="gold">${clock(v.army.nextHealSeconds)}</b></button>` : '';
  return `${kingdomScene(v, online, hour, calling)}<div class="dock">${v.starving ? note('warn', 'Palay is 0. People are leaving and troops fight 10% weaker.') : ''}
    ${g ? `<div class="card guide"><span>${g[0]}</span>${button(g[2], g[1], { kind: 'primary' })}</div>` : ''}${working + v.builders.free > 1 && working > 0 ? `<div class="works">${builder}</div>` : builder}${ship}${training}${wounded}</div>`;
}

const header = (title: string, back = true): string =>
  `<div class="head">${back ? `<button type="button" class="round" data-act="back" aria-label="Back">${icon('i-back', 22)}</button>` : ''}<h2>${title}</h2></div>`;
const stepper = (value: number, act: string, max: number, label: string): string => `<div class="stepper" role="group" aria-label="${label}">
  <button type="button" data-act="${act}:-10" aria-label="10 fewer"${value <= 0 ? ' disabled' : ''}>−10</button><button type="button" data-act="${act}:-1" aria-label="1 fewer"${value <= 0 ? ' disabled' : ''}>−</button>
  <output>${num(value)}</output><button type="button" data-act="${act}:1" aria-label="1 more"${value >= max ? ' disabled' : ''}>+</button>
  <button type="button" data-act="${act}:10" aria-label="10 more"${value >= max ? ' disabled' : ''}>+10</button><button type="button" data-act="${act}:max"${value >= max ? ' disabled' : ''}>Max</button></div>`;

/** "Rank 2: 40 · Rank 3: 12", or nothing while every troop is of rank 1. */
const higher = (v: KingdomView, t: TroopType): string => [2, 3].map((r) => [r, v.army.byRank[t][r - 1] ?? 0] as const).filter(([, n]) => n > 0).map(([r, n]) => `Rank ${r}: ${num(n)}`).join(' · ');

export function armyScreen(v: KingdomView, pick: TroopType, count: number, q: TrainQuote, each: TrainQuote['cost'], rank: TroopRank, from: 0 | TroopRank, requires: string): string {
  const a = v.army;
  const cards = TROOP_TYPES.map((t) => `<button type="button" class="troop${t === pick ? ' on' : ''}" data-act="pick:${t}" aria-pressed="${t === pick}">
    ${troopArt(t)}<b>${TRP[t][0]}</b><small>${TRP[t][1]}</small><span class="gold">${num(a.available[t])} ready</span>${higher(v, t) ? `<small>${higher(v, t).replace(' · ', '<br>')}</small>` : ''}${a.wounded[t] > 0 ? `<small class="bad">${a.wounded[t]} wounded</small>` : ''}</button>`).join('');
  const canMuster = !a.training && (v.buildings.find((b) => b.id === 'sanayan')?.level ?? 0) > 0;
  const muster = a.firstMuster && canMuster ? `<div class="panel"><b class="gold">First muster</b><p>Forty Bantay and forty Talim answer at once. This happens only one time.</p>${costRow(a.firstMuster.cost, lacking(v, a.firstMuster.cost))}
    ${button('Call the first muster', 'muster', { kind: 'primary', wide: true, off: lacking(v, a.firstMuster.cost) !== null })}</div>` : '';
  const training = a.training ? `<div class="panel"><div class="row"><b>Training ${troopTotal(a.training.troops)} ${TROOP_TYPES.filter((t) => (a.training?.troops[t] ?? 0) > 0).map((t) => TRP[t][0]).join(', ')}${a.training.rank > 1 ? `, rank ${a.training.rank}` : ''}</b><b class="gold">${clock(a.training.secondsLeft)}</b></div>${bar(a.training.progress, 'Training progress')}</div>` : '';
  const blocked = q.refusal?.code === 'NEEDS_BUILDING' ? `${note('warn', refusalText(q.refusal))}${button(`Go to ${requires ? BLD[requires as keyof typeof BLD][0] : ''}`, `building:${requires}`, { wide: true })}` : '';
  const level = a.ranks[rank - 1]!;
  const st = a.stats[pick];
  const lower = a.ranks.filter((x) => x.rank < rank && (a.byRank[pick][x.rank - 1] ?? 0) > 0);
  const option = (act: string, on: boolean, name: string, about: string, off = false): string => `<button type="button" class="form${on ? ' on' : ''}" data-act="${act}" aria-pressed="${on}"${off ? ' disabled' : ''}><b>${name}</b><small>${about}</small></button>`;
  const ranks = `<div class="forms" role="group" aria-label="Rank">${a.ranks.map((x) => option(`rank:${x.rank}`, x.rank === rank, `Rank ${x.rank}`, x.open ? x.rank === 1 ? 'Basic' : `×${x.stats} strength` : `Needs Sanayan ${x.sanayan}`, !x.open)).join('')}</div>
    <p class="sub">Attack ${num(st.atk * level.stats)} · Defense ${num(st.def * level.stats)} · Health ${num(st.hp * level.stats)}</p>${lower.length === 0 ? '' : `<div class="forms" role="group" aria-label="Who trains">${option('from:0', from === 0, 'New', 'New troops join')}${lower.map((x) => option(`from:${x.rank}`, from === x.rank, `Rank ${x.rank}`, `${num(a.byRank[pick][x.rank - 1] ?? 0)} can train again`)).join('')}</div>${from > 0 ? '<p class="sub">They pay only the difference, and cannot fight until they are done.</p>' : ''}`}`;
  const form = blocked || `<div class="panel"><b>Train ${TRP[pick][0]}</b>${ranks}${stepper(count, 'count', q.max, 'How many to train')}${count > 0 ? `${costRow(q.cost, q.missing)}<div class="row"><span>Time</span><b>${span(q.timeMs)}</b></div>` : `<div><small>Each one costs</small>${costRow(each, lacking(v, each))}</div>${q.max < 1 ? note('info', `You cannot afford one ${TRP[pick][0]} yet. ${missingText(lacking(v, each) ?? {})}`) : ''}`}</div>${v.bakalReserve > 0 && count > 0 && q.bakalAfter < v.bakalReserve ? bakalWarning(v.bakalReserve) : ''}
    ${q.refusal && q.refusal.code !== 'INVALID_AMOUNT' ? note('info', refusalText(q.refusal)) : ''}
    ${button(count > 0 ? `Train ${num(count)}${rank > 1 ? ` to rank ${rank}` : ''}` : 'Choose how many', 'train', { kind: a.firstMuster ? 'plain' : 'primary', wide: true, off: q.refusal !== null || q.missing !== null })}`;
  return `${header('Army')}<div class="body"><div class="panel three"><div><b>${num(troopTotal(a.available))}</b><small>ready</small></div><div><b>${num(troopTotal(a.wounded))}</b><small>wounded</small></div>
    <div><b>${num(a.cap)}</b><small>largest army</small></div></div>${a.nextHealSeconds !== null ? `<p class="sub">Next wounded are ready in ${clock(a.nextHealSeconds)}.</p>` : ''}
    <div class="troops">${cards}</div><p class="sub">Bantay beat Talim, Talim beat Mamamana, Mamamana beat Sagwan, Sagwan beat Bantay.</p>${muster}${training}${form}</div>`;
}
function lacking(v: KingdomView, cost: TrainQuote['cost']): TrainQuote['cost'] | null {
  const out = Object.fromEntries(Object.entries(cost).flatMap(([k, n]) => {
    const have = v.resources.find((r) => r.id === k)?.amount ?? 0;
    return have < n ? [[k, Math.ceil(n - have)]] : [];
  }));
  return Object.keys(out).length > 0 ? out : null;
}

/** The place of each stage on its chapter's painted map: left, top, width and height of its tap area, in percent of the picture. */
const STAGE_AREA = [
  [[12, 76, 34, 15], [66, 47, 32, 19], [11, 24, 50, 16], [63, 18, 28, 11], [57, 2, 38, 15]],
  [[4, 75, 36, 14], [56, 47, 38, 16], [5, 36, 42, 16], [62, 28, 34, 11], [58, 3, 38, 13]],
  [[3, 65, 28, 16], [66, 43, 32, 14], [4, 30, 38, 16], [58, 26, 30, 12], [50, 5, 38, 14]],
  [[4, 72, 36, 16], [64, 41, 32, 17], [5, 31, 38, 18], [62, 21, 34, 12], [58, 6, 38, 12]],
  [[4, 68, 38, 18], [60, 52, 36, 17], [4, 29, 44, 17], [64, 28, 34, 15], [48, 6, 46, 15]],
  [[22, 79, 40, 15], [44, 60, 38, 12], [61, 43, 32, 14], [24, 31, 36, 12], [34, 14, 40, 14]],
  [[34, 78, 40, 13], [30, 60, 34, 13], [42, 42, 36, 10], [27, 24, 42, 11], [47, 3, 36, 13]],
] as const;
/** The way from each stage to the next, on the picture's own 1024 x 1536 field. */
const TRAIL = [
  ['M480 1330Q760 1290 800 1160T800 1010', 'M640 950Q360 900 350 780T480 610', 'M600 590Q770 500 760 450T770 350', 'M775 285Q770 250 780 225'],
  ['M440 1330Q600 1240 590 1100T690 950', 'M620 830Q590 730 490 700', 'M520 660Q600 640 620 580T700 560', 'M650 540Q520 470 560 380T700 330'],
  ['M290 1200Q560 1200 610 1090T750 870', 'M690 840Q480 880 420 800T330 705', 'M400 640Q590 690 640 630T690 545', 'M640 520Q520 480 430 410T620 320'],
  ['M330 1200Q560 1180 600 1010T760 850', 'M680 800Q560 860 480 790T390 680', 'M430 640Q640 620 660 500T740 400', 'M740 350Q600 300 640 240T740 200'],
  ['M440 1230Q600 1220 620 1120T720 1010', 'M640 900Q470 900 430 820T330 700', 'M460 600Q560 660 620 610T710 560', 'M810 440Q720 420 710 370T740 310'],
  ['M440 1230Q500 1170 590 1110T640 1040', 'M640 930Q650 870 690 830T760 790', 'M680 700Q600 700 560 650T480 600', 'M450 500Q430 460 520 440T520 390'],
  ['M540 1200Q590 1130 530 1080T470 1020', 'M480 930Q510 850 440 800T500 745', 'M640 650Q690 610 590 590T540 520', 'M610 410Q690 350 610 300T640 235'],
] as const;

const moreIn = (r: KingdomView['repeat']): string => `${r.perDay} more come in ${clock(r.resetSeconds)}.`;

/** The strip above the map, one button for each chapter. */
const chapterTabs = (chapter: number): string => `<div class="chapters" role="group" aria-label="Chapter">${CHAPTER.map((c, i) => `<button type="button" data-act="chapter:${i + 1}" aria-pressed="${i + 1 === chapter}" aria-label="Chapter ${i + 1}, ${c.title}">${i + 1}</button>`).join('')}</div>`;
/** The chapter the player is in: that of the first stage not yet won. */
export const currentChapter = (v: KingdomView): number => (v.stages.find((s) => s.stars === 0) ?? v.stages.at(-1))?.chapter ?? 1;

/** The choices that end a chapter: who waits for the king, and what it is called afterwards. */
const ENDS: Partial<Record<ChoiceId, { readonly wait: string; readonly go: string; readonly after: string }>> = {
  shore: { wait: 'Unos and the five peoples are waiting for you.', go: 'Go to the map', after: 'How the storm ended' },
  wood: { wait: 'Ulop is waiting for you under the oldest tree.', go: 'Go to the tree', after: 'What became of the forest' },
  gong: { wait: 'Alipato and four thousand smiths are waiting for you.', go: 'Go to the beach', after: 'How the fire ended' },
};
/** A choice the story asks, or what the player chose. */
const decisionPanel = (c: KingdomView['choices'][number]): string => {
  const end = ENDS[c.id];
  const [name, after] = DECISION[c.id].options[c.chosen ?? 0] ?? ['', ''];
  if (c.chosen === null) return `<section class="panel"><b class="gold">${DECISION[c.id].title}</b><p>${end?.wait ?? 'Your people are waiting for your decision.'}</p>${button(end?.go ?? 'Decide', `decide:${c.id}`, { kind: 'primary', wide: true })}</section>`;
  return end ? `<section class="panel"><b class="gold">${end.after}</b><p>You chose: ${name}.</p>${button('Read the ending', `decide:${c.id}`, { wide: true })}</section>` : `<section class="panel"><b class="gold">You chose: ${name}</b><p>${after}</p></section>`;
};

const councilPanel = (f: NonNullable<KingdomView['finale']>): string => (f.ending
  ? `<section class="panel"><b class="gold">${ENDING[f.ending.id].title}</b><p>This is how the story ended.</p>${button('Read the ending', 'council', { wide: true })}</section>`
  : `<section class="panel"><b class="gold">The Council at Limang Ilog</b><p>The five peoples are waiting for you.</p>${button('Go to the Council', 'council', { kind: 'primary', wide: true })}</section>`);

/** The last scene. Before it: what would decide it. After: the ending, which can be read again. */
export function councilSheet(v: KingdomView): [string, string] {
  const f = v.finale;
  if (!f) return ['', ''];
  if (f.ending) {
    const e = ENDING[f.ending.id];
    const heirs = v.heirs.flatMap((h) => (h.name ? [h.name] : []));
    const next = v.heirs.find((h) => h.successor);
    const judged = v.court.habag >= 20 ? JUDGED.kind : v.court.habag <= -20 ? JUDGED.strict : JUDGED.even;
    return [e.name, `<img class="ending" src="${ART[f.ending.id]}" alt="${e.alt}">${e.story.map((x) => `<p>${x}</p>`).join('')}${f.ending.allies.map((a) => `<p>${AT_COUNCIL[a]}</p>`).join('')}<p>${judged}</p>${heirs.length > 0 ? `<p>${heirs.length > 1 ? `${heirs.slice(0, -1).join(', ')} and ${heirs.at(-1)}` : heirs[0]} will want to hear the whole story, and will correct the parts you leave out.</p>` : ''}${next ? `<p>When people ask who will follow you one day, they look at ${next.name}, and they are not worried.</p>` : ''}
      <div class="panel"><small>Your title</small><b class="gold">${e.title}</b></div><p class="sub">The story of the black sails ends here. Your kingdom does not. And far out at sea, a storm is coming, months too early.</p>${button('Continue', 'close', { kind: 'primary', wide: true })}`];
  }
  const n = f.allies.length;
  return ['The Council', `<p>The mats are laid out in a circle at Limang Ilog. What happens here depends on who comes as your ally.</p>
    <div class="panel"><div class="row"><b>Your allies</b><b>${n} of 5</b></div><p>${n > 0 ? f.allies.map((a) => FOLK[a].name).join(', ') : 'None yet'}</p><p class="sub">${n >= f.needed ? 'Enough shores stand with you to offer you the title freely.' : `With ${f.needed} allies, the shores would offer you the title freely. Now, ${n > 0 ? 'you would hold it mostly by your fleet' : 'nobody is ready to offer it'}.`}</p></div>
    ${note('info', 'You hold this Council only once. You can wait and win more allies first. Only the story changes, not your kingdom’s strength.')}
    ${button('Hold the Council', 'council-hold', { kind: 'primary', wide: true })}${button(n >= f.needed ? 'Not yet' : 'Visit the neighbors first', n >= f.needed ? 'close' : 'neighbors', { wide: true })}`];
}

/** The ways to fight beyond the story. */
function trials(v: KingdomView, hard: boolean): string {
  const { tower, rematches } = v.challenges;
  const way = (act: string, art: string, name: string, about: string, off = false): string => `<button type="button" class="outing" data-act="${act}" style="background-image:url('${art}')"${off ? ' disabled' : ''}><span><b>${name}</b><small>${about}</small></span></button>`;
  const boss = rematches.filter((b) => b.open && !b.beaten).length;
  const open = v.challenges.hard[0]?.open ?? false;
  return `<section><h3>More battles</h3><div class="outings">${way('hard', MAPS[2], hard ? 'Back to the story' : 'Hard mode', hard ? 'See the campaign map' : open ? 'Every stage again: stronger enemies, better rewards' : 'Finish Chapter 1 to open it', !open)}
    ${way('tower', towerArt, 'Endless Watchtower', tower.open ? tower.floor > 0 ? `Your highest floor: ${tower.floor}` : 'How high can you climb?' : `Win Stage ${tower.afterStage} to open it`, !tower.open)}
    ${way('rematches', ART.baha, 'Boss rematches', !rematches[0]?.open ? 'Beat your first boss to open them' : boss > 0 ? `${boss} ${boss === 1 ? 'boss waits' : 'bosses wait'} for you this week` : 'All beaten this week', !rematches[0]?.open)}</div></section>`;
}

export function campaignScreen(v: KingdomView, chapter: number, online = false, hard = false): string {
  if (hard) return hardScreen(v, chapter);
  const here = v.stages.filter((s) => s.chapter === chapter);
  const info = CHAPTER[chapter - 1] ?? CHAPTER[0];
  const needs = here[0]?.needsKL ?? null;
  const nodes = here.map((s, i) => {
    const [x, y, w, h] = (STAGE_AREA[chapter - 1] ?? STAGE_AREA[0])[i] ?? STAGE_AREA[0][0];
    return `<button type="button" class="stage${s.stars > 0 ? ' won' : s.unlocked ? ' next' : ''}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" data-act="${s.unlocked ? 'prep' : 'locked'}:${s.stage}"
      aria-label="Stage ${s.stage}, ${s.unlocked ? (s.stars > 0 ? `won with ${s.stars} stars` : 'ready to fight') : 'locked'}"><i>${s.unlocked ? s.stage : icon('i-lock', 20)}</i>${s.stars > 0 ? stars(s.stars, 14) : `<small>${s.unlocked ? 'Fight' : 'Locked'}</small>`}</button>`;
  }).join('');
  const trail = (TRAIL[chapter - 1] ?? TRAIL[0]).map((d, i) => `<path d="${d}"${(here[i]?.stars ?? 0) > 0 ? ' class="open"' : ''}/>`).join('');
  const won = here.every((s) => s.stars > 0);
  const last = chapter === CHAPTER.length;
  const say = needs !== null ? note('info', `Raise Bahay-Hari to level ${needs} to open this chapter.`)
    : won ? note('good', `Chapter ${chapter} is complete, and ${info.safe}${last ? '. You have won the whole campaign' : ''}.`)
      : !here[0]?.unlocked ? note('info', 'Finish the chapter before this one first.') : note('info', 'Beat each stage to open the next.');
  return `${chapterTabs(chapter)}<div class="map${chapter === 5 ? ' storm' : chapter === 6 ? ' ash' : chapter === 7 ? ' fog' : ''}">${live(`map|${chapter}`, MAPS[chapter - 1] ?? MAPS[0], 'land')}<svg viewBox="0 0 1024 1536" aria-hidden="true">${trail}</svg>
    <div class="chapter"><h2>Campaign</h2><p>Chapter ${chapter} · ${info.title}, ${info.gloss}</p></div>${nodes}</div>
    <div class="body">${say}${online ? `<div class="pair">${button('Open the Arena', 'arena')}${button('Samahan', 'samahan')}</div>` : ''}${trials(v, false)}${chapter === 4 && v.finale ? councilPanel(v.finale) : ''}${v.choices.filter((c) => v.stages[c.afterStage - 1]?.chapter === chapter).map((c) => decisionPanel(c)).join('')}
    <section class="panel"><div class="row"><b class="gold">Repeat rewards</b><b>${v.repeat.left} left</b></div><p class="sub">Winning a stage again gives 40% of its first Palay, Kahoy and Ginto, and 25% of the XP. ${moreIn(v.repeat)} You can save up to ${v.repeat.max}.</p><p class="sub">With three stars, you can sweep a stage: the same battle, without watching it.</p></section></div>`;
}

function hardScreen(v: KingdomView, chapter: number): string {
  const here = v.challenges.hard.filter((s) => s.chapter === chapter);
  const nodes = here.map((s, i) => {
    const [x, y, w, h] = (STAGE_AREA[chapter - 1] ?? STAGE_AREA[0])[i] ?? STAGE_AREA[0][0];
    return `<button type="button" class="stage hard${s.stars > 0 ? ' won' : s.open ? ' next' : ''}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" data-act="${s.open ? 'challenge:hard' : 'hard-locked'}:${s.stage}"
      aria-label="Hard stage ${s.stage}, ${s.open ? (s.stars > 0 ? `won with ${s.stars} stars` : 'ready to fight') : 'locked'}"><i>${s.open ? s.stage : icon('i-lock', 20)}</i>${s.stars > 0 ? stars(s.stars, 14) : `<small>${s.open ? 'Fight' : 'Locked'}</small>`}</button>`;
  }).join('');
  const trail = (TRAIL[chapter - 1] ?? TRAIL[0]).map((d, i) => `<path d="${d}"${(here[i]?.stars ?? 0) > 0 ? ' class="open"' : ''}/>`).join('');
  const done = v.stages.filter((s) => s.chapter === chapter).every((s) => s.stars > 0);
  const total = v.challenges.hard.reduce((n, s) => n + s.stars, 0);
  return `${chapterTabs(chapter)}<div class="map ember${chapter === 5 ? ' storm' : chapter === 6 ? ' ash' : chapter === 7 ? ' fog' : ''}">${live(`map|${chapter}`, MAPS[chapter - 1] ?? MAPS[0], 'land')}<svg viewBox="0 0 1024 1536" aria-hidden="true">${trail}</svg>
    <div class="chapter"><h2>Hard mode</h2><p>Chapter ${chapter} · ${total} of ${v.challenges.hard.length * 3} stars</p></div>${nodes}</div>
    <div class="body">${here.every((s) => s.stars > 0) ? note('good', `Chapter ${chapter} is beaten in hard mode.`) : note('info', done ? 'Each stage has its own rule. Losses here are real.' : `Win every stage of Chapter ${chapter} in the story first.`)}${trials(v, true)}</div>`;
}

const tokens = (n: number): string => `${n} Panawagan ${n === 1 ? 'Token' : 'Tokens'}`;
const hurt = (v: KingdomView, p: MarchView): string => `${troopTotal(v.army.wounded) > 0 ? note('info', `${troopTotal(v.army.wounded)} wounded cannot fight yet${v.army.nextHealSeconds !== null ? `. Next ready in ${clock(v.army.nextHealSeconds)}` : ''}.`) : ''}${p.starving ? note('warn', 'Troops fight 10% weaker because Palay is 0.') : ''}`;
/** Everything the player chooses before a battle: the commander, a hero for each kind of troops, troops and formation. */
export function march(v: KingdomView, army: TroopCounts, formation: FormationId, p: MarchView) {
  const total = troopTotal(army);
  const picks = TROOP_TYPES.filter((t) => v.army.available[t] > 0).map((t) => `<div class="pick"><div>${troopArt(t)}<span><b>${TRP[t][0]}</b><small>${num(v.army.available[t])} ready${higher(v, t) ? ` · ${higher(v, t)}` : ''}</small></span></div>
    ${stepper(army[t], `send:${t}`, Math.min(v.army.available[t], army[t] + p.cap - total), `${TRP[t][0]} to send`)}</div>`).join('');
  const shapes = p.formations.map((f) => {
    const pct = (n: number, l: string): string => (n === 0 ? '' : `${l} ${n > 0 ? '+' : '−'}${Math.round(Math.abs(n) * 100)}%`);
    return `<button type="button" class="form${f.id === formation ? ' on' : ''}" data-act="form:${f.id}" aria-pressed="${f.id === formation}"${f.unlocked ? '' : ' disabled'}><b>${FRM[f.id][0]}</b><small>${FRM[f.id][1]}</small>
      <small>${f.unlocked ? [pct(f.atk, 'Attack'), pct(f.def, 'Defense')].filter(Boolean).join(', ') || 'Balanced' : `Kingdom ${f.unlockKL}`}</small></button>`;
  }).join('');
  const leader = v.heroes.find((h) => h.leads)!;
  const pct = (n: number): number => Math.round(n * 1000) / 10;
  const skill = leader.skill ? `<p class="sub"><b class="gold">${SKILL[leader.skill.id][0]}:</b> in rounds 2 and 6, ${SKILL[leader.skill.id][1](pct(leader.skill.effect))}.</p>` : '';
  const passive = leader.passive.unlocked ? `<p class="sub"><b class="gold">${PASSIVE[leader.passive.id][0]}:</b> in every round, ${PASSIVE[leader.passive.id][1](pct(leader.passive.effect))}.</p>` : '';
  const command = leader.command?.unlocked ? `<p class="sub"><b class="gold">${COMMAND[leader.command.id][0]}:</b> ${COMMAND[leader.command.id][1](pct(leader.command.effect))}.</p>` : '';
  const placed = v.heroes.filter((h) => h.squad !== null);
  const full = placed.length >= p.places;
  const places = TROOP_TYPES.map((t) => {
    const h = placed.find((x) => x.squad === t);
    const away = h?.busy ? 'Away, will not fight' : h && army[t] === 0 ? `No ${TRP[t][0]} chosen` : '';
    return `<button type="button" class="post-hero${h ? ` ${h.rarity}` : ' bare'}${away ? ' off' : ''}" data-act="line:${t}">${h ? painting(h.id) : `<span class="empty">${!h && full ? icon('i-lock', 26) : '+'}</span>`}<span>${troopArt(t)}<b>${TRP[t][0]}</b></span>
      <strong>${h ? HERO[h.id] : full ? 'No place left' : 'Choose a hero'}</strong><small>${away || (h ? `${STRIKE_NAME[h.id]}` : full && p.nextPlaceKL ? `Opens at Kingdom ${p.nextPlaceKL}` : '')}</small></button>`;
  }).join('');
  const team = `<section><div class="row"><h3>Troop heroes</h3><b>${placed.length} / ${p.places}</b></div><div class="line-up">${places}</div>
    ${button('Choose the best for me', 'line-best', { wide: true })}<p class="sub">Each hero makes their own troops stronger, uses a special skill in battle, and gains the same XP as the commander.${p.nextPlaceKL ? ` The next place opens at Kingdom ${p.nextPlaceKL}.` : ''}</p></section>`;
  return {
    leader, team,
    leaders: `<section><h3>Commander</h3><button type="button" class="commander ${leader.rarity}" data-act="line:lead">${painting(leader.id)}<span><b>${HERO[leader.id]}</b><small>${leader.busy ? leader.sails ? 'At sea' : leader.envoyTo ? 'Envoy' : 'At court' : `Level ${leader.level}`}</small></span><em>Change</em></button>${skill}${passive}${command}</section>`,
    rows: `<section><div class="row"><h3>Your army</h3><b>${num(total)} / ${num(p.cap)}</b></div>${picks || note('info', 'No troops are ready.')}${TROOP_TYPES.some((t) => higher(v, t)) ? '<p class="sub">Your highest ranks march first.</p>' : ''}</section>`,
    forms: `<section><h3>Formation</h3><div class="forms">${shapes}</div></section>`, hurt: hurt(v, p),
  };
}

/** Choosing the hero for one place: the commander, or in front of one kind of troops. */
export function lineSheet(v: KingdomView, place: TroopType | 'lead', p: MarchView): [string, string] {
  const pct = (n: number): number => Math.round(n * 1000) / 10;
  const now = v.heroes.find((h) => (place === 'lead' ? h.leads : h.squad === place));
  const might = (h: Hero): number => Math.round(h.attributes.lakas + h.attributes.liksi + h.attributes.tatag + h.attributes.talino);
  const row = (h: Hero): string => {
    const away = h.busy ? h.sails ? 'At sea' : h.envoyTo ? 'On an envoy journey' : 'Has a duty at court' : place !== 'lead' && h.leads ? 'Commands your army' : '';
    const says = place === 'lead' ? h.skill ? `<b class="gold">${SKILL[h.skill.id][0]}</b>: ${SKILL[h.skill.id][1](pct(h.skill.effect))}` : '' : `<b class="strike ${h.strike.kind}">${STRIKE_NAME[h.id]}</b>: ${STRIKE[h.strike.kind][1](pct(h.strike.effect), TRP[place][0])}`;
    const none = !away && place !== 'lead' && !now && h.squad === null && v.heroes.filter((x) => x.squad !== null).length >= p.places;
    const role = away || (h === now ? 'Chosen' : h.squad ? `Leads your ${TRP[h.squad][0]}` : '');
    return `<button type="button" class="pick-hero ${h.rarity}" data-act="${place === 'lead' ? `line-lead:${h.id}` : `line-set:${place}:${h === now ? '' : h.id}`}" aria-pressed="${h === now}"${away || none || (place === 'lead' && h === now) ? ' disabled' : ''}>${painting(h.id)}<span><b>${HERO[h.id]}</b><small class="dim">Level ${h.level} · ${num(might(h))} strength</small><small>${says}</small>${role || (place !== 'lead' && h.suits === place) ? `<small class="tags">${[role, place !== 'lead' && h.suits === place ? `Suits ${TRP[place][0]}` : ''].filter(Boolean).join(' · ')}</small>` : ''}</span></button>`;
  };
  const rank = (h: Hero): number => might(h) * (h.suits === place ? 1.2 : 1) - (h.busy ? 1e6 : 0) + (h === now ? 1e6 : 0);
  const heroes = v.heroes.filter((h) => h.joined).sort((a, b) => rank(b) - rank(a));
  return [place === 'lead' ? 'Commander' : `Who leads your ${TRP[place][0]}?`, `<p class="sub">${place === 'lead' ? 'The commander makes the whole army stronger and decides how many troops can march.' : `In battle this hero acts in round ${p.strikeRounds[place]}, and again every ${p.strikeEvery} rounds.`}</p>${place !== 'lead' && !now && p.nextPlaceKL && v.heroes.filter((x) => x.squad !== null).length >= p.places ? note('info', `All your places are filled. The next one opens at Kingdom ${p.nextPlaceKL}. You can still move a hero here from other troops.`) : ''}${place !== 'lead' && now ? button('Leave this place empty', `line-set:${place}:`, { wide: true }) : ''}<div class="pick-list">${heroes.map(row).join('')}</div>`];
}
type Hero = KingdomView['heroes'][number];

/** The ally who may send troops. */
export function allySection(v: KingdomView, ally: FactionId | null): string {
  const allies = v.neighbors.list.filter((f) => f.allied);
  return allies.length === 0 ? '' : `<section><h3>Ally</h3><div class="leaders">${allies.map((f) => `<button type="button" class="leader" data-act="ally:${f.id === ally ? '' : f.id}" aria-pressed="${f.id === ally}">${neighborArt(f.id, '')}<b>${FOLK[f.id].short}</b><small>${f.aid.count} ${TRP[f.aid.troops][0]}</small></button>`).join('')}</div><p class="sub">One ally can join each battle. Their troops do not count toward your army limit, and their losses cost you nothing.</p></section>`;
}
/** What must be done before this army can march; null = nothing. */
export const notReady = (v: KingdomView, refusal: PrepView['refusal'], leader: KingdomView['heroes'][number]): string | null => (troopTotal(v.army.available) === 0 ? button('Set up army', 'army', { kind: 'primary', wide: true }) : refusal?.code === 'COMMANDER_AWAY' && leader.sails ? button('See your ships', 'sea', { kind: 'primary', wide: true }) : refusal?.code === 'COMMANDER_AWAY' && leader.envoyTo ? button('See your envoys', 'neighbors', { kind: 'primary', wide: true }) : refusal?.code === 'COMMANDER_AWAY' ? button(`Call ${HERO[leader.id]} back`, 'recall-commander', { kind: 'primary', wide: true }) : null);
export function chiefSection(boss: { readonly art: Parameters<typeof painting>[0]; readonly alt: string; readonly name: string; readonly role: string; readonly before: string }, tough: PrepView['enemy']['boss']): string {
  return !tough ? '' : `<section class="boss">${painting(boss.art, 'large', boss.alt)}<p><b class="gold">${boss.name}</b> · ${boss.role}</p><blockquote>${boss.before}</blockquote><p class="sub"><b class="gold">${SKILL[tough.skill][0]}:</b> in rounds 2 and 6${tough.skill === 'hasik' ? ', and in the round after each' : ''}, ${BOSS_SKILL[tough.skill](Math.round(tough.effect * 100))}.</p></section>`;
}
export function foeSection(name: string, p: Pick<PrepView, 'enemy' | 'trainable' | 'counters'>, more = ''): string {
  const enemy = TROOP_TYPES.filter((t) => p.enemy.troops[t] > 0);
  const tips = enemy.filter((t) => p.trainable.includes(p.counters[t])).map((t) => `Bring ${TRP[p.counters[t]][0]} against ${TRP[t][0]}`);
  return `<section class="panel foe"><div class="row"><b>${name}</b><b>${num(p.enemy.total)} troops</b></div><div class="mix">${enemy.map((t) => `<div>${troopArt(t)}<b>${num(p.enemy.troops[t])}</b><small>${TRP[t][0]}</small></div>`).join('')}</div>
    ${p.enemy.strength > 1 ? `<div class="row"><span>Strength</span><b>×${p.enemy.strength.toFixed(2)}</b></div>` : ''}${p.enemy.boss ? `<div class="row"><span>Extra health</span><b>+${Math.round(p.enemy.boss.health * 100)}%</b></div>` : ''}${more}<p class="sub">${tips.map((t) => `${t}.`).join(' ')}</p></section>`;
}
const OUTLOOK = { likely: ['good', 'Likely win'], close: ['info', 'Could go either way'], risky: ['warn', 'Risky: you will probably lose'] } as const;
export const outlookNote = (p: Pick<PrepView, 'outlook' | 'refusal'>, ready: number): string => (p.outlook ? note(OUTLOOK[p.outlook][0], OUTLOOK[p.outlook][1]) : ready > 0 && p.refusal ? note('warn', refusalText(p.refusal)) : '');

/** The storm on the battlefields of Chapter 5, the mountain of Chapter 6 and the fog of Chapter 7. */
export function weatherPanel(v: KingdomView, stage: number): string {
  const { weather: w, fire, fog } = v.stages[stage - 1] ?? {};
  return w ? `<section class="panel weather"><b class="gold">${WEATHER[stage] ?? 'The weather'}</b><p>${weatherText(stage, w)}</p>${fire ? `<p>${fireText(fire)}</p>` : ''}${fog ? `<p>${fogText(fog, 0.2)}</p>` : ''}</section>` : '';
}
export function prepSheet(v: KingdomView, stage: number, army: TroopCounts, formation: FormationId, p: PrepView, ally: FactionId | null): [string, string] {
  const ready = troopTotal(v.army.available);
  const starsWon = v.stages[stage - 1]?.stars ?? 0;
  const best = `<div class="row"><span>Best result</span>${stars(starsWon)}</div>`;
  const reward = starsWon > 0 ? p.reward
    ? `${best}<b>Repeat win</b>${costRow(p.reward.resources)}<p class="sub">${p.reward.heroXp} XP for each hero in your army. Repeat rewards: ${v.repeat.left} left.</p>${starsWon < 3 ? '<p class="sub">Three stars open Sweep, which skips watching the battle.</p>' : ''}`
    : `${best}<p class="sub">No repeat rewards left. A replay gives no rewards, but stars still count. ${moreIn(v.repeat)}</p>`
    : p.reward ? `<b>First win</b>${costRow(p.reward.resources)}<p class="sub">${tokens(p.reward.panawagan)}, ${p.reward.aralSmall} Small Aral, ${p.reward.heroXp} XP for each hero in your army</p>`
    : '';
  const { rows, forms, leader, leaders, team } = march(v, army, formation, p);
  const help = allySection(v, ally);
  const act = notReady(v, p.refusal, leader) ?? (starsWon === 3
    ? `<div class="pair">${button('Battle!', 'fight', { kind: 'primary', off: p.refusal !== null })}${button(`Sweep (${v.repeat.left})`, 'sweep', { off: p.refusal !== null || !p.sweepable })}</div>`
    : button('Battle!', 'fight', { kind: 'primary', wide: true, off: p.refusal !== null }));
  const boss = BOSS[stage];
  const chief = boss ? chiefSection(boss, p.enemy.boss) : '';
  const story = STORY[stage] && starsWon === 0 ? `<p>${STORY[stage].before}</p>` : '';
  return [`Stage ${stage}`, `${story}${chief}${foeSection(boss ? `${boss.name}’s ${chapterOf(stage).they}` : chapterOf(stage).foe, p)}${weatherPanel(v, stage)}
    ${leaders}${team}
    ${rows}${help}
    ${hurt(v, p)}
    ${forms}<section class="panel">${reward}</section>
    <div class="stick">${outlookNote(p, ready)}${act}</div>`];
}

/** What both armies had left, and what became of the player's troops. */
export function lossesPanel(r: BattleReport, unhurt = false): string {
  const b = r.result;
  const sent = TROOP_TYPES.filter((t) => r.own.sent[t] > 0);
  const row = (label: string, c: TroopCounts, cls = ''): string => `<tr class="${cls}"><th scope="row">${label}</th>${sent.map((t) => `<td>${num(c[t])}</td>`).join('')}<td><b>${num(troopTotal(c))}</b></td></tr>`;
  const wounded = troopTotal(r.own.wounded);
  const table = `<div class="panel"><table><thead><tr><th><span class="sr">Group</span></th>${sent.map((t) => `<th scope="col">${TRP[t][0]}</th>`).join('')}<th scope="col">All</th></tr></thead><tbody>${row('Standing', r.own.standing)}${row('Wounded', r.own.wounded)}${row('Dead', r.own.dead, 'bad')}</tbody></table>${r.aid ? `<p class="sub">${FOLK[r.aid.from].short} sent ${r.aid.sent} troops, and ${r.aid.sent - r.aid.lost} go home standing.</p>` : ''}
    ${wounded > 0 ? `<p class="sub">The ${wounded} wounded can fight again in 20 minutes.</p>` : ''}</div>`;
  return `<div class="panel"><div class="row"><span>Your army’s strength left</span><b>${Math.round(b.player.hpPct * 100)}%</b></div>${bar(b.player.hpPct, 'Your strength left')}<div class="row"><span>Enemy strength left</span><b>${Math.round(b.enemy.hpPct * 100)}%</b></div>${bar(b.enemy.hpPct, 'Enemy strength left', 'red')}</div>${unhurt ? '' : table}`;
}

export function resultsScreen(r: BattleReport, next: KingdomView['stages'][number] | undefined, joined: readonly string[], repeat: KingdomView['repeat'], asked?: KingdomView['choices'][number], finale: KingdomView['finale'] = null): string {
  const { result: b, reward } = r;
  const won = b.winner === 'player';
  return `<div class="body results ${won ? 'won' : 'lost'}">${showcase(r.leader, won ? 'dakila' : 'karaniwan')}<h2>${won ? 'Victory' : 'Defeat'}</h2><p>Stage ${b.stage} · ${b.rounds} ${b.rounds === 1 ? 'round' : 'rounds'}${b.reason === 'round_limit' ? ' · time ran out' : ''}</p>${won ? stars(b.stars, 44) : ''}
    ${lossesPanel(r)}
    ${won && !r.repeat && BOSS[b.stage] ? `<section class="boss">${painting(BOSS[b.stage]!.art, 'large')}<p>${BOSS[b.stage]!.beaten}</p><p><b class="gold">Chapter ${CHAPTER.indexOf(chapterOf(b.stage)) + 1} is complete.</b></p></section>` : ''}${won && !r.repeat && STORY[b.stage] ? `<p>${STORY[b.stage]!.after}</p>` : ''}${won && asked ? decisionPanel(asked) : ''}${won && b.stage === 20 && finale ? councilPanel(finale) : ''}${joined.map((n) => note('good', n)).join('')}${r.found ? `<div class="panel found">${gearArt(r.found.slot, r.found.rarity)}<div><b class="gold">You found a ${gearName(r.found)}</b><p class="sub">Give it to a hero from their page.</p></div></div>` : ''}${reward ? `<div class="panel"><b class="gold">${r.repeat ? 'Repeat rewards' : 'First win rewards'}</b>${costRow(reward.resources)}${r.repeat ? '' : `<p class="sub">${tokens(reward.panawagan)}, ${reward.aralSmall} Small Aral</p>`}${r.party.map((h) => `<p><b>${HERO[h.id]}</b> gains ${reward.heroXp} XP${h.after > h.before ? ` and reaches <b class="gold">level ${h.after}</b>` : ''}.</p>`).join('')}${r.repeat ? `<p class="sub">Repeat rewards: ${repeat.left} left.</p>` : ''}</div>`
      : won ? `<p class="sub">No repeat rewards were left, but stars still count. ${moreIn(repeat)}</p>` : note('info', 'Try troops that beat the enemy’s largest groups, a different formation, or a bigger army. An ally’s troops, hero stars, skills and equipment help too.')}
    ${won && r.repeat ? button(`Stage ${b.stage} again`, `prep:${b.stage}`, { kind: 'primary', wide: true }) : won ? next?.needsKL ? note('info', `Raise Bahay-Hari to level ${next.needsKL} to open Chapter ${next.chapter}.`) : next ? button('Next stage', `prep:${b.stage + 1}`, { kind: 'primary', wide: true }) : note('good', `Stage ${b.stage} was the last battle of the campaign.`)
      : `${button('Improve army', 'army', { kind: 'primary', wide: true })}${button('Try again', `prep:${b.stage}`, { wide: true })}`}
    <div class="pair">${button('Battle report', 'report')}${button('Kingdom', 'tab:kingdom')}</div></div>`;
}

export function moreScreen(status: SaveStatus, ago: string, online: OnlinePlay | null = null): string {
  const s = status.state === 'failed' ? note('warn', 'Your last change is not saved.') : `<p>${status.state === 'saving' ? 'Saving…' : `Saved ${ago}`}</p>`;
  const sent = { synced: 'Everything is saved online.', pending: 'Saving online…', offline: 'No connection. Your progress is kept here and will be sent.' };
  const account = online ? `<section class="panel"><h3>Your account</h3><p>${plain(online.email)}</p><p class="sub">${sent[online.sync()]}</p>${button('Sign out', 'ask:signout', { wide: true })}${button('Delete account', 'ask:delete', { kind: 'danger', wide: true })}</section>` : '';
  const ranking = online ? `<section class="panel"><h3>Player ranking</h3><p class="sub">See how your kingdom compares with others.</p>${button('Open the ranking', 'ranking', { kind: 'primary', wide: true })}</section><section class="panel"><h3>Arena</h3><p class="sub">Test your army against other rulers. Nobody loses troops.</p>${button('Open the Arena', 'arena', { kind: 'primary', wide: true })}</section>` : '';
  return `${header('More', false)}<div class="body">${ranking}${account}<section class="panel"><h3>Your save</h3>${s}<p class="sub">${online ? 'Your kingdom is saved in your account. You can also export a copy to keep.' : 'The game is stored only on this device, in this browser. Clearing the browser’s data deletes it, so export a copy you want to keep.'}</p>
    ${button('Save now', 'save', { wide: true })}${button('Export a copy', 'export', { wide: true })}${button('Load a copy', 'ask:import', { wide: true })}</section>
    <section class="panel"><div class="row"><h3>Sound and music</h3>${button(soundOn() ? 'On' : 'Off', 'sound', { kind: soundOn() ? 'primary' : 'plain' })}</div></section>
    <section class="panel"><h3>About this release</h3><p>This version covers your kingdom, court, heroes and family, and the whole campaign: seven chapters, 35 stages and three endings.</p><p>This is an early test version. Its art, history and stories are still waiting for a cultural review, and may change.</p><p class="sub">The Liwayway Archipelago and its people are fictional, inspired by the precolonial Philippines and its neighbors.</p></section>
    <section class="panel"><h3>Start over</h3><p class="sub">This ends your current kingdom.</p>${button('Reset game', 'ask:reset', { kind: 'danger', wide: true })}</section></div>`;
}
