import type { ConsortId, HeroId } from '../../application';
import { ART, MAPS, keyArt, townArt } from '../art';
import agum from '../assets/live/agum.webp';
import alon from '../assets/live/alon.webp';
import bagwis from '../assets/live/bagwis.webp';
import dDelta from '../assets/live/delta.webp';
import dDilim from '../assets/live/dilim.webp';
import dKey from '../assets/live/key.webp';
import dRiver from '../assets/live/river.webp';
import dStrait from '../assets/live/strait.webp';
import dThrone from '../assets/live/throne-room.webp';
import dTown from '../assets/live/town.webp';
import gabriela from '../assets/live/gabriela.webp';
import habagat from '../assets/live/habagat.webp';
import hiyas from '../assets/live/hiyas.webp';
import kudarat from '../assets/live/kudarat.webp';
import lagud from '../assets/live/lagud.webp';
import lakandula from '../assets/live/lakandula.webp';
import lapuLapu from '../assets/live/lapu-lapu.webp';
import ligaya from '../assets/live/ligaya.webp';
import marikit from '../assets/live/marikit.webp';
import salihah from '../assets/live/salihah.webp';
import sulayman from '../assets/live/sulayman.webp';
import type { BackSpec, FigureSpec, SceneSpec } from './stage';

type Person = HeroId | ConsortId;
const MAP: Readonly<Record<Person, string>> = { agum, alon, bagwis, gabriela, habagat, hiyas, kudarat, lagud, lakandula, lapuLapu, ligaya, marikit, salihah, sulayman };
const isPerson = (x: string | undefined): x is Person => x !== undefined && Object.hasOwn(MAP, x);
/** A still cut-out of a person, seen only where living scenes cannot run. */
export const cutout = (id: Person): string => `<i class="cutout" style="background-image:url('${ART[id]}');--cut:url('${MAP[id]}')"></i>`;
const figure = (id: Person, f: Omit<FigureSpec, 'pic' | 'map'>): FigureSpec => ({ pic: ART[id], map: MAP[id], ...f });
const THRONE: BackSpec = { pic: ART.throneRoom, map: dThrone, relief: 0.09, fire: 1, rays: 0.8, focus: 0.1 };
const LANDS: readonly BackSpec[] = [dRiver, dStrait, dDilim, dDelta].map((map, i) => ({ pic: MAPS[i] ?? MAPS[0], map, relief: 0.03, water: 1, clouds: 0.34 }));
const TOWN: BackSpec = { pic: townArt, map: dTown, relief: 0.025, water: 1, clouds: 0.26 };
const GLOW = { common: [0.16, 0.3, 0.55], rare: [0.42, 0.2, 0.75], epic: [0.95, 0.55, 0.14], love: [0.85, 0.28, 0.42] } as const;

/** What a `data-live` name shows, or null if it means nothing. */
export function sceneOf(name: string, wide: boolean): SceneSpec | null {
  const [kind, a, b] = name.split('|');
  if (kind === 'title') return { back: { pic: keyArt, map: dKey, relief: 0.085, fire: 0.8, clouds: 0.12 }, figures: [], dots: [{ kind: 'embers', n: 70 }] };
  if (kind === 'court') {
    const two = isPerson(a) && isPerson(b);
    return {
      back: THRONE, dots: [{ kind: 'embers', n: 46 }, { kind: 'dust', n: 40 }],
      figures: [...(isPerson(b) ? [figure(b, { x: wide ? 0.68 : 0.75, h: 0.66, foot: 0.17 })] : []), ...(isPerson(a) ? [figure(a, { x: two ? (wide ? 0.34 : 0.27) : 0.5, h: 0.7, foot: 0.14 })] : [])],
    };
  }
  if (kind === 'map') return { back: LANDS[Number(a) - 1] ?? LANDS[0]!, figures: [], dots: [{ kind: 'dust', n: 26 }] };
  if (kind === 'town') return { back: TOWN, figures: [], dots: [{ kind: 'dust', n: 30 }] };
  if (kind === 'person' && isPerson(a)) {
    const love = b === 'love';
    const back = love ? THRONE : LANDS[a.length % LANDS.length]!;
    return {
      back: { ...back, relief: 0.05, blur: 0.012, water: 0, clouds: 0, rays: 0.5, dim: 0.62, aura: GLOW[b as keyof typeof GLOW] ?? GLOW.common },
      figures: [figure(a, { x: 0.5, h: 1.06, foot: -0.09, rim: love ? [1, 0.55, 0.6] : b === 'epic' ? [1, 0.75, 0.3] : [1, 0.68, 0.38] })],
      dots: love ? [{ kind: 'petals', n: 26 }, { kind: 'dust', n: 30 }] : [{ kind: 'embers', n: b === 'epic' ? 70 : 34 }],
    };
  }
  return null;
}
