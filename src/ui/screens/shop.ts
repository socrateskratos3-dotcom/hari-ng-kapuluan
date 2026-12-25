import type { KingdomView, LookId, LookKind } from '../../application';
import { ART, LOOK_ART, STALL_ART, outfitOf, townArt, wayArt } from '../art';
import { button, note } from '../components/parts';
import { LOOK, LOOK_KIND } from '../shop-text';
import { num } from '../text';
import { SPOTS } from './kingdom-scene';

export const pearl = '<i class="pearl" aria-hidden="true"></i>';
const price = (n: number): string => `${pearl}${num(n)}<span class="sr"> Perlas</span>`;
const picture = (id: LookId, cls = ''): string => `<img class="${cls}" src="${LOOK_ART[id]}" alt="" decoding="async" draggable="false">`;

/** The picture of a look in its own place, so that the ruler can see it before buying. */
function trying(v: KingdomView, id: LookId, kind: LookKind): string {
  if (kind === 'frame') {
    const lead = v.heroes.find((h) => h.leads)?.id ?? 'bagwis';
    return `<div class="try frame-try"><div class="framed"><img src="${ART[outfitOf(lead)]}" alt="">${picture(id, 'ring')}</div></div>`;
  }
  if (kind === 'banner') return `<div class="try hall-try" style="background-image:url('${ART.throneRoom}')">${picture(id, 'ani')}</div>`;
  if (kind === 'flag') return `<div class="try sea-try">${wayArt('voyage')}${picture(id, 'flying')}</div>`;
  const at = SPOTS[id]!;
  const x = at.reduce((sum, s) => sum + s[0], 0) / at.length;
  const foot = at[0]![1];
  // The painted town, four times as wide as the window, moved so that the place is in the middle.
  const left = Math.min(0, Math.max(-300, 50 - x * 4));
  return `<div class="try"><div class="land" style="left:${left}%;top:0;transform:translateY(${-Math.min(76, Math.max(0, foot - 17))}%)"><img src="${townArt}" alt="">${at.map(([a, b, w]) =>
    `<img class="set" src="${LOOK_ART[id]}" alt="" style="left:${a - w / 2}%;bottom:${100 - b}%;width:${w}%">`).join('')}</div></div>`;
}

/** The Perlas shop: things to look at, never strength. */
export function shopSheet(v: KingdomView, pick: LookId, selling: boolean): [title: string, body: string] {
  const chosen = v.shop.find((x) => x.id === pick)!;
  const have = v.inventory.perlas;
  const [name, gloss, about] = LOOK[pick];
  const kinds = Object.keys(LOOK_KIND) as LookKind[];
  const tab = (k: LookKind): string => `<button type="button" data-act="shop-pick:${v.shop.find((x) => x.kind === k)!.id}" aria-pressed="${k === chosen.kind}">${LOOK_KIND[k][0]}</button>`;
  const tile = (x: (typeof v.shop)[number]): string => `<button type="button" class="deed look-${x.kind}" data-act="shop-pick:${x.id}" aria-pressed="${x.id === pick}">${picture(x.id)}<b>${LOOK[x.id][0]}</b>
    <small>${x.on ? 'In use' : x.owned ? 'Yours' : x.price === null ? (x.from === 'araw' ? 'Supporter set' : 'Earned at sea') : price(x.price)}</small></button>`;
  const short = (chosen.price ?? 0) - have;
  const action = chosen.owned ? button(chosen.on ? 'Put away' : 'Use it', `shop-use:${pick}:${chosen.on ? 0 : 1}`, { kind: chosen.on ? 'plain' : 'primary', wide: true })
    : chosen.from === 'araw' ? `${note('info', 'It comes only with the supporter set.')}${button('See the supporter set', 'pack:araw', { kind: 'primary', wide: true })}`
    : chosen.price === null ? `${note('info', 'It is not for sale. It waits in the third chest of the Habagat Voyage.')}${button('See the Habagat Voyage', 'habagat', { kind: 'primary', wide: true })}`
    : `${button(`Buy for ${num(chosen.price)} Perlas`, `shop-buy:${pick}`, { kind: 'primary', wide: true, off: short > 0 })}${short > 0 ? note('info', `You need ${num(short)} more Perlas.`) : ''}`;
  const hangs = chosen.kind === 'banner' && !chosen.on && v.banner.hung ? '<p class="sub">It takes the place of the harvest banner, which you keep.</p>' : '';
  return ['Perlas shop', `<div class="purse"><img src="${STALL_ART}" alt=""><span>You have</span><b>${price(have)}</b>${button('Get Perlas', 'store')}</div>
    <div class="pages four" role="group" aria-label="What to look at">${kinds.map(tab).join('')}</div>
    ${trying(v, pick, chosen.kind)}
    <div class="look-words"><b class="gold">${name}</b> <small>${gloss}</small><p>${about}</p></div>${action}${hangs}
    <p class="sub">${LOOK_KIND[chosen.kind][1]}.${chosen.kind === 'decor' ? ' All of them can stand at the same time.' : ' You can use one at a time.'}</p>
    <div class="presents looks">${v.shop.filter((x) => x.kind === chosen.kind).map(tile).join('')}</div>
    ${note('info', `Everything here only changes how things look, and stays yours. Perlas come from playing: daily missions, achievements, weekly contests and islands. ${selling ? 'You can also buy them, but you never have to.' : 'You never have to pay for them.'}`)}
    ${button('Go to achievements', 'missions-tab:feats', { wide: true })}`];
}
