import type { GameBuildingId, KingdomView } from '../../application';
import { BUILDING_ART, townArt } from '../art';
import { live } from '../live/live';
import { gameIcon } from '../live/icons';
import { BLD, clock } from '../text';

/** Where each building stands on the painted valley: centre, foot and width, in percent of the picture. Nearer is larger. */
const PLACE: Record<GameBuildingId, readonly [x: number, foot: number, width: number]> = {
  bahayHari: [50.5, 24, 26], minahan: [33, 37, 19], pantalan: [84.5, 37.5, 24], bulwagan: [53, 44, 23], kahuyan: [16.5, 52, 21],
  tahanan: [79, 54, 25], palayan: [26, 70, 27], kamalig: [79, 73, 22], sanayan: [25, 89, 29], pandayan: [78, 91, 25],
};

export function kingdomScene(v: KingdomView): string {
  // Farthest first, so nearer buildings overlap those behind them; the stylesheet keeps every sign on top.
  const plots = [...v.buildings].sort((a, b) => PLACE[a.id][1] - PLACE[b.id][1]).map((b) => {
    const [x, foot, width] = PLACE[b.id];
    const [name, gloss] = BLD[b.id];
    const can = b.next && !b.next.refusal;
    const busy = b.secondsLeft !== null;
    const state = b.secondsLeft !== null ? `<em>${clock(b.secondsLeft)}</em>` : b.level > 0 ? `<em>${b.level}</em>` : '<em>+</em>';
    const spoken = busy ? 'being built' : b.level > 0 ? `level ${b.level}` : 'not built';
    const art = b.level > 0 || busy ? `<img src="${BUILDING_ART[b.id]}" alt="" draggable="false">` : '<i></i>';
    return `<button type="button" data-key="${b.id}" class="plot${can ? ' can' : ''}${busy ? ' busy' : ''}${b.level === 0 ? ' ghost' : ''}" data-act="building:${b.id}"
      style="left:${x - width / 2}%;bottom:${100 - foot}%;width:${width}%" aria-label="${name}, ${gloss}, ${spoken}${can ? ', ready to improve' : ''}">${art}<span>${name}${state}</span></button>`;
  }).join('');
  return `<div class="scene" data-key="scene">${live('town', townArt, 'land')}${plots}
    <button type="button" class="gate" data-act="tab:campaign"><span>${gameIcon('swords', 26)}Campaign</span></button></div>`;
}
