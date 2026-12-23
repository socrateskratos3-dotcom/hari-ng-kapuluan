import type { HeroId, KingdomView } from '../../application';
import { dressPicture, hasSecond } from '../art';
import { bar, button } from '../components/parts';
import { NEED, OUTFIT } from '../outfit-text';
import { HERO } from '../text';

type Hero = KingdomView['heroes'][number];
/** The other clothes of the hero, small, on the hero's stage. */
export function outfitBadge(h: Hero): string {
  const o = h.outfit;
  if (!o || !hasSecond(h.id)) return '';
  return `<button type="button" class="outfit-badge${o.earned ? '' : ' cold'}${o.earned && !o.tried ? ' calls' : ''}" data-act="outfits:${h.id}"><img src="${dressPicture(h.id, !o.worn)}" alt=""><b>Outfit</b></button>`;
}
export function outfitSheet(v: KingdomView, id: HeroId): [string, string] {
  const h = v.heroes.find((x) => x.id === id);
  const [o, t] = [h?.outfit, OUTFIT[id]];
  if (!h || !o || !t || !hasSecond(id)) return ['Outfits', '<p>There is no second outfit yet.</p>'];
  const card = (second: boolean, name: string, gloss: string): string => {
    const on = o.worn === second;
    return `<div class="look-card${on ? ' on' : ''}${second && !o.earned ? ' cold' : ''}"><img src="${dressPicture(id, second)}" alt="${second ? t.alt : ''}"><b>${name}</b><small>${gloss}</small>${on ? '<span class="wearing">Wearing</span>' : second && !o.earned ? '' : button('Wear', `outfit:${id}:${second ? 1 : 0}`, { kind: 'primary', wide: true })}</div>`;
  };
  return ['Outfits', `<div class="look-cards">${card(false, t.first, 'Everyday clothes')}${card(true, t.name, t.gloss)}</div><p>${t.about}</p>
    ${o.earned ? '' : `<div class="panel growth"><div class="row"><span>${h.joined ? NEED[o.earns.kind](o.need, HERO[id]) : `First welcome ${HERO[id]} to your court. Then: ${NEED[o.earns.kind](o.need, HERO[id])}`}</span><b>${o.have} / ${o.need}</b></div>${bar(o.have / o.need, 'Progress to the outfit')}</div>`}
    <p class="sub">Outfits are earned by playing and are never sold. They change how a hero looks, not how strong they are.</p>`];
}
