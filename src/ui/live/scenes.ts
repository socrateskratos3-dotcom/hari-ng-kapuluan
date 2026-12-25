import type { GiantId } from '../../application';
import type { ConsortId, HeroId } from '../../application';
import { ANIMAL_ART, ART, DATE_ART, MAPS, ROOM_ART, fieldArt, stormField, mistField, fireField, keyArt, towerArt, townArt, weddingArt, hallArt } from '../art';
import agum from '../assets/live/agum.webp';
import alon from '../assets/live/alon.webp';
import bagwis from '../assets/live/bagwis.webp';
import baha from '../assets/live/baha.webp';
import dBattle from '../assets/live/battlefield.webp';
import laho from '../assets/live/laho.webp';
import silim from '../assets/live/silim.webp';
import tuklaw from '../assets/live/tuklaw.webp';
import unos from '../assets/live/unos.webp';
import dUnosMap from '../assets/live/unos-map.webp';
import dStorm from '../assets/live/battlefield-storm.webp';
import alipato from '../assets/live/alipato.webp';
import ulop from '../assets/live/ulop.webp';
import dUlopMap from '../assets/live/ulop-map.webp';
import dMist from '../assets/live/battlefield-mist.webp';
import marilag from '../assets/live/marilag.webp';
import marilagFest from '../assets/live/marilag-fest.webp';
import luningning from '../assets/live/luningning.webp';
import luningningFest from '../assets/live/luningning-fest.webp';
import dMarilagRoom from '../assets/live/room-marilag.webp';
import dLuningningRoom from '../assets/live/room-luningning.webp';
import dAlabMap from '../assets/live/alab-map.webp';
import dFire from '../assets/live/battlefield-fire.webp';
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
import mayumi from '../assets/live/mayumi.webp';
import himig from '../assets/live/himig.webp';
import himigFest from '../assets/live/himig-fest.webp';
import sidlak from '../assets/live/sidlak.webp';
import sidlakFest from '../assets/live/sidlak-fest.webp';
import dHiyasRoom from '../assets/live/room-hiyas.webp';
import dLigayaRoom from '../assets/live/room-ligaya.webp';
import dMayumiRoom from '../assets/live/room-mayumi.webp';
import dSinagRoom from '../assets/live/room-sinag.webp';
import dHimigRoom from '../assets/live/room-himig.webp';
import dSidlakRoom from '../assets/live/room-sidlak.webp';
import buwaya from '../assets/live/buwaya.webp';
import pugita from '../assets/live/pugita.webp';
import baboy from '../assets/live/baboy.webp';
import dBuwaya from '../assets/live/d-buwaya.webp';
import dPugita from '../assets/live/d-pugita.webp';
import dBaboy from '../assets/live/d-baboy.webp';
import dHall from '../assets/live/hall.webp';
import guest1 from '../assets/live/guest1.webp';
import guest2 from '../assets/live/guest2.webp';
import guest3 from '../assets/live/guest3.webp';
import dWedding from '../assets/live/wedding.webp';
import sinag from '../assets/live/sinag.webp';
import dRiverDate from '../assets/live/date-river.webp';
import dMarketDate from '../assets/live/date-market.webp';
import dDanceDate from '../assets/live/date-dance.webp';
import dTower from '../assets/live/tower.webp';
import marikit from '../assets/live/marikit.webp';
import salihah from '../assets/live/salihah.webp';
import sulayman from '../assets/live/sulayman.webp';
import heir1 from '../assets/live/heir1.webp';
import heir2 from '../assets/live/heir2.webp';
import heir3 from '../assets/live/heir3.webp';
import humabon from '../assets/live/humabon.webp';
import diego from '../assets/live/diego.webp';
import lamang from '../assets/live/lamang.webp';
import humadapnon from '../assets/live/humadapnon.webp';
import labaw from '../assets/live/labaw.webp';
import bernardo from '../assets/live/bernardo.webp';
import bernardoAlt from '../assets/live/bernardo-alt.webp';
import sulaymanAlt from '../assets/live/sulayman-alt.webp';
import lamangAlt from '../assets/live/lamang-alt.webp';
import humadapnonAlt from '../assets/live/humadapnon-alt.webp';
import salihahAlt from '../assets/live/salihah-alt.webp';
import nurjanaAlt from '../assets/live/nurjana-alt.webp';
import humabonAlt from '../assets/live/humabon-alt.webp';
import diegoAlt from '../assets/live/diego-alt.webp';
import dagohoyAlt from '../assets/live/dagohoy-alt.webp';
import sumuroyAlt from '../assets/live/sumuroy-alt.webp';
import salamatAlt from '../assets/live/salamat-alt.webp';
import lakandulaAlt from '../assets/live/lakandula-alt.webp';
import handyongAlt from '../assets/live/handyong-alt.webp';
import lagudAlt from '../assets/live/lagud-alt.webp';
import agumAlt from '../assets/live/agum-alt.webp';
import tarayAlt from '../assets/live/taray-alt.webp';
import anwarAlt from '../assets/live/anwar-alt.webp';
import naimasAlt from '../assets/live/naimas-alt.webp';
import sikatunaAlt from '../assets/live/sikatuna-alt.webp';
import kalangitanAlt from '../assets/live/kalangitan-alt.webp';
import palarisAlt from '../assets/live/palaris-alt.webp';
import tuwaangAlt from '../assets/live/tuwaang-alt.webp';
import agyuAlt from '../assets/live/agyu-alt.webp';
import kuyagAlt from '../assets/live/kuyag-alt.webp';
import bagwisAlt from '../assets/live/bagwis-alt.webp';
import lapuLapuAlt from '../assets/live/lapu-lapu-alt.webp';
import marikitAlt from '../assets/live/marikit-alt.webp';
import habagatAlt from '../assets/live/habagat-alt.webp';
import gabrielaAlt from '../assets/live/gabriela-alt.webp';
import labawAlt from '../assets/live/labaw-alt.webp';
import bantuganAlt from '../assets/live/bantugan-alt.webp';
import tambuliAlt from '../assets/live/tambuli-alt.webp';
import urdujaAlt from '../assets/live/urduja-alt.webp';
import kudaratAlt from '../assets/live/kudarat-alt.webp';
import aliguyonAlt from '../assets/live/aliguyon-alt.webp';
import alonAlt from '../assets/live/alon-alt.webp';
import tiyagaCut from '../assets/live/tiyaga.webp';
import tiyagaYoungCut from '../assets/live/tiyaga-young.webp';
import mulatYoungCut from '../assets/live/mulat-young.webp';
import tilaokCut from '../assets/live/tilaok.webp';
import tilaokYoungCut from '../assets/live/tilaok-young.webp';
import mulatCut from '../assets/live/mulat.webp';
import pilyoCut from '../assets/live/pilyo.webp';
import pilyoYoungCut from '../assets/live/pilyo-young.webp';
import payapaCut from '../assets/live/payapa.webp';
import payapaYoungCut from '../assets/live/payapa-young.webp';
import tanawCut from '../assets/live/tanaw.webp';
import tanawYoungCut from '../assets/live/tanaw-young.webp';
import kintab from '../assets/live/kintab.webp';
import dagundong from '../assets/live/dagundong.webp';
import sakim from '../assets/live/sakim.webp';
import dagohoy from '../assets/live/dagohoy.webp';
import urduja from '../assets/live/urduja.webp';
import aliguyon from '../assets/live/aliguyon.webp';
import nurjana from '../assets/live/nurjana.webp';
import taray from '../assets/live/taray.webp';
import anwar from '../assets/live/anwar.webp';
import sumuroy from '../assets/live/sumuroy.webp';
import salamat from '../assets/live/salamat.webp';
import bantugan from '../assets/live/bantugan.webp';
import handyong from '../assets/live/handyong.webp';
import tambuli from '../assets/live/tambuli.webp';
import naimas from '../assets/live/naimas.webp';
import sikatuna from '../assets/live/sikatuna.webp';
import kalangitan from '../assets/live/kalangitan.webp';
import palaris from '../assets/live/palaris.webp';
import tuwaang from '../assets/live/tuwaang.webp';
import agyu from '../assets/live/agyu.webp';
import kuyag from '../assets/live/kuyag.webp';
import type { BackSpec, FigureSpec, SceneSpec } from './stage';

