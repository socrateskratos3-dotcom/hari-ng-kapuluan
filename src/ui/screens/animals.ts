import type { CompanionId, HeroId, KingdomView } from '../../application';
import { ANIMAL } from '../animal-text';
import { animalPicture, painting } from '../art';
import { bar, button, costRow, note } from '../components/parts';
import { live } from '../live/live';
import { ATTR, HERO } from '../text';

type Animal = KingdomView['companions'][number];
const wants = (a: Animal): boolean => (a.here ? a.meal.refusal === null || a.play === null : a.canCome);
/** Whether an animal waits for the king. */
export const animalsWait = (v: KingdomView): boolean => v.companions.some(wants);
export const animalsOpen = (v: KingdomView): boolean => v.companions.some((a) => a.here || a.canCome);

export function animalsSheet(v: KingdomView): [string, string] {
  return ['Animal garden', `<p>No cages and no ropes. They stay because they like you.</p><div class="animals">${v.companions.map((a) => {
    const t = ANIMAL[a.id];
    const line = a.here ? `Level ${a.level}${a.hero ? ` · walks beside ${HERO[a.hero]}` : ''}` : a.canCome ? 'Someone is at the gate' : `Comes at Kingdom Level ${a.joinsKL}`;
    return `<button type="button" class="animal${a.here || a.canCome ? '' : ' cold'}${wants(a) ? ' calls' : ''}" data-act="animal:${a.id}"${a.here || a.canCome ? '' : ' disabled'}><img src="${animalPicture(a.id, a.grown)}" alt=""><span><b>${a.here ? t.name : t.kind}</b><small>${a.here ? t.kind : line}</small>${a.here ? `<small class="gold">${line}</small>` : ''}</span></button>`;
  }).join('')}</div><p class="sub">An animal walks beside one hero and makes that hero stronger. They are never hurt in battle. More animals will find you later.</p>`];
}

export function animalSheet(v: KingdomView, id: CompanionId, said: string | null): [string, string] {
  const a = v.companions.find((x) => x.id === id);
  const t = ANIMAL[id];
  if (!a) return ['Animal garden', ''];
  const stage = `<div class="hero-stage">${live(`animal|${id}${a.grown ? '' : 'Young'}`, animalPicture(id, a.grown), 'showcase', a.grown ? t.alt : t.young)}<div class="hero-plate"><b>${a.here ? `Level ${a.level}` : 'At your gate'}</b><small>${t.kind}${a.here ? a.grown ? ' · grown up' : ' · still young' : ''}</small></div></div>`;
  if (!a.here) return [t.kind, `${stage}<p>${t.arrival}</p>${button(`Welcome ${t.name}`, `animal-come:${id}`, { kind: 'primary', wide: true, off: !a.canCome })}`];
  const full = a.level >= a.max;
  const care = full ? note('good', `${t.name} has learned everything, and stays because of you.`)
    : `<div class="panel growth"><div class="row"><span>Growth</span><b>${a.have} / ${a.need}</b></div>${bar(a.have / a.need, 'Growth to the next level')}${a.grown ? '' : `<small>Grows up at level ${a.grownAt}.</small>`}</div>
      <div class="cares"><div>${button(a.meal.doneToday ? 'Has eaten' : 'Feed', `animal-care:${id}:fed`, { kind: 'primary', wide: true, off: a.meal.refusal !== null })}${a.meal.doneToday ? '<small>Again tomorrow</small>' : costRow(a.meal.cost, a.meal.refusal?.missing ?? null)}</div>
      <div>${button(a.play?.code === 'CARED_TODAY' ? 'Has played' : 'Play', `animal-care:${id}:played`, { kind: 'primary', wide: true, off: a.play !== null })}<small>${a.play?.code === 'CARED_TODAY' ? 'Again tomorrow' : 'Free'}</small></div></div>`;
  const heroes = [...v.heroes].filter((h) => h.joined).sort((x, y) => Number(y.leads) - Number(x.leads) || Number(y.squad !== null) - Number(x.squad !== null) || y.level - x.level);
  return [t.name, `${stage}<p class="animal-said" aria-live="polite">${said ?? t.about}</p>${care}
    <h3>Walks beside</h3><p>+${a.bonus} ${ATTR[a.attribute]} for that hero${full ? '' : `, +${a.nextBonus} at the next level`}.</p>
    <div class="walkers">${heroes.map((h) => `<button type="button" aria-pressed="${h.id === a.hero}" data-act="animal-walk:${id}:${h.id === a.hero ? '' : h.id}">${painting(h.id)}<b>${HERO[h.id]}</b><small>${h.id === a.hero ? 'Together' : h.companion ? `With ${ANIMAL[h.companion.id].name}` : `${ATTR[a.attribute]} ${Math.round(h.attributes[a.attribute])}`}</small></button>`).join('')}</div>`];
}
/** The animal beside the hero, small, on the hero's stage. */
export function animalBadge(v: KingdomView, id: HeroId): string {
  const c = v.heroes.find((h) => h.id === id)?.companion;
  return c ? `<button type="button" class="outfit-badge animal-badge" data-act="animal:${c.id}"><img src="${animalPicture(c.id, c.grown)}" alt=""><b>${ANIMAL[c.id].name}</b></button>` : '';
}
