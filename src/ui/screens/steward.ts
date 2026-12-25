import { isleReady } from './isles';
import { ANIMAL } from '../animal-text';
import type { KingdomView } from '../../application';
import { gearArt, painting, stewardArt } from '../art';
import { bar, button } from '../components/parts';
import { CONSORT } from '../consort-text';
import { DECISION } from '../story-text';
import { gameIcon, type GameIcon } from '../live/icons';
import { ATTR, BLD, FOLK, HERO, ITEM, RES, num } from '../text';
import { gearName } from './gear';
import { unread } from './mail';
import { WEAPON } from '../weapon-text';
import { missionsReady } from './missions';

/** One thing the steward has noticed: a picture, what it is, why it matters, and where it is done. */
interface Task { readonly art: GameIcon; readonly name: string; readonly why: string; readonly act: string }
const sum = (t: Readonly<Record<string, number>>): number => Object.values(t).reduce((a, b) => a + b, 0);
const count = (n: number, one: string, many = `${one}s`): string => `${num(n)} ${n === 1 ? one : many}`;

/** People and rewards that wait for the ruler. */
export function waiting(v: KingdomView): Task[] {
  const out: Task[] = [];
  const add = (art: GameIcon, name: string, why: string, act: string): void => { out.push({ art, name, why, act }); };
  v.heirs.forEach((h, i) => {
    if (h.name === null) add('flower', 'A new heir', 'The court awaits a name', `heir:${i}`);
    else if (h.journey?.secondsLeft === 0) add('house', `${h.name} is home`, 'There is a story to hear', `heir-home:${i}`);
  });
  for (const c of v.choices) if (c.chosen === null) add('judge', DECISION[c.id].title, 'The story needs your decision', `decide:${c.id}`);
  if (v.court.petition) add('judge', 'Justice', v.court.waiting > 1 ? `${v.court.waiting} people wait to be heard` : 'Someone waits to be heard', 'judge');
  if (missionsReady(v.missions) > 0) add('chest', 'Rewards', `${count(missionsReady(v.missions), 'gift')} to claim`, v.missions.ready > 0 || v.missions.login.ready ? 'missions' : v.missions.week.ready > 0 ? 'missions-tab:weekly' : 'missions-tab:feats');
  if (v.ruler.gifts > 0) add('star', `Ruler Level ${v.ruler.level}`, `${count(v.ruler.gifts, 'gift')} for your new level`, 'ruler');
  if (v.contest.ready > 0) add('cup', 'Weekly contest', `${count(v.contest.ready, 'chest')} to open`, 'contest');
  if (unread(v) > 0) add('sash', 'Letters', `${count(unread(v), 'letter')} to read`, 'mail');
  for (const x of v.sea.ships) if (x.voyage?.secondsLeft === 0) add('boat', 'A ship is home', `${HERO[x.voyage.captain]} brings news from the sea`, 'sea');
  for (const f of v.neighbors.list) {
    if (f.envoy?.secondsLeft === 0) add('boat', FOLK[f.id].name, `${HERO[f.envoy.hero]} is back with news`, `folk:${f.id}`);
    else if (f.request && !f.request.refusal) add('sash', FOLK[f.id].name, 'They ask for your help', `folk:${f.id}`);
  }
  const animal = v.companions.find((a) => a.canCome);
  if (animal) add('flower', 'Someone at the gate', 'A small visitor is waiting for you', `animal:${animal.id}`);
  if (v.moment?.waitSeconds === 0) add('flower', CONSORT[v.moment.her].name, 'A family moment waits for you', 'moment');
  if (v.festival.open && v.festival.earned >= v.festival.decreeAt && !v.festival.decree) add('palay', 'Pista ng Ani', 'Your harvest decree is ready', 'pista');
  if (v.habagat.ready > 0) add('boat', 'Habagat Voyage', `${count(v.habagat.ready, 'chest')} to open`, 'habagat');
  if (v.tradition.id === null && (v.stages[0]?.stars ?? 0) > 0) add('court', 'A tradition for your kingdom', 'The elders ask what your people will be known for', 'tradition');
  return out;
}