/** `Fest` is the same woman in her festival clothes. The first four are cut out by the same mask. */
type Person = HeroId | ConsortId | `${ConsortId}Fest` | 'sikatunaAlt' | 'kalangitanAlt' | 'palarisAlt' | 'tuwaangAlt' | 'agyuAlt' | 'kuyagAlt' | 'bernardoAlt' | 'sulaymanAlt' | 'lamangAlt' | 'humadapnonAlt' | 'salihahAlt' | 'nurjanaAlt' | 'humabonAlt' | 'diegoAlt' | 'dagohoyAlt' | 'sumuroyAlt' | 'salamatAlt' | 'lakandulaAlt' | 'handyongAlt' | 'lagudAlt' | 'agumAlt' | 'tarayAlt' | 'anwarAlt' | 'naimasAlt' | 'bagwisAlt' | 'lapuLapuAlt' | 'marikitAlt' | 'habagatAlt' | 'gabrielaAlt' | 'labawAlt' | 'bantuganAlt' | 'tambuliAlt' | 'urdujaAlt' | 'kudaratAlt' | 'aliguyonAlt' | 'alonAlt' | 'baha' | 'unos' | 'ulop' | 'alipato' | 'kintab' | 'dagundong' | 'sakim' | 'silim' | 'laho' | 'tuklaw' | 'heir1' | 'heir2' | 'heir3' | 'guest1' | 'guest2' | 'guest3' | GiantId;
const MAP: Readonly<Record<Person, string>> = { ulop, marilag, marilagFest, luningning, luningningFest, sikatunaAlt, kalangitanAlt, palarisAlt, tuwaangAlt, agyuAlt, kuyagAlt, sikatuna, kalangitan, palaris, tuwaang, agyu, kuyag, bernardoAlt, sulaymanAlt, lamangAlt, humadapnonAlt, salihahAlt, nurjanaAlt, humabonAlt, diegoAlt, dagohoyAlt, sumuroyAlt, salamatAlt, lakandulaAlt, handyongAlt, lagudAlt, agumAlt, tarayAlt, anwarAlt, naimasAlt, unos, alipato, kintab, dagundong, sakim, bantuganAlt, tambuliAlt, urdujaAlt, kudaratAlt, aliguyonAlt, alonAlt, sumuroy, salamat, bantugan, handyong, tambuli, naimas, dagohoy, urduja, aliguyon, nurjana, taray, anwar, bagwisAlt, lapuLapuAlt, marikitAlt, habagatAlt, gabrielaAlt, labawAlt, heir1, heir2, heir3, guest1, guest2, guest3, buwaya, pugita, baboy, humabon, diego, lamang, humadapnon, labaw, bernardo, agum, alon, bagwis, baha, gabriela, habagat, hiyas, kudarat, lagud, laho, lakandula, lapuLapu, ligaya, marikit, mayumi, salihah, silim, sinag, sulayman, tuklaw, hiyasFest: hiyas, ligayaFest: ligaya, mayumiFest: mayumi, sinagFest: sinag, himig, himigFest, sidlak, sidlakFest };
const isPerson = (x: string | undefined): x is Person => x !== undefined && Object.hasOwn(MAP, x);
const GIANTS: Readonly<Record<GiantId, string>> = { buwaya: dBuwaya, pugita: dPugita, baboy: dBaboy };
const isGiant = (x: string): x is GiantId => Object.hasOwn(GIANTS, x);
/** A still cut-out of a person, seen only where living scenes cannot run. */
export const maskOf = (id: Person): string => MAP[id];
export const cutout = (id: Person): string => `<i class="cutout" style="background-image:url('${ART[id]}');--cut:url('${MAP[id]}')"></i>`;
const figure = (id: Person, f: Omit<FigureSpec, 'pic' | 'map'>): FigureSpec => ({ pic: ART[id], map: MAP[id], ...f });
const THRONE: BackSpec = { pic: ART.throneRoom, map: dThrone, relief: 0.09, fire: 1, rays: 0.8, focus: 0.1 };
const LANDS: readonly BackSpec[] = [dRiver, dStrait, dDilim, dDelta, dUnosMap, dAlabMap, dUlopMap].map((map, i) => ({ pic: MAPS[i] ?? MAPS[0], map, relief: 0.03, water: 1, clouds: 0.34 }));
const TOWN: BackSpec = { pic: townArt, map: dTown, shape: 3 / 2, relief: 0.012, water: 1, clouds: 0.26 };
const EVENING: Readonly<Record<string, BackSpec>> = {
  river: { pic: DATE_ART.river, map: dRiverDate, relief: 0.06, water: 1, fire: 0.5, clouds: 0.15 },
  market: { pic: DATE_ART.market, map: dMarketDate, relief: 0.07, fire: 1, rays: 0.3 },
  dance: { pic: DATE_ART.dance, map: dDanceDate, relief: 0.07, fire: 1, clouds: 0.15 },
};
const ROOM: Readonly<Record<string, BackSpec>> = {
  hiyas: { pic: ROOM_ART.hiyas, map: dHiyasRoom, relief: 0.07, water: 0.7, fire: 0.6, rays: 0.6 },
  ligaya: { pic: ROOM_ART.ligaya, map: dLigayaRoom, relief: 0.07, rays: 0.6, clouds: 0.15 },
  mayumi: { pic: ROOM_ART.mayumi, map: dMayumiRoom, relief: 0.07, water: 0.7, rays: 0.6 },
  sinag: { pic: ROOM_ART.sinag, map: dSinagRoom, relief: 0.07, rays: 0.6, clouds: 0.15 },
  himig: { pic: ROOM_ART.himig, map: dHimigRoom, relief: 0.07, fire: 1, clouds: 0.15 },
  sidlak: { pic: ROOM_ART.sidlak, map: dSidlakRoom, relief: 0.07, rays: 0.8, fire: 0.6 },
  marilag: { pic: ROOM_ART.marilag, map: dMarilagRoom, relief: 0.07, rays: 0.6, fire: 0.8 },
  luningning: { pic: ROOM_ART.luningning, map: dLuningningRoom, relief: 0.07, water: 0.7, clouds: 0.15 },
};
type Animal = keyof typeof ANIMAL_ART;
const PETS: Readonly<Record<Animal, string>> = { tiyaga: tiyagaCut, tiyagaYoung: tiyagaYoungCut, tilaok: tilaokCut, tilaokYoung: tilaokYoungCut, mulat: mulatCut, mulatYoung: mulatYoungCut, pilyo: pilyoCut, pilyoYoung: pilyoYoungCut, payapa: payapaCut, payapaYoung: payapaYoungCut, tanaw: tanawCut, tanawYoung: tanawYoungCut };
/** The land behind each animal on its own page; the river where nothing is given. */
const PET_LAND: Readonly<Record<string, number>> = { tilaok: 1, mulat: 2, payapa: 1, tanaw: 3 };
const isAnimal = (x: string | undefined): x is Animal => x !== undefined && Object.hasOwn(PETS, x);
const pet = (id: Animal, f: Omit<FigureSpec, 'pic' | 'map'>): FigureSpec => ({ pic: ANIMAL_ART[id], map: PETS[id], ...f });
const GLOW = { common: [0.16, 0.3, 0.55], rare: [0.42, 0.2, 0.75], epic: [0.95, 0.55, 0.14], love: [0.85, 0.28, 0.42] } as const;

