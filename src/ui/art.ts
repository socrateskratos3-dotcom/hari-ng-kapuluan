import type { CompanionId, IsleId, LookId, PackId } from '../application';
import keyArt from './assets/art/key.webp';
import tuklaw from './assets/art/tuklaw.webp';
import unos from './assets/art/unos.webp';
import unosMap from './assets/art/unos-map.webp';
import stormField from './assets/art/battlefield-storm.webp';
import shoreArt from './assets/art/shore.webp';
import raftsArt from './assets/art/rafts.webp';
import alipato from './assets/art/alipato.webp';
import ulop from './assets/art/ulop.webp';
import ulopMap from './assets/art/ulop-map.webp';
import mistField from './assets/art/battlefield-mist.webp';
import villageArt from './assets/art/village.webp';
import oldtreeArt from './assets/art/oldtree.webp';
import waysArt from './assets/art/ways.webp';
import marilag from './assets/art/marilag.webp';
import marilagFest from './assets/art/marilag-fest.webp';
import luningning from './assets/art/luningning.webp';
import luningningFest from './assets/art/luningning-fest.webp';
import roomMarilag from './assets/art/room-marilag.webp';
import roomLuningning from './assets/art/room-luningning.webp';
import flagTalaArt from './assets/live/flag-tala.webp';
import flagPawikanArt from './assets/live/flag-pawikan.webp';
import flagLimbasArt from './assets/live/flag-limbas.webp';
import flagHabagatArt from './assets/live/flag-habagat.webp';
import flagArawArt from './assets/live/flag-araw.webp';
import frameArawArt from './assets/live/frame-araw.webp';
import pearlsPouch from './assets/art/pearls-pouch.webp';
import pearlsShell from './assets/art/pearls-shell.webp';
import pearlsChest from './assets/art/pearls-chest.webp';
import pearlsSet from './assets/art/pearls-set.webp';
import alabMap from './assets/art/alab-map.webp';
import fireField from './assets/art/battlefield-fire.webp';
import forgeArt from './assets/art/forge.webp';
import gongArt from './assets/art/gong.webp';
import delta from './assets/art/delta.webp';
import consensus from './assets/art/end-consensus.webp';
import arms from './assets/art/end-arms.webp';
import council from './assets/art/end-council.webp';
import type { GearRarity, GearSlot, GameBuildingId, HeirStage, HeroId } from '../application';
import baha from './assets/art/baha.webp';
import bagwis from './assets/art/bagwis.webp';
import bahayHari from './assets/art/b-bahayHari.webp';
import bulwagan from './assets/art/b-bulwagan.webp';
import kahuyan from './assets/art/b-kahuyan.webp';
import kamalig from './assets/art/b-kamalig.webp';
import minahan from './assets/art/b-minahan.webp';
import palayan from './assets/art/b-palayan.webp';
import neighborSheet from './assets/art/neighbors.webp';
import seaSheetArt from './assets/art/sea.webp';
import gearSheet from './assets/art/gear.webp';
import pandayan from './assets/art/b-pandayan.webp';
import pantalan from './assets/art/b-pantalan.webp';
import sanayan from './assets/art/b-sanayan.webp';
import tahanan from './assets/art/b-tahanan.webp';
import heirFaces from './assets/art/heirs.webp';
import petitionerFaces from './assets/art/petitioners.webp';
import riverArt from './assets/art/river.webp';
import strait from './assets/art/strait.webp';
import laho from './assets/art/laho.webp';
import dilim from './assets/art/dilim.webp';
import silim from './assets/art/silim.webp';
import townArt from './assets/art/town.webp';
import bahayHari2 from './assets/art/b-bahayHari-2.webp';
import bahayHari3 from './assets/art/b-bahayHari-3.webp';
import bulwagan2 from './assets/art/b-bulwagan-2.webp';
import bulwagan3 from './assets/art/b-bulwagan-3.webp';
import kahuyan2 from './assets/art/b-kahuyan-2.webp';
import kahuyan3 from './assets/art/b-kahuyan-3.webp';
import kamalig2 from './assets/art/b-kamalig-2.webp';
import kamalig3 from './assets/art/b-kamalig-3.webp';
import minahan2 from './assets/art/b-minahan-2.webp';
import minahan3 from './assets/art/b-minahan-3.webp';
import palayan2 from './assets/art/b-palayan-2.webp';
import palayan3 from './assets/art/b-palayan-3.webp';
import pandayan2 from './assets/art/b-pandayan-2.webp';
import pandayan3 from './assets/art/b-pandayan-3.webp';
import pantalan2 from './assets/art/b-pantalan-2.webp';
import pantalan3 from './assets/art/b-pantalan-3.webp';
import sanayan2 from './assets/art/b-sanayan-2.webp';
import sanayan3 from './assets/art/b-sanayan-3.webp';
import tahanan2 from './assets/art/b-tahanan-2.webp';
import tahanan3 from './assets/art/b-tahanan-3.webp';
import familyPlace from './assets/art/p-family.webp';
import heroesPlace from './assets/art/p-heroes.webp';
import marketPlace from './assets/art/p-market.webp';
import STALL_ART from './assets/art/p-shop.webp';
import frameKabibeArt from './assets/live/frame-kabibe.webp';
import frameSampaguitaArt from './assets/live/frame-sampaguita.webp';
import frameAlonArt from './assets/live/frame-alon.webp';
import frameAlabArt from './assets/live/frame-alab.webp';
import bannerDagatArt from './assets/live/banner-dagat.webp';
import bannerBulaklakArt from './assets/live/banner-bulaklak.webp';
import bannerBundokArt from './assets/live/banner-bundok.webp';
import bannerAgilaArt from './assets/live/banner-agila.webp';
import decorHardinArt from './assets/live/decor-hardin.webp';
import decorSuloArt from './assets/live/decor-sulo.webp';
import decorBangkaArt from './assets/live/decor-bangka.webp';
import decorArkoArt from './assets/live/decor-arko.webp';
import arenaPlace from './assets/art/p-arena.webp';
import towerPlace from './assets/art/p-tower.webp';
import stewardArt from './assets/art/steward.webp';
import weaponSheet from './assets/art/weapons.webp';
import bernardoAlt from './assets/art/bernardo-alt.webp';
import sulaymanAlt from './assets/art/sulayman-alt.webp';
import lamangAlt from './assets/art/lamang-alt.webp';
import humadapnonAlt from './assets/art/humadapnon-alt.webp';
import salihahAlt from './assets/art/salihah-alt.webp';
import nurjanaAlt from './assets/art/nurjana-alt.webp';
import humabonAlt from './assets/art/humabon-alt.webp';
import diegoAlt from './assets/art/diego-alt.webp';
import dagohoyAlt from './assets/art/dagohoy-alt.webp';
import sumuroyAlt from './assets/art/sumuroy-alt.webp';
import salamatAlt from './assets/art/salamat-alt.webp';
import lakandulaAlt from './assets/art/lakandula-alt.webp';
import handyongAlt from './assets/art/handyong-alt.webp';
import lagudAlt from './assets/art/lagud-alt.webp';
import agumAlt from './assets/art/agum-alt.webp';
import tarayAlt from './assets/art/taray-alt.webp';
import anwarAlt from './assets/art/anwar-alt.webp';
import naimasAlt from './assets/art/naimas-alt.webp';
import sikatunaAlt from './assets/art/sikatuna-alt.webp';
import kalangitanAlt from './assets/art/kalangitan-alt.webp';
import palarisAlt from './assets/art/palaris-alt.webp';
import tuwaangAlt from './assets/art/tuwaang-alt.webp';
import agyuAlt from './assets/art/agyu-alt.webp';
import kuyagAlt from './assets/art/kuyag-alt.webp';
import bagwisAlt from './assets/art/bagwis-alt.webp';
import lapuLapuAlt from './assets/art/lapu-lapu-alt.webp';
import marikitAlt from './assets/art/marikit-alt.webp';
import habagatAlt from './assets/art/habagat-alt.webp';
import gabrielaAlt from './assets/art/gabriela-alt.webp';
import labawAlt from './assets/art/labaw-alt.webp';
import bantuganAlt from './assets/art/bantugan-alt.webp';
import tambuliAlt from './assets/art/tambuli-alt.webp';
import urdujaAlt from './assets/art/urduja-alt.webp';
import kudaratAlt from './assets/art/kudarat-alt.webp';
import aliguyonAlt from './assets/art/aliguyon-alt.webp';
import alonAlt from './assets/art/alon-alt.webp';
import dagohoy from './assets/art/dagohoy.webp';
import urduja from './assets/art/urduja.webp';
import aliguyon from './assets/art/aliguyon.webp';
import nurjana from './assets/art/nurjana.webp';
import taray from './assets/art/taray.webp';
import anwar from './assets/art/anwar.webp';
import sumuroy from './assets/art/sumuroy.webp';
import salamat from './assets/art/salamat.webp';
import bantugan from './assets/art/bantugan.webp';
import handyong from './assets/art/handyong.webp';
import tambuli from './assets/art/tambuli.webp';
import naimas from './assets/art/naimas.webp';
import sikatuna from './assets/art/sikatuna.webp';
import kalangitan from './assets/art/kalangitan.webp';
import palaris from './assets/art/palaris.webp';
import tuwaang from './assets/art/tuwaang.webp';
import agyu from './assets/art/agyu.webp';
import kuyag from './assets/art/kuyag.webp';
import letterArt from './assets/art/letter.webp';
import townsfolkArt from './assets/art/townsfolk.webp';
import walkersArt from './assets/art/walkers.webp';
import battlefield from './assets/art/battlefield.webp';
import fighters from './assets/art/fighters.webp';
import habagat from './assets/art/habagat.webp';
import hiyas from './assets/art/hiyas.webp';
import ligaya from './assets/art/ligaya.webp';
import mayumi from './assets/art/mayumi.webp';
import sinag from './assets/art/sinag.webp';
import hiyasFest from './assets/art/hiyas-fest.webp';
import ligayaFest from './assets/art/ligaya-fest.webp';
import mayumiFest from './assets/art/mayumi-fest.webp';
import himig from './assets/art/himig.webp';
import himigFest from './assets/art/himig-fest.webp';
import sidlak from './assets/art/sidlak.webp';
import sidlakFest from './assets/art/sidlak-fest.webp';
import roomHiyas from './assets/art/room-hiyas.webp';
import roomLigaya from './assets/art/room-ligaya.webp';
import roomMayumi from './assets/art/room-mayumi.webp';
import roomSinag from './assets/art/room-sinag.webp';
import roomHimig from './assets/art/room-himig.webp';
import roomSidlak from './assets/art/room-sidlak.webp';
import buwaya from './assets/art/buwaya.webp';
import pugita from './assets/art/pugita.webp';
import baboy from './assets/art/baboy.webp';
import hallArt from './assets/art/hall.webp';
import animalsPlace from './assets/art/p-animals.webp';
import samahanPlace from './assets/art/p-samahan.webp';
import guest1 from './assets/art/guest1.webp';
import guest2 from './assets/art/guest2.webp';
import guest3 from './assets/art/guest3.webp';
import weddingArt from './assets/art/wedding.webp';
import sinagFest from './assets/art/sinag-fest.webp';
import dateRiver from './assets/art/date-river.webp';
import dateMarket from './assets/art/date-market.webp';
import dateDance from './assets/art/date-dance.webp';
import lapuLapu from './assets/art/lapu-lapu.webp';
import agum from './assets/art/agum.webp';
import salihah from './assets/art/salihah.webp';
import alon from './assets/art/alon.webp';
import gabriela from './assets/art/gabriela.webp';
import kudarat from './assets/art/kudarat.webp';
import lagud from './assets/art/lagud.webp';
import lakandula from './assets/art/lakandula.webp';
import sulayman from './assets/art/sulayman.webp';
import marikit from './assets/art/marikit.webp';
import bantay from './assets/art/bantay.webp';
import mamamana from './assets/art/mamamana.webp';
import sagwan from './assets/art/sagwan.webp';
import talim from './assets/art/talim.webp';
import humabon from './assets/art/humabon.webp';
import diego from './assets/art/diego.webp';
import lamang from './assets/art/lamang.webp';
import humadapnon from './assets/art/humadapnon.webp';
import labaw from './assets/art/labaw.webp';
import bernardo from './assets/art/bernardo.webp';
import tiyaga from './assets/art/tiyaga.webp';
import tiyagaYoung from './assets/art/tiyaga-young.webp';
import mulatYoung from './assets/art/mulat-young.webp';
import tilaok from './assets/art/tilaok.webp';
import tilaokYoung from './assets/art/tilaok-young.webp';
import mulat from './assets/art/mulat.webp';
import pilyo from './assets/art/pilyo.webp';
import pilyoYoung from './assets/art/pilyo-young.webp';
import payapa from './assets/art/payapa.webp';
import payapaYoung from './assets/art/payapa-young.webp';
import tanaw from './assets/art/tanaw.webp';
import tanawYoung from './assets/art/tanaw-young.webp';
import isleAlitaptap from './assets/art/isle-alitaptap.webp';
import isleKulog from './assets/art/isle-kulog.webp';
import isleGumagalaw from './assets/art/isle-gumagalaw.webp';
import kintab from './assets/art/kintab.webp';
import dagundong from './assets/art/dagundong.webp';
import sakim from './assets/art/sakim.webp';
import islesPlace from './assets/art/p-isles.webp';
import heir1 from './assets/art/heir1.webp';
import heir2 from './assets/art/heir2.webp';
import heir3 from './assets/art/heir3.webp';
import roadArt from './assets/art/road.webp';
import throneRoom from './assets/art/throne-room.webp';
import towerArt from './assets/art/tower.webp';
import bannerArt from './assets/art/banner-ani.webp';