/** Good uses of what the kingdom has now. */
export function ideas(v: KingdomView): Task[] {
  const out: Task[] = [];
  const add = (art: GameIcon, name: string, why: string, act: string): void => { out.push({ art, name, why, act }); };
  const inv = v.inventory;
  if (v.builders.free > 0) {
    // The ruler's house opens the most; otherwise what is lowest gains the most.
    const next = v.buildings.filter((b) => b.next && !b.next.refusal).sort((a, b) => Number(b.id === 'bahayHari') - Number(a.id === 'bahayHari') || a.level - b.level)[0];
    if (next) add('house', `${next.level > 0 ? 'Improve' : 'Build'} ${BLD[next.id][0]}`, `${v.builders.count === 1 ? 'Your' : 'A'} builder is free, and you can pay for it`, `building:${next.id}`);
  }
  if (v.visits.open && v.visits.left > 0) add('house', 'Walk through town', `${count(v.visits.left, 'person has', 'people have')} time for you`, 'people-out');
  const troops = sum(v.army.available) + sum(v.army.wounded);
  if (!v.army.training && troops < v.army.cap && v.buildings.some((b) => b.id === 'sanayan' && b.level > 0)) add('army', 'Train troops', `Room for ${num(v.army.cap - troops)} more`, 'army');
  if (isleReady(v)) add('map', 'Unknown islands', v.isles.baon > 0 ? `${count(v.isles.baon, 'baon is', 'baon are')} packed for the journey` : 'Someone waits for an answer', 'isles');
  const hungry = v.companions.find((a) => a.here && (a.meal.refusal === null || a.play === null));
  if (hungry) add('flower', ANIMAL[hungry.id].name, hungry.meal.refusal === null ? 'Would like something to eat' : 'Would like to play', `animal:${hungry.id}`);
  if (inv.panawagan > 0) add('horn', 'Call heroes', `You have ${count(inv.panawagan, 'Panawagan Token')}`, 'summons');
  const mine = v.heroes.filter((h) => h.joined);
  const star = mine.find((h) => h.starCost !== null && v.summon.fragments >= h.starCost);
  if (star) add('star', `A star for ${HERO[star.id]}`, `You have the ${num(star.starCost ?? 0)} fragments it needs`, `person:${star.id}`);
  const aral = inv.aralSmall + inv.aralMedium + inv.aralLarge;
  const learn = mine.filter((h) => h.aralToCap > 0).sort((a, b) => Number(b.leads) - Number(a.leads) || Number(b.squad !== null) - Number(a.squad !== null))[0];
  if (aral > 0 && learn) add('hero', `Teach ${HERO[learn.id]}`, `You have ${num(aral)} Aral to read`, `person:${learn.id}`);
  const smith = mine.filter((h) => h.weapon.next && !h.weapon.next.refusal).sort((a, b) => Number(b.leads) - Number(a.leads) || Number(b.squad !== null) - Number(a.squad !== null))[0];
  if (smith) add('gear', WEAPON[smith.id][0], `${smith.weapon.level > 0 ? 'Make stronger' : 'Forge'} the weapon of ${HERO[smith.id]}`, `weapon:${smith.id}`);
  const dress = mine.find((h) => h.outfit?.earned && !h.outfit.tried);
  if (dress) add('sash', 'A new outfit', `${HERO[dress.id]} has earned one`, `outfits:${dress.id}`);
  const bare = v.gear.items.find((i) => i.hero === null && mine.some((h) => (h.leads || h.squad !== null) && !v.gear.items.some((x) => x.hero === h.id && x.slot === i.slot)));
  if (bare) add('gear', gearName(bare), 'Nobody wears it yet', `item:${bare.id}`);
  if (v.posts.used < v.posts.seats && mine.some((h) => !h.busy)) add('sash', 'Court posts', `${count(v.posts.seats - v.posts.used, 'seat is', 'seats are')} empty`, 'posts');
  if (v.sea.slots > v.sea.used && v.sea.ships.some((x) => !x.voyage && x.readySeconds === 0 && x.durability >= v.sea.minDurability)) add('boat', 'Send a ship', 'One lies ready in the harbor', 'sea');
  const her = Object.entries(v.consorts).find(([, c]) => c.arrived && c.waitSeconds === 0 && c.scene && !c.needs);
  if (her) add('flower', CONSORT[her[0] as keyof typeof CONSORT].name, 'She would like to speak with you', `person:${her[0]}`);
  const fight = v.stages.find((s) => s.stars === 0 && s.unlocked && s.needsKL === null);
  if (fight && troops > 0) add('swords', 'Campaign', `Stage ${fight.stage} is next`, 'tab:campaign');
  return out.slice(0, 8);
}

