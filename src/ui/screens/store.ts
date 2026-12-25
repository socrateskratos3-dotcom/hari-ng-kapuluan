import type { KingdomView, PackId, Payments } from '../../application';
import { LOOK_ART, PACK_ART } from '../art';
import { button, icon, note } from '../components/parts';
import { LOOK } from '../shop-text';
import { PACK, pesos } from '../store-text';
import { num, refusalText } from '../text';
import { pearl } from './shop';

type Pack = KingdomView['store']['packs'][number];
export type Paying = { readonly pack: PackId; /** The buyer is an adult, or an adult agreed. */ readonly adult: boolean; readonly busy: boolean };
const ICON = (id: PackId): string => `<img src="${PACK_ART[id]}" alt="" decoding="async" draggable="false">`;
const day = (ms: number): string => new Date(ms).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' });
const amount = (n: number): string => `<span class="amount">${pearl}${num(n)}<span class="sr"> Perlas</span></span>`;

/** Packs for real money. While nothing can be bought, the same page shows what is coming. */
export function storeSheet(v: KingdomView, mode: Payments['mode'] | null): [title: string, body: string] {
  const s = v.store;
  const set = s.packs.find((p) => p.once)!;
  const mine = set.refusal?.code === 'SOLD_OUT';
  const tile = (p: Pack): string => `<button type="button" class="deed pack" data-act="pack:${p.id}">${ICON(p.id)}${amount(p.perlas)}<small>${PACK[p.id][0]}</small><b class="price">${pesos(p.php)}</b></button>`;
  const limit = `<h3>Your spending limit</h3><p class="sub">You have spent <b>${pesos(s.spent)}</b> in the last ${s.days} days.</p>
    <div class="pages limits" role="group" aria-label="Spending limit for ${s.days} days">${s.limits.map((n) => `<button type="button" data-act="store-limit:${n}" aria-pressed="${n === s.limit}">${pesos(n)}</button>`).join('')}</div>`;
  const list = `<h3>What you bought</h3>${s.orders.length === 0 ? '<p class="sub">Nothing yet.</p>' : `<div class="panel">${s.orders.map((o) => `<div class="row"><span class="bought">${PACK[o.pack][0]}<small class="sub">${day(o.atUtcMs)}</small></span><b>${pesos(o.php)}</b></div>`).join('')}</div>`}`;
  return ['Get Perlas', `<div class="purse"><img src="${PACK_ART.kabibe}" alt=""><span>You have</span><b>${pearl}${num(v.inventory.perlas)}<span class="sr"> Perlas</span></b></div>
    ${mode === null ? note('info', 'These packs are coming later. You cannot buy them yet.') : mode === 'test' ? note('warn', 'Test shop: no real money is used.') : ''}
    <button type="button" class="supporter" data-act="pack:${set.id}"><span class="gifts" aria-hidden="true"><img class="ring" src="${LOOK_ART.frameAraw}" alt=""><img class="flag" src="${LOOK_ART.flagAraw}" alt=""></span>
      <span class="words"><small>${PACK[set.id][1]}</small><b>${PACK[set.id][0]}</b><span>${pearl}${num(set.perlas)}, a frame and a ship flag</span><b class="price">${mine ? 'Yours' : pesos(set.php)}</b></span></button>
    <div class="presents packs">${s.packs.filter((p) => !p.once).map(tile).join('')}</div>
    ${note('info', 'You never need to pay. Every look with a Perlas price can also be earned by playing. Nothing here makes your heroes or your army stronger.')}
    ${mode === null ? '' : `${limit}${list}`}
    ${button('Back to the shop', 'shop', { wide: true })}`];
}

/** One pack: what is inside, the price, and the last question before the payment. */
export function packSheet(v: KingdomView, t: Paying, mode: Payments['mode'] | null): [title: string, body: string] {
  const s = v.store;
  const p = s.packs.find((x) => x.id === t.pack)!;
  const [name, gloss, about] = PACK[p.id];
  const line = (picture: string, what: string, more: string): string => `<div class="inside">${picture}<span><b>${what}</b><small>${more}</small></span></div>`;
  const inside = `${line(`<i class="pearl big" aria-hidden="true"></i>`, `${num(p.perlas)} Perlas`, 'For frames, banners, flags and your town')}${p.looks.map((id) =>
    line(`<img src="${LOOK_ART[id]}" alt="">`, LOOK[id][0], `${LOOK[id][1]} · for ${id === 'frameAraw' ? 'your picture' : 'all of your ships'}`)).join('')}`;
  const pay = mode === null ? `${button('Not open yet', 'close', { wide: true, off: true })}${note('info', 'You cannot buy this yet. No money is taken.')}`
    : p.refusal?.code === 'SOLD_OUT' ? note('good', 'This set is yours. Thank you for helping the game.')
    : p.refusal ? `${note('warn', `${refusalText(p.refusal)} You can still spend ${pesos(Math.max(0, s.limit - s.spent))}.`)}${button('See your spending limit', 'close', { wide: true })}`
    : `<button type="button" class="adult" role="checkbox" aria-checked="${t.adult}" data-act="pack-adult"><i>${t.adult ? icon('i-check', 20) : ''}</i><span>I am 18 or older, or my parent or guardian agrees.</span></button>
      ${button(t.busy ? 'Waiting for the payment' : `Pay ${pesos(p.php)}`, 'pack-pay', { kind: 'primary', wide: true, off: !t.adult || t.busy })}${mode === 'test' ? note('warn', 'Test shop: no real money is used.') : ''}`;
  return [name, `<div class="pack-stage">${ICON(p.id)}</div><p class="pack-about"><small>${gloss}</small>${about}</p><h3>Inside</h3><div class="panel">${inside}</div>
    <div class="row total"><span>${p.once ? 'One time only' : 'Price'}</span><b>${pesos(p.php)}</b></div>${pay}`];
}
