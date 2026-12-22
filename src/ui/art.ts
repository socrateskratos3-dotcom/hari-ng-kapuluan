import bagwis from './assets/art/bagwis.webp';
import habagat from './assets/art/habagat.webp';
import hiyas from './assets/art/hiyas.webp';
import lapuLapu from './assets/art/lapu-lapu.webp';
import marikit from './assets/art/marikit.webp';
import throneRoom from './assets/art/throne-room.webp';

export const ART = { bagwis, habagat, hiyas, lapuLapu, marikit, throneRoom } as const;
/** A painted portrait, cropped by CSS around the face. `alt` is empty where the name is written beside it. */
export const painting = (id: keyof typeof ART, cls = '', alt = ''): string => `<img class="paint ${cls}" src="${ART[id]}" alt="${alt}" decoding="async">`;