const row = (t: Task, calls: boolean): string => `<button type="button" class="task${calls ? ' calls' : ''}" data-act="${t.act}">${gameIcon(t.art, 46)}<span><b>${t.name}</b><small>${t.why}</small></span><i class="go" aria-hidden="true"></i></button>`;

export function stewardSheet(v: KingdomView): [string, string] {
  const [now, next] = [waiting(v), ideas(v)];
  const says = now.length > 1 ? `Good news, my ruler! ${now.length} things wait for you today.` : now.length === 1 ? 'My ruler, someone waits for you.' : next.length > 0 ? 'All is calm, my ruler. Here is what I would do next.' : 'All is well. Rest a while, my ruler.';
  return ['Your steward', `<div class="steward"><img src="${stewardArt}" alt="Masinop, your steward"><p><b>Masinop</b>${says}</p></div>
    ${now.length > 0 ? `<h3>Waiting for you</h3><div class="tasks">${now.map((t) => row(t, true)).join('')}</div>` : ''}${next.length > 0 ? `<h3>Good ideas</h3><div class="tasks">${next.map((t) => row(t, false)).join('')}</div>` : ''}`];
}

/** Everything the kingdom owns, in one place. */
export function bagSheet(v: KingdomView): [string, string] {
  const inv = v.inventory;
  const thing = (art: GameIcon, name: string, n: number, about: string, act = ''): string => `<${act ? `button type="button" data-act="${act}"` : 'div'} class="slot${n > 0 ? '' : ' none'}">${gameIcon(art, 52)}<em>${num(n)}</em><b>${name}</b><small>${about}</small></${act ? 'button' : 'div'}>`;
  const goods = v.resources.map((r) => `<button type="button" class="store" data-act="resource:${r.id}">${gameIcon(r.id, 34)}<span><b>${RES[r.id][0]}</b>${bar(r.cap > 0 ? r.amount / r.cap : 0, `${RES[r.id][0]} in store`)}</span><b>${num(r.amount)} / ${num(r.cap)}</b></button>`).join('');
  const gear = [...v.gear.items].sort((a, b) => Number(a.hero !== null) - Number(b.hero !== null) || b.main[1] - a.main[1]);
  return ['Your bag', `<div class="slots">${thing('horn', ITEM.panawagan[1], inv.panawagan, 'Call new heroes', 'summons')}${thing('star', 'Fragments', v.summon.fragments, 'Raise a hero’s stars', 'tab:heroes')}${thing('gong', ITEM.husay[1], inv.husay, 'Raise hero skills', 'tab:heroes')}${thing('bakal', ITEM.bituin[1], inv.bituin, 'Forge heroes’ weapons', v.gear.smithy > 0 ? 'smithy' : 'building:pandayan')}
    ${thing('judge', ITEM.aralSmall[1], inv.aralSmall, 'Hero experience', 'tab:heroes')}${thing('judge', ITEM.aralMedium[1], inv.aralMedium, 'More experience', 'tab:heroes')}${thing('judge', ITEM.aralLarge[1], inv.aralLarge, 'Most experience', 'tab:heroes')}</div>
    ${button(`Perlas shop · you have ${num(inv.perlas)}`, 'shop', { wide: true })}<h3>In store</h3><div class="stores">${goods}</div>
    <div class="row"><h3>Equipment</h3><b>${gear.length} / ${v.gear.limit}</b></div>${gear.length > 0 ? `<div class="slots">${gear.map((i) => `<button type="button" class="slot worn-${i.hero ? 'yes' : 'no'}" data-act="item:${i.id}">${gearArt(i.slot, i.rarity)}<b>${gearName(i)}</b><small>+${Math.round(i.main[1] * 10) / 10} ${ATTR[i.main[0]]}</small>${i.hero ? `<span class="who" title="Worn by ${HERO[i.hero]}">${painting(i.hero)}</span>` : ''}</button>`).join('')}</div>` : `<p class="sub">Nothing yet. Make some at the Pandayan, or win a stage for the first time.</p>`}
    ${button('Go to Pandayan', v.gear.smithy > 0 ? 'smithy' : 'building:pandayan', { wide: true })}`];
}