export const ART = { ulop, marilag, marilagFest, luningning, luningningFest, sikatunaAlt, kalangitanAlt, palarisAlt, tuwaangAlt, agyuAlt, kuyagAlt, sikatuna, kalangitan, palaris, tuwaang, agyu, kuyag, alipato, bernardoAlt, sulaymanAlt, lamangAlt, humadapnonAlt, salihahAlt, nurjanaAlt, humabonAlt, diegoAlt, dagohoyAlt, sumuroyAlt, salamatAlt, lakandulaAlt, handyongAlt, lagudAlt, agumAlt, tarayAlt, anwarAlt, naimasAlt, unos, kintab, dagundong, sakim, bantuganAlt, tambuliAlt, urdujaAlt, kudaratAlt, aliguyonAlt, alonAlt, sumuroy, salamat, bantugan, handyong, tambuli, naimas, dagohoy, urduja, aliguyon, nurjana, taray, anwar, bagwisAlt, lapuLapuAlt, marikitAlt, habagatAlt, gabrielaAlt, labawAlt, heir1, heir2, heir3, humabon, diego, lamang, humadapnon, labaw, bernardo, mayumi, sinag, hiyasFest, ligayaFest, mayumiFest, sinagFest, buwaya, pugita, baboy, guest1, guest2, guest3, himig, himigFest, sidlak, sidlakFest, tuklaw, consensus, arms, council, laho, agum, salihah, alon, gabriela, kudarat, lagud, lakandula, sulayman, bagwis, baha, habagat, hiyas, lapuLapu, ligaya, marikit, silim, throneRoom } as const;
/** Unknown islands, seen from above. */
export const ISLE_ART: Readonly<Record<IsleId, string>> = { alitaptap: isleAlitaptap, kulog: isleKulog, gumagalaw: isleGumagalaw };
export const isleArt = (id: IsleId): string => ISLE_ART[id];
/** The king's animals, grown and young. */
export const ANIMAL_ART = { tiyaga, tiyagaYoung, tilaok, tilaokYoung, mulat, mulatYoung, pilyo, pilyoYoung, payapa, payapaYoung, tanaw, tanawYoung } as const;
export const animalPicture = (id: CompanionId, grown: boolean): string => ANIMAL_ART[grown ? id : (`${id}Young` as const)];
/** Each woman's own room in the palace. */
export const ROOM_ART = { hiyas: roomHiyas, ligaya: roomLigaya, mayumi: roomMayumi, sinag: roomSinag, himig: roomHimig, sidlak: roomSidlak, marilag: roomMarilag, luningning: roomLuningning } as const;
/** Places for an evening out. */
export const DATE_ART = { river: dateRiver, market: dateMarket, dance: dateDance } as const;
export const TROOP_ART = { bantay, talim, mamamana, sagwan } as const;
/** A painted portrait, cropped by CSS around the face. `alt` is empty where the name is written beside it. */
type Picture = keyof typeof ART;
type Dressed = Extract<Picture, `${string}Alt`> extends `${infer H}Alt` ? H : never;
export const hasSecond = (id: string): id is Dressed => Object.hasOwn(ART, `${id}Alt`);
/** A hero's everyday picture, or the one in the second outfit. */
export const dressPicture = (id: Dressed, second: boolean): string => ART[second ? (`${id}Alt` as const) : id];
/** The player's heroes who wear their second outfit now. Set before each drawing, so that every screen shows the same clothes. */
let wardrobe: ReadonlySet<string> = new Set();
export const dressUp = (ids: readonly string[]): void => { wardrobe = new Set(ids); };
export const outfitOf = <T extends Picture>(id: T): T | `${Dressed}Alt` => (wardrobe.has(id) && hasSecond(id) ? `${id}Alt` : id);
/** `theirs` = the hero of another player, whose clothes are not known here. */
export const painting = (id: Picture, cls = '', alt = '', theirs = false): string => `<img class="paint ${cls}" src="${ART[theirs ? id : outfitOf(id)]}" alt="${alt}" decoding="async">`;

