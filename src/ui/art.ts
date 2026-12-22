import type { GameBuildingId } from '../application';
import bagwis from './assets/art/bagwis.webp';
import bahayHari from './assets/art/b-bahayHari.webp';
import bulwagan from './assets/art/b-bulwagan.webp';
import kahuyan from './assets/art/b-kahuyan.webp';
import kamalig from './assets/art/b-kamalig.webp';
import minahan from './assets/art/b-minahan.webp';
import palayan from './assets/art/b-palayan.webp';
import pandayan from './assets/art/b-pandayan.webp';
import pantalan from './assets/art/b-pantalan.webp';
import sanayan from './assets/art/b-sanayan.webp';
import tahanan from './assets/art/b-tahanan.webp';
import riverArt from './assets/art/river.webp';
import townArt from './assets/art/town.webp';
import battlefield from './assets/art/battlefield.webp';
import fighters from './assets/art/fighters.webp';
import habagat from './assets/art/habagat.webp';
import hiyas from './assets/art/hiyas.webp';
import lapuLapu from './assets/art/lapu-lapu.webp';
import marikit from './assets/art/marikit.webp';
import bantay from './assets/art/bantay.webp';
import mamamana from './assets/art/mamamana.webp';
import sagwan from './assets/art/sagwan.webp';
import talim from './assets/art/talim.webp';
import throneRoom from './assets/art/throne-room.webp';

export const ART = { bagwis, habagat, hiyas, lapuLapu, marikit, throneRoom } as const;
export const TROOP_ART = { bantay, talim, mamamana, sagwan } as const;
/** A painted portrait, cropped by CSS around the face. `alt` is empty where the name is written beside it. */
export const painting = (id: keyof typeof ART, cls = '', alt = ''): string => `<img class="paint ${cls}" src="${ART[id]}" alt="${alt}" decoding="async">`;

/** Fetches the battle pictures (used by the stylesheet) before the first battle starts. */
export const preloadBattle = (): void => { for (const src of [battlefield, fighters]) new Image().src = src; };

export { riverArt, townArt };
export const BUILDING_ART: Record<GameBuildingId, string> = {
  bahayHari, bulwagan, kahuyan, kamalig, minahan, palayan, pandayan, pantalan, sanayan, tahanan,
};
