import type { FactionId, KingdomView } from '../../application';
import { wayArt } from '../art';
import { button, note } from '../components/parts';
import { FOLK, RES } from '../text';
import { TRADITION } from '../tradition-text';

/** The founding tradition: chosen once. `pick` is what the ruler is looking at. */
export function traditionSheet(v: KingdomView, pick: FactionId | null): [title: string, body: string] {
  const t = v.tradition;
  const gives = (id: FactionId): string => `+${Math.round(t.bonus * 100)}% ${RES[t.raises[id]][0]}`;
  if (t.id) return [TRADITION[t.id][0], `${wayArt(t.id, 'wide-way')}<p>${TRADITION[t.id][2]}</p>
    <div class="panel"><div class="row"><b>Your kingdom’s tradition</b><b class="gold">${gives(t.id)}</b></div><p class="sub">From all buildings that make it, for as long as you rule. You learned it from ${FOLK[t.id].name}.</p></div>${button('Good', 'close', { kind: 'primary', wide: true })}`];
  const card = (id: FactionId): string => `<button type="button" class="way-card" data-act="tradition-pick:${id}" aria-pressed="${id === pick}">${wayArt(id)}<span><b>${TRADITION[id][0]}</b><small>${TRADITION[id][1]}</small><strong>${gives(id)}</strong><small>and +${t.ugnayan} Ugnayan with ${FOLK[id].short}</small></span></button>`;
  return ['A tradition for your kingdom', `<p>The elders sit down with you. “Every kingdom is known for something,” they say. “What do you want yours to be?”</p>
    <div class="way-cards">${(Object.keys(TRADITION) as FactionId[]).map(card).join('')}</div>
    ${note('info', 'You choose this only once, and it stays. The bonus is small on purpose: every tradition can win.')}
    <div class="stick">${button(pick ? `Choose ${TRADITION[pick][0].toLowerCase()}` : 'Pick one first', `tradition-take:${pick ?? ''}`, { kind: 'primary', wide: true, off: pick === null })}</div>`];
}