/** What a `data-live` name shows, or null if it means nothing. */
export function sceneOf(name: string, wide: boolean): SceneSpec | null {
  const [kind, a, b, c] = name.split('|');
  if (kind === 'title') return { back: { pic: keyArt, map: dKey, relief: 0.085, fire: 0.8, clouds: 0.12 }, figures: [], dots: [{ kind: 'embers', n: 70 }] };
  if (kind === 'court') {
    const two = isPerson(a) && isPerson(b);
    return {
      back: THRONE, dots: [{ kind: 'embers', n: 46 }, { kind: 'dust', n: 40 }],
      // The chosen successor stands behind the two, in the middle. She stands in front, so that no blade crosses her face.
      figures: [...(isPerson(c) ? [figure(c, { x: 0.5, h: 0.6, foot: 0.3 })] : []), ...(isPerson(a) ? [figure(a, isPerson(c) ? { x: wide ? 0.29 : 0.17, h: 0.63, foot: 0.13 } : { x: two ? (wide ? 0.34 : 0.27) : 0.5, h: 0.7, foot: 0.14 })] : []), ...(isPerson(b) ? [figure(b, isPerson(c) ? { x: wide ? 0.72 : 0.83, h: 0.6, foot: 0.15 } : { x: wide ? 0.68 : 0.75, h: 0.66, foot: 0.17 })] : [])],
    };
  }
  if (kind === 'field' && a === 'storm') return { back: { pic: stormField, map: dStorm, relief: 0.04, water: 1, clouds: 0.6 }, figures: [], dots: [{ kind: 'dust', n: 30 }] };
  if (kind === 'field' && a === 'fire') return { back: { pic: fireField, map: dFire, relief: 0.04, fire: 1, clouds: 0.2 }, figures: [], dots: [{ kind: 'embers', n: 90 }, { kind: 'dust', n: 40 }] };
  if (kind === 'field' && a === 'mist') return { back: { pic: mistField, map: dMist, relief: 0.04, clouds: 1, rays: 0.5 }, figures: [], dots: [{ kind: 'dust', n: 50 }] };
  if (kind === 'field') return { back: { pic: fieldArt, map: dBattle, relief: 0.03, fire: 0.8, water: 0.8, clouds: 0.3 }, figures: [], dots: [{ kind: 'dust', n: 40 }, { kind: 'embers', n: 20 }] };
  // Two commanders face each other: cold light on the player's side, fire on the enemy's.
  if (kind === 'versus' && isPerson(a) && isPerson(b)) return {
    back: b === 'ulop' ? { pic: mistField, map: dMist, relief: 0.05, blur: 0.014, clouds: 1, rays: 0.4, dim: 0.5, aura: [0.12, 0.4, 0.24] } : b === 'alipato' ? { pic: fireField, map: dFire, relief: 0.05, blur: 0.014, fire: 1, rays: 0.3, dim: 0.5, aura: [0.7, 0.2, 0.04] } : b === 'unos' ? { pic: stormField, map: dStorm, relief: 0.05, blur: 0.014, water: 1, clouds: 0.6, dim: 0.42, aura: [0.06, 0.3, 0.42] } : { pic: fieldArt, map: dBattle, relief: 0.05, blur: 0.014, fire: 1, rays: 0.4, dim: 0.42, aura: [0.5, 0.16, 0.06] },
    figures: [figure(b, { x: wide ? 0.66 : 0.69, ...(isGiant(b) ? { h: 0.98, foot: 0.08 } : { h: 0.7, foot: 0.17 }), rim: [1, 0.3, 0.12] }), figure(a, { x: wide ? 0.34 : 0.3, h: 0.66, foot: -0.02, rim: [0.5, 0.75, 1] }), ...(isAnimal(c) ? [pet(c, { x: wide ? 0.5 : 0.8, h: 0.27, foot: wide ? 0.04 : 0.17, rim: [0.5, 0.75, 1] })] : [])],
    dots: [{ kind: 'embers', n: 80 }],
  };
  // The giant beast of a samahan, in its own land.
  if (kind === 'giant' && a && isGiant(a)) return { back: { pic: ART[a], map: GIANTS[a], relief: 0.11, fire: a === 'baboy' ? 0.5 : 0.2, rays: 0.3 }, figures: [], dots: [{ kind: 'embers', n: a === 'baboy' ? 70 : 20 }, { kind: 'dust', n: 40 }] };
  if (kind === 'hall') return { back: { pic: hallArt, map: dHall, relief: 0.08, fire: 0.6, rays: 0.7 }, figures: [], dots: [{ kind: 'dust', n: 50 }] };
  if (kind === 'map') return { back: LANDS[Number(a) - 1] ?? LANDS[0]!, figures: [], dots: [{ kind: 'dust', n: 26 }] };
  if (kind === 'town') return { back: TOWN, figures: [], dots: [{ kind: 'dust', n: 30 }] };
  if (kind === 'tower') return { back: { pic: towerArt, map: dTower, relief: 0.09, fire: 1, clouds: 0.3 }, figures: [], dots: [{ kind: 'embers', n: 80 }] };
  // An evening out: she stands in the light of the place.
  if (kind === 'date' && a && EVENING[a]) return {
    back: EVENING[a], figures: isPerson(b) ? [figure(b, { x: 0.5, h: 0.86, foot: -0.1, rim: a === 'river' ? [0.6, 0.8, 1] : [1, 0.6, 0.3] })] : [],
    dots: a === 'river' ? [{ kind: 'dust', n: 60 }, { kind: 'petals', n: 8 }] : a === 'market' ? [{ kind: 'embers', n: 40 }, { kind: 'dust', n: 40 }] : [{ kind: 'embers', n: 80 }, { kind: 'petals', n: 24 }],
  };
  // A wedding between two kingdoms.
  if (kind === 'wedding' && isPerson(a) && isPerson(b)) return {
    back: { pic: weddingArt, map: dWedding, relief: 0.07, water: 0.7, fire: 0.7, rays: 0.6 }, figures: [figure(b, { x: wide ? 0.64 : 0.71, h: 0.76, foot: -0.03, rim: [1, 0.7, 0.4] }), figure(a, { x: wide ? 0.36 : 0.29, h: 0.76, foot: -0.03, rim: [1, 0.7, 0.4] })],
    dots: [{ kind: 'petals', n: 40 }, { kind: 'dust', n: 40 }],
  };
  // At home, in her own room.
  if (kind === 'room' && a && ROOM[a] && isPerson(b)) return { back: ROOM[a], figures: [figure(b, { x: 0.5, h: 0.92, foot: -0.12, rim: [1, 0.7, 0.4] })], dots: [{ kind: 'dust', n: 50 }] };
  if (kind === 'animal' && isAnimal(a)) return {
    back: { ...LANDS[PET_LAND[a.replace('Young', '')] ?? 0]!, relief: 0.05, blur: 0.01, water: 0, clouds: 0, rays: 0.7, dim: 0.8, aura: a.startsWith('mulat') ? GLOW.common : GLOW.epic },
    figures: [pet(a, { x: 0.5, h: a.endsWith('Young') ? 0.74 : 0.9, foot: 0.1, rim: a.startsWith('mulat') ? [0.6, 0.8, 1] : [1, 0.75, 0.35] })], dots: [{ kind: 'dust', n: 50 }],
  };
  if (kind === 'person' && isPerson(a)) {
    const love = b === 'love';
    const back = love ? THRONE : LANDS[a.length % 5]!;
    return {
      back: { ...back, relief: 0.05, blur: 0.012, water: 0, clouds: 0, rays: 0.5, dim: 0.62, aura: GLOW[b as keyof typeof GLOW] ?? GLOW.common },
      figures: [figure(a, { x: 0.5, h: 1.06, foot: -0.09, rim: love ? [1, 0.55, 0.6] : b === 'epic' ? [1, 0.75, 0.3] : [1, 0.68, 0.38] })],
      dots: love ? [{ kind: 'petals', n: 26 }, { kind: 'dust', n: 30 }] : [{ kind: 'embers', n: b === 'epic' ? 70 : 34 }],
    };
  }
  return null;
}