/** Fetches the battle pictures (used by the stylesheet) before the first battle starts. */
export const preloadBattle = (): void => { for (const src of [battlefield, stormField, fireField, mistField, fighters]) new Image().src = src; };

/** The painted map of each chapter. */
export const MAPS = [riverArt, strait, dilim, delta, unosMap, alabMap, ulopMap] as const;
export { seaSheetArt as seaPicture, towerArt, bannerArt, battlefield as fieldArt, stormField, shoreArt, raftsArt, alabMap, fireField, forgeArt, gongArt, mistField, villageArt, oldtreeArt, keyArt, townArt, walkersArt, stewardArt, townsfolkArt, letterArt };
/** Each building as it looks when small, when prosperous and when grand. */
const BUILDING_ART: Record<GameBuildingId, readonly [string, string, string]> = {
  bahayHari: [bahayHari, bahayHari2, bahayHari3],
  bulwagan: [bulwagan, bulwagan2, bulwagan3],
  kahuyan: [kahuyan, kahuyan2, kahuyan3],
  kamalig: [kamalig, kamalig2, kamalig3],
  minahan: [minahan, minahan2, minahan3],
  palayan: [palayan, palayan2, palayan3],
  pandayan: [pandayan, pandayan2, pandayan3],
  pantalan: [pantalan, pantalan2, pantalan3],
  sanayan: [sanayan, sanayan2, sanayan3],
  tahanan: [tahanan, tahanan2, tahanan3],
};
/** Levels 1 to 3, 4 to 6, and 7 up. Looks only. */
export const buildingArt = (id: GameBuildingId, level: number): string => BUILDING_ART[id][level >= 7 ? 2 : level >= 4 ? 1 : 0];
/** What the Perlas shop sells. */
export const LOOK_ART: Readonly<Record<LookId, string>> = {
  frameKabibe: frameKabibeArt, frameSampaguita: frameSampaguitaArt, frameAlon: frameAlonArt, frameAlab: frameAlabArt, bannerDagat: bannerDagatArt, bannerBulaklak: bannerBulaklakArt, bannerBundok: bannerBundokArt, bannerAgila: bannerAgilaArt, decorHardin: decorHardinArt, decorSulo: decorSuloArt, decorBangka: decorBangkaArt, decorArko: decorArkoArt, flagTala: flagTalaArt, flagPawikan: flagPawikanArt, flagLimbas: flagLimbasArt, flagHabagat: flagHabagatArt, flagAraw: flagArawArt, frameAraw: frameArawArt,
};
export { STALL_ART };
export const PACK_ART: Readonly<Record<PackId, string>> = { supot: pearlsPouch, kabibe: pearlsShell, baul: pearlsChest, araw: pearlsSet };
export const PLACE_ART = { family: familyPlace, heroes: heroesPlace, market: marketPlace, arena: arenaPlace, tower: towerPlace, samahan: samahanPlace, animals: animalsPlace, isles: islesPlace } as const;

