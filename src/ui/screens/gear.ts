import type { Cost, GearRarity, GearSlot, HeroId, KingdomView } from '../../application';
import { gearArt } from '../art';
import { button, costRow, icon, note } from '../components/parts';
import { RARITY } from '../hero-text';
import { weaponRack } from './weapon';
import { ATTR, GEAR, HERO, refusalText } from '../text';

type Item = KingdomView['gear']['items'][number];
const SLOTS = Object.keys(GEAR) as GearSlot[];
const val = (n: number): string => `+${Math.round(n * 10) / 10}`;
export const gearName = (i: { readonly slot: GearSlot; readonly rarity: GearRarity; readonly level: number }): string => `${RARITY[i.rarity][0]} ${GEAR[i.slot][0]}${i.level > 0 ? ` +${i.level}` : ''}`;
const stats = (i: Item): string => `${val(i.main[1])} ${ATTR[i.main[0]]}, ${val(i.minor[1])} ${ATTR[i.minor[0]]}`;

const tile = (i: Item, act: string, off = false): string => `<button type="button" class="gear ${i.rarity}" data-act="${act}"${off ? ' disabled' : ''}>${gearArt(i.slot, i.rarity)}<span><b>${gearName(i)}</b><small>${stats(i)}</small><small>${i.hero ? `Worn by ${HERO[i.hero]}` : 'In the store'}</small></span></button>`;

/** The four places on a hero's page. */
export function gearPlaces(v: KingdomView, hero: HeroId): string {
  return `<h3>Equipment</h3><div class="places">${SLOTS.map((slot) => {
    const i = v.gear.items.find((x) => x.hero === hero && x.slot === slot);
    return `<button type="button" class="place ${i ? i.rarity : 'bare'}" data-act="place:${hero}:${slot}">${gearArt(slot, i?.rarity ?? 'karaniwan')}<b>${GEAR[slot][0]}</b><small>${i ? val(i.main[1]) : 'Empty'}</small></button>`;
  }).join('')}</div>`;
}

export function placeSheet(v: KingdomView, hero: HeroId, slot: GearSlot): [string, string] {
  const [name, gloss] = GEAR[slot];
  const all = v.gear.items.filter((i) => i.slot === slot);
  const worn = all.find((i) => i.hero === hero);
  const rest = all.filter((i) => i !== worn).sort((a, b) => b.main[1] - a.main[1]);
  return [`${HERO[hero]}: ${name}`, `<p class="sub">${gloss} · mostly raises ${ATTR[v.gear.slots[slot]]}</p>
    ${worn ? `${tile(worn, `item:${worn.id}`)}${button('Take off', `wear:${worn.id}:`, { wide: true })}` : ''}
    ${rest.length > 0 ? `<h3>Choose one to wear</h3>${rest.map((i) => tile(i, `wear:${i.id}:${hero}`)).join('')}` : worn ? '' : note('info', `You have no ${name} to wear yet.`)}
    ${button('Go to Pandayan', v.gear.smithy > 0 ? 'smithy' : 'building:pandayan', { wide: true, kind: all.length === 0 ? 'primary' : 'plain' })}`];
}

export function smithySheet(v: KingdomView): [string, string] {
  const g = v.gear;
  const lack = (c: { readonly refusal: { readonly missing?: Cost } | null }): Cost | null => c.refusal?.missing ?? null;
  const make = (c: (typeof g.craft)[number]): string => {
    const closed = g.smithy < c.level;
    return `<section class="panel forge ${c.rarity}"><div class="row"><b class="rare">${RARITY[c.rarity][0]}</b><span>${closed ? `${icon('i-lock', 16)} Pandayan ${c.level}` : `${val(c.main)} and ${val(c.minor)}`}</span></div>${costRow(c.cost, lack(c))}
      ${closed ? '' : `<div class="places">${SLOTS.map((s) => `<button type="button" class="place ${c.rarity}" data-act="craft:${s}:${c.rarity}" aria-label="Make a ${RARITY[c.rarity][0]} ${GEAR[s][0]}"${c.refusal ? ' disabled' : ''}>${gearArt(s, c.rarity)}<b>${GEAR[s][0]}</b><small>${ATTR[g.slots[s]]}</small></button>`).join('')}</div>`}</section>`;
  };
  const items = [...g.items].sort((a, b) => Number(a.hero !== null) - Number(b.hero !== null) || b.main[1] - a.main[1]);
  return ['Pandayan smithy', `${weaponRack(v)}<h3>Other equipment</h3><p>Tap an item to make it. Each one also raises a second attribute, which you see when it is finished.</p>${g.saving > 0 ? note('good', `Your smith at the Pandayan makes everything ${Math.round(g.saving * 1000) / 10}% cheaper.`) : ''}
    ${g.items.length >= g.limit ? note('warn', refusalText({ ok: false, code: 'GEAR_FULL', amount: g.limit })) : ''}${g.craft.map(make).join('')}
    <div class="row"><h3>Your equipment</h3><b>${g.items.length} / ${g.limit}</b></div>${items.length > 0 ? items.map((i) => tile(i, `item:${i.id}`)).join('') : '<p class="sub">Nothing yet. The first win of a stage can also bring you an item.</p>'}`];
}

export function itemSheet(v: KingdomView, id: number): [string, string] {
  const i = v.gear.items.find((x) => x.id === id);
  if (!i) return ['', ''];
  const row = ([a, now]: Item['main'], next: number | undefined): string => `<div class="row"><span>${ATTR[a]}</span><b>${val(now)}${next === undefined ? '' : ` <span class="gold">→ ${val(next)}</span>`}</b></div>`;
  const heroes = v.heroes.filter((h) => h.joined && h.id !== i.hero);
  return [gearName(i), `<div class="gear-large ${i.rarity}">${gearArt(i.slot, i.rarity)}</div><p class="sub">${GEAR[i.slot][1]} · ${i.hero ? `worn by ${HERO[i.hero]}` : 'in the store'}</p>
    <div class="panel growth"><div class="row"><b class="gold">Level ${i.level}</b><span>of ${v.gear.maxLevel}</span></div>${row(i.main, i.next?.main)}${row(i.minor, i.next?.minor)}
      ${i.cost ? `${costRow(i.cost, i.refusal?.missing ?? null)}${i.refusal && !i.refusal.missing ? note('info', refusalText(i.refusal)) : ''}${button('Improve', `improve:${i.id}`, { kind: 'primary', wide: true, off: i.refusal !== null })}` : '<p class="sub">This is the highest level.</p>'}</div>
    <h3>Give to a hero</h3><div class="pair">${heroes.map((h) => button(HERO[h.id], `wear:${i.id}:${h.id}`)).join('')}</div>
    ${i.hero ? button('Take off', `wear:${i.id}:`, { wide: true }) : button('Discard', `discard:${i.id}`, { wide: true })}`];
}
export function discardSheet(v: KingdomView, id: number): [string, string] {
  const i = v.gear.items.find((x) => x.id === id);
  return i ? ['Discard this item?', `<p>${gearName(i)} (${stats(i)}) will be gone, and you get nothing back.</p>${button('Keep it', 'close', { kind: 'primary', wide: true })}${button('Discard', `discard-now:${id}`, { kind: 'danger', wide: true })}`] : ['', ''];
}
