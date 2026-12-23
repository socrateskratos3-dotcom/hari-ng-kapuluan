import type { HeroId, KingdomView } from '../../application';
import { weaponArt } from '../art';
import { button, costRow, note } from '../components/parts';
import { STRIKE_NAME } from '../hero-text';
import { gameIcon } from '../live/icons';
import { ATTR, BLD, HERO, refusalText } from '../text';
import { WEAPON } from '../weapon-text';

type Hero = KingdomView['heroes'][number];
/** The higher the level, the brighter the weapon. */
const grade = (level: number): string => (level === 0 ? 'cold' : level < 5 ? 'lit' : level < 10 ? 'bright' : 'star');
const pct = (n: number): string => `${Math.round(n * 1000) / 10}%`;
const pips = (level: number, max: number): string => `<span class="pips" role="img" aria-label="Level ${level} of ${max}">${'<i class="on"></i>'.repeat(level)}${'<i></i>'.repeat(max - level)}</span>`;

/** The hero's own weapon on the equipment page. */
export function weaponPanel(v: KingdomView, h: Hero): string {
  const w = h.weapon;
  const [name, gloss, about] = WEAPON[h.id];
  const have = v.inventory.bituin;
  const n = w.next;
  const to = (now: string, then: string | null): string => `<b>${now}${then === null ? '' : ` <span class="gold">→ ${then}</span>`}</b>`;
  const no = n?.refusal ?? null;
  const act = !n ? '<p class="sub">This is the highest level. No other weapon is like it.</p>'
    : `${costRow(n.cost.resources, no?.missing ?? null)}<div class="metal${have < n.cost.metal ? ' short' : ''}">${gameIcon('bakal', 30)}<span>Bakal-Bituin <small>star iron</small></span><b>${have} / ${n.cost.metal}</b></div>
      ${no?.code === 'NEEDS_BUILDING' ? `${note('info', `Raise ${BLD.pandayan[0]} to level ${no.amount} first.`)}${button('See Pandayan', 'building:pandayan', { wide: true })}`
        : `${no?.code === 'NOT_ENOUGH_METAL' ? note('info', `${refusalText(no)} It comes from daily and weekly rewards, hard stages, the watchtower and boss rematches.`) : ''}${button(w.level === 0 ? `Forge ${name}` : 'Make it stronger', `forge:${h.id}`, { kind: 'primary', wide: true, off: no !== null })}`}`;
  return `<section class="own-weapon ${grade(w.level)}"><div class="weapon-stage">${weaponArt(h.id)}</div><small>${HERO[h.id]}’s own weapon</small><h3>${name}</h3><small>${gloss}${w.level > 0 ? '' : ' · not forged yet'}</small>${pips(w.level, w.max)}<p>${about}</p>
    <div class="row"><span>${w.attributes.map((a) => ATTR[a]).join(' and ')}</span>${to(`+${w.bonus}`, n ? `+${n.bonus}` : null)}</div>
    <div class="row"><span>${STRIKE_NAME[h.id]}</span>${to(pct(w.effect), n ? pct(n.effect) : null)}</div>${act}</section>`;
}
/** A small picture on the hero's stage. */
export const weaponBadge = (h: Hero): string => (h.joined ? `<button type="button" class="weapon-badge ${grade(h.weapon.level)}" data-act="hero-tab:gear" aria-label="${WEAPON[h.id][0]}, ${h.weapon.level > 0 ? `level ${h.weapon.level}` : 'not forged yet'}">${weaponArt(h.id)}${h.weapon.level > 0 ? `<em>${h.weapon.level}</em>` : ''}</button>` : '');

/** Every weapon that can be made now, for the smithy. */
export function weaponRack(v: KingdomView): string {
  const mine = v.heroes.filter((h) => h.joined).sort((a, b) => b.weapon.level - a.weapon.level);
  return `<div class="row"><h3>Heroes’ weapons</h3><b class="nowrap">${v.inventory.bituin} Bakal-Bituin</b></div><div class="rack">${mine.map((h) => `<button type="button" class="${grade(h.weapon.level)}" data-act="weapon:${h.id}">${weaponArt(h.id)}<b>${WEAPON[h.id][0]}</b><small>${HERO[h.id]}${h.weapon.level > 0 ? ` · level ${h.weapon.level}` : ''}</small></button>`).join('')}</div>`;
}
export const forged = (id: HeroId): string => WEAPON[id][0];
