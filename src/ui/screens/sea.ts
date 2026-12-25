import type { Cost, DestinationId, HeroId, KingdomView, Landing, SailQuote, ShipKind } from '../../application';
import { LOOK_ART, painting, seaArt, wayArt } from '../art';
import { bar, button, costRow, icon, note } from '../components/parts';
import { CLASS, HERO, TRP, clock, refusalText, rewardText, span } from '../text';

type Sea = KingdomView['sea'];
const SHIP: Record<ShipKind, readonly [name: string, about: string]> = { balangay: ['Balangay', 'a light outrigger boat'], karakoa: ['Karakoa', 'a great ship of the open sea'] };
export const PLACE: Record<DestinationId, readonly [name: string, at: string]> = { coast: ['The near coast', 'along the near coast'], strait: ['The strait', 'in the strait'], openSea: ['The open sea', 'on the open sea'] };
const SEASON = { habagat: ['Habagat', 'Southwest monsoon', 'The sea is rough'], amihan: ['Amihan', 'Northeast monsoon', 'The sea is kinder'] } as const;
const pct = (n: number): string => `${Math.round(n * 100)}%`;
const season = (s: Sea): string => `<div class="panel"><div class="row"><b class="gold">${SEASON[s.season.id][0]} season</b><b>${s.season.risk > 0 ? '+' : '−'}${Math.abs(s.season.risk)}% risk</b></div><p class="sub">${SEASON[s.season.id][1]} · ${SEASON[s.season.id][2]}. It changes in ${span(s.season.endsSeconds * 1000)}.</p></div>`;
const missing = (r: { readonly missing?: Cost } | null): Cost | null => r?.missing ?? null;

export const shipHome = (name: HeroId): string => `${HERO[name]} is home from the sea`;

export function seaSheet(v: KingdomView): [string, string] {
  const s = v.sea;
  if (s.slots === 0) return ['Ships and voyages', `${seaArt('pier', 'wide-art')}<p>Build a Pantalan, and you can send ships out for Ginto, Aral and rarer finds.</p>${button('See Pantalan', 'building:pantalan', { kind: 'primary', wide: true })}`];
  const flag = v.shop.find((x) => x.kind === 'flag' && x.on);
  const flies = flag ? `<img class="ship-flag" src="${LOOK_ART[flag.id]}" alt="" decoding="async">` : '';
  const ship = (x: Sea['ships'][number]): string => {
    const t = x.voyage;
    const worn = `<div class="row"><span>Condition</span><b>${x.durability} / ${s.durability}</b></div>${bar(x.durability / s.durability, 'Condition', x.durability < s.minDurability ? 'low' : '')}`;
    const body = x.readySeconds > 0 ? `<p>The builders finish in <b class="gold">${clock(x.readySeconds)}</b>.</p>`
      : t ? t.secondsLeft === 0 ? `<p>${shipHome(t.captain)}.</p>${button('Welcome them home', `land:${x.id}`, { kind: 'primary', wide: true })}`
        : `<p>${HERO[t.captain]} sails ${PLACE[t.to][1]}. Chance of success: ${pct(t.chance)}.</p><div class="row"><span>Back in</span><b class="gold">${clock(t.secondsLeft)}</b></div>${bar(t.progress, 'Voyage')}`
        : `${worn}${button('Plan a voyage', `sail:${x.id}`, { kind: x.durability < s.minDurability ? 'plain' : 'primary', wide: true, off: x.durability < s.minDurability })}
          ${x.repair ? `${button(`Repair for ${x.repair.cost.kahoy ?? 0} Kahoy`, `repair:${x.id}`, { wide: true, kind: x.durability < s.minDurability ? 'primary' : 'plain', off: x.repair.refusal !== null })}` : ''}${x.durability < s.minDurability ? `<p class="sub">${refusalText({ ok: false, code: 'NEEDS_REPAIR', amount: s.minDurability })}</p>` : ''}`;
    return `<section class="panel vessel"><div class="hull">${seaArt(x.readySeconds > 0 ? 'pier' : t ? t.to : x.kind, '')}${x.readySeconds > 0 ? '' : flies}</div><div><b class="gold">${SHIP[x.kind][0]}</b>${body}</div></section>`;
  };
  const make = (k: Sea['kinds'][number]): string => `<section class="panel vessel">${seaArt(k.kind, '')}<div><b class="gold">${SHIP[k.kind][0]}</b><p class="sub">${SHIP[k.kind][1]}. Adds ${pct(k.bonus)} to success. Takes ${span(k.buildMs)}.</p>${costRow(k.cost, missing(k.refusal))}
    ${k.refusal && !k.refusal.missing ? `<p class="sub">${icon('i-lock', 16)} ${refusalText(k.refusal)}</p>` : button(`Build a ${SHIP[k.kind][0]}`, `ship:${k.kind}`, { wide: true, kind: s.ships.length === 0 ? 'primary' : 'plain', off: k.refusal !== null })}</div></section>`;
  return ['Ships and voyages', `${season(s)}${voyageCard(v)}<div class="row"><b>Voyages under way</b><b class="gold">${s.used} of ${s.slots}</b></div>
    ${s.ships.length > 0 ? s.ships.map(ship).join('') : note('info', 'You have no ship yet. Build your first one here.')}
    <h3>Build a ship</h3>${s.kinds.map(make).join('')}<p class="sub">${s.nextSlot === null ? '' : `A second voyage at a time opens at Pantalan ${s.nextSlot}. `}The harbor can hold ${s.maxShips} ships.</p>${button(flag ? 'Change your flag' : 'Choose a flag for your ships', `shop-pick:${flag?.id ?? 'flagTala'}`, { wide: true })}`];
}