/** One face from a painted sheet of `cols` x `rows` portraits. Decorative: the name is always written beside it. */
const face = (sheet: string, cols: number, rows: number, col: number, row: number, cls: string): string =>
  `<i class="face ${cls}" aria-hidden="true" style="background-image:url('${sheet}');background-size:${cols * 100}% ${rows * 100}%;background-position:${(col * 100) / (cols - 1)}% ${(row * 100) / (rows - 1)}%"></i>`;
const PETITIONERS = ['famine', 'boat', 'field', 'granary', 'weights', 'toll', 'watch', 'grove', 'smith', 'raider', 'feast', 'chief'] as const;
export type PetitionerId = (typeof PETITIONERS)[number];
export function petitionerFace(id: PetitionerId, cls = ''): string {
  const i = PETITIONERS.indexOf(id);
  return face(petitionerFaces, 3, 4, i % 3, Math.floor(i / 3), `asker ${cls}`);
}
const SLOTS: readonly GearSlot[] = ['sandata', 'panangga', 'kasuotan', 'alahas'];
const GRADES: readonly GearRarity[] = ['karaniwan', 'bihira', 'dakila'];
const OWNERS: readonly HeroId[] = ['bagwis', 'lapuLapu', 'marikit', 'habagat', 'alon', 'lagud', 'salihah', 'agum', 'sulayman', 'lakandula', 'gabriela', 'kudarat', 'humabon', 'diego', 'lamang', 'humadapnon', 'labaw', 'bernardo', 'dagohoy', 'urduja', 'aliguyon', 'nurjana', 'taray', 'anwar', 'sumuroy', 'salamat', 'bantugan', 'handyong', 'tambuli', 'naimas', 'sikatuna', 'kalangitan', 'palaris', 'tuwaang', 'agyu', 'kuyag'];
export const weaponArt = (id: HeroId): string => face(weaponSheet, 6, 6, OWNERS.indexOf(id) % 6, Math.floor(OWNERS.indexOf(id) / 6), 'weapon');
export const gearArt = (slot: GearSlot, rarity: GearRarity): string => face(gearSheet, 4, 3, SLOTS.indexOf(slot), GRADES.indexOf(rarity), 'item');
const SEA = ['coast', 'strait', 'openSea', 'balangay', 'karakoa', 'pier'] as const;
export const seaArt = (id: (typeof SEA)[number], cls: string): string => face(seaSheetArt, 3, 2, SEA.indexOf(id) % 3, Math.floor(SEA.indexOf(id) / 3), `sea ${cls}`);
const LANDS = ['ilaya', 'dagatPulo', 'hagdanan', 'kasultanan', 'amihan', 'market'] as const;
export const neighborArt = (id: (typeof LANDS)[number], cls: string): string => face(neighborSheet, 3, 2, LANDS.indexOf(id) % 3, Math.floor(LANDS.indexOf(id) / 3), `sea ${cls}`);
const AGES: readonly HeirStage[] = ['infant', 'child', 'youth', 'adult'];
/** The nth heir keeps the same looks while growing up. */
export const heirFace = (nth: number, stage: HeirStage, cls = ''): string => face(heirFaces, 4, 3, AGES.indexOf(stage), nth % 3, `heir ${cls}`);
/** The same heir as another ruler's game shows them. */
export const guestPerson = (nth: number): 'guest1' | 'guest2' | 'guest3' => (['guest1', 'guest2', 'guest3'] as const)[nth % 3]!;
export { roadArt, weddingArt, hallArt };
/** The grown heir, painted in full. */
export const heirPerson = (nth: number): 'heir1' | 'heir2' | 'heir3' => (['heir1', 'heir2', 'heir3'] as const)[nth % 3]!;
/** One picture for each founding tradition, and the sails of the Habagat Voyage. */
const WAYS = ['ilaya', 'dagatPulo', 'hagdanan', 'kasultanan', 'amihan', 'voyage'] as const;
export const wayArt = (id: (typeof WAYS)[number], cls = ''): string => face(waysArt, 3, 2, WAYS.indexOf(id) % 3, Math.floor(WAYS.indexOf(id) / 3), `way r${Math.floor(WAYS.indexOf(id) / 3)} ${cls}`);