/** The way to the Habagat Voyage, while it is on. */
const voyageCard = (v: KingdomView): string => (v.habagat.open ? `<button type="button" class="outing voyage-card" data-act="habagat">${wayArt('voyage')}<span><b>Habagat Voyage</b><small>${v.habagat.ready > 0 ? 'A chest is ready to open' : v.habagat.days > 0 ? `+${pct(v.habagat.bonus)} success for every ship that leaves now` : 'The wind has gone, but ships still bring points'}</small></span></button>` : '');

export function sailSheet(v: KingdomView, id: number, to: DestinationId, captain: HeroId, quote: (captain: HeroId) => SailQuote): [string, string] {
  const s = v.sea;
  const q = quote(captain);
  const place = s.places.find((p) => p.id === to);
  const ship = s.ships.find((x) => x.id === id);
  if (!place || !ship) return ['', ''];
  const spots = s.places.map((p) => `<button type="button" class="leader spot" data-act="sail-to:${p.id}" aria-pressed="${p.id === to}"${p.unlocked ? '' : ' disabled'}>${seaArt(p.id, '')}<b>${PLACE[p.id][0]}</b><small>${p.unlocked ? span(p.ms) : `Pantalan ${p.level}`}</small></button>`).join('');
  const crew = v.heroes.filter((h) => h.joined).map((h) => ({ h, c: quote(h.id).chance })).sort((a, b) => Number(a.h.busy) - Number(b.h.busy) || b.c - a.c)
    .map(({ h, c }) => `<button type="button" class="leader" data-act="captain:${h.id}" aria-pressed="${h.id === captain}"${h.busy ? ' disabled' : ''}>${painting(h.id)}<b>${HERO[h.id]}</b><small>${h.busy ? h.sails ? 'At sea' : h.envoyTo ? 'Envoy' : 'At court' : pct(c)}</small></button>`).join('');
  const h = v.heroes.find((x) => x.id === captain);
  const b = place.bonus;
  return [`${SHIP[ship.kind][0]} voyage`, `<section><h3>Where to?</h3><div class="leaders spots">${spots}</div></section><section><h3>Captain</h3><div class="leaders">${crew}</div>
      <p class="sub">${h?.heroClass === 'mandaragat' ? `${HERO[captain]} is a ${CLASS.mandaragat[0]}, and reads the sea 25% better.` : `A ${CLASS.mandaragat[0]} reads the sea 25% better.`}${h?.leads ? ` ${HERO[captain]} leads your army, and cannot fight until the ship is home.` : h?.squad ? ` ${HERO[captain]} will not lead your ${TRP[h.squad][0]} until the ship is home.` : ''}</p></section>
    <section class="panel"><div class="row"><b>Chance of success</b><b class="gold">${pct(q.chance)}</b></div>${bar(q.chance, 'Chance of success')}
      <p class="sub">Every voyage ${pct(q.base)}, captain +${pct(q.captain)}, ship +${pct(q.ship)}${q.wind > 0 ? `, Habagat Voyage +${pct(q.wind)}` : ''}, risk −${pct(q.risk)} (${SEASON[s.season.id][0]} season). Never above ${pct(q.max)}.</p></section>
    <section class="panel"><b class="gold">If it succeeds</b><p>${rewardText(place)}</p>${b ? `<p class="sub">${pct(b.chance)} chance to also find ${[rewardText({ resources: {}, items: b.items }), `${b.fragments} Alaala Fragments`].filter(Boolean).join(' and ')}.</p>` : ''}
      <p class="sub">If it fails, you save 30% of the goods, and the ship is worn ${s.wear.failure} points instead of ${s.wear.success}. Everyone comes home.</p></section>
    ${q.refusal ? note('warn', refusalText(q.refusal)) : ''}${button(`Set sail (${span(q.ms)})`, `set-sail:${id}:${to}:${captain}`, { kind: 'primary', wide: true, off: q.refusal !== null })}`];
}

export function landingSheet(l: Landing): [string, string] {
  const got = [rewardText(l.granted), l.fragments > 0 ? `${l.fragments} Alaala Fragments` : ''].filter(Boolean).join(', ');
  return [l.success ? 'A good voyage' : 'A hard voyage', `${seaArt(l.to, 'wide-art')}<p>${l.success ? `${HERO[l.captain]} found what the ship went for ${PLACE[l.to][1]}, and brought everyone home.` : `The weather turned ${PLACE[l.to][1]}. ${HERO[l.captain]} chose the crew over the cargo, and everyone is home.`}</p>
    <div class="panel"><b class="gold">Brought home</b><p>${got || 'Nothing. Your storage is full.'}</p></div>${l.points > 0 ? `<div class="panel row"><b>Habagat Voyage</b><b class="gold">+${l.points} points</b></div>` : ''}<p class="sub">The ship’s condition is now ${l.durability}.</p>${button('Good', 'close', { kind: 'primary', wide: true })}`];
}
