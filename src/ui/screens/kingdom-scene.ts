import type { GameBuildingId, KingdomView } from '../../application';
import { BLD, clock } from '../text';

/** Scene is drawn on a 390 x 600 field; x/y mark the ground centre of each building. */
const PLACE: Record<GameBuildingId, readonly [x: number, y: number]> = {
  bahayHari: [195, 150], minahan: [66, 172], pantalan: [326, 190], bulwagan: [195, 278], palayan: [66, 300],
  kahuyan: [326, 312], tahanan: [195, 398], kamalig: [66, 428], pandayan: [326, 434], sanayan: [195, 524],
};
const hut = (w: number, wall = '#a8783a'): string => `<path d="M${-w + 4} 0V12M${w - 4} 0V12M0 0V13" stroke="#5a3a1a" stroke-width="3"/>
  <path d="M${-w} 0H${w}V-16H${-w}Z" fill="${wall}"/><path d="M${w} 0l8-4V-20l-8 4Z" fill="#7a5226"/>
  <path d="M${-w - 7} -13L0 -40L${w + 7} -13Z" fill="url(#k-roof)"/><path d="M0 -40L${w + 7} -13l8-4L8 -44Z" fill="#8a5c18"/>
  <path d="M${-w + 3} -18L0 -36M${w - 3} -18L0 -36" stroke="#8a5c18" stroke-width="1"/><rect x="-6" y="-12" width="12" height="12" fill="#2a1a0a"/>`;
const tree = (x: number, y: number, s = 1): string =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-16" stroke="#5a3a1a" stroke-width="4"/><circle cy="-26" r="13" fill="#2c6b38"/><circle cx="-8" cy="-20" r="9" fill="#357a42"/><circle cx="7" cy="-31" r="8" fill="#4a9455"/></g>`;
const palm = (x: number, y: number, s = 1): string =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q4 -20 -2 -40" stroke="#6b4a2a" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#2f7a3a"><path d="M-2 -40Q-22 -48 -34 -34Q-16 -42 -2 -40Z"/><path d="M-2 -40Q18 -52 34 -38Q16 -42 -2 -40Z"/><path d="M-2 -40Q-12 -58 -26 -56Q-10 -50 -2 -40Z"/><path d="M-2 -40Q10 -60 24 -58Q8 -50 -2 -40Z"/></g></g>`;
const flag = (x: number, y: number, c: string): string =>
  `<path d="M${x} ${y}V${y - 34}" stroke="#5a3a1a" stroke-width="2.500"/><path class="flag" d="M${x} ${y - 34}h17l-5 6 5 6h-17z" fill="${c}"/>`;

const ART: Record<GameBuildingId, string> = {
  bahayHari: `<g transform="scale(.95)"><path d="M-46 0V14M46 0V14M-16 0V14M16 0V14" stroke="#5a3a1a" stroke-width="4"/><path d="M-54 0H54V-26H-54Z" fill="#b8843c"/><path d="M54 0l15-7V-32l-15 6Z" fill="#8a5c26"/><g fill="#2a1a0a"><path d="M-38 0V-18h14V0ZM-7 0V-18H7V0ZM24 0V-18h14V0Z"/></g><path d="M-66 -22L0 -68L66 -22Z" fill="url(#k-roof)"/><path d="M-46 -40L0 -86L46 -40L36 -40L0 -72L-36 -40Z" fill="#f0c65a" stroke="#8a5c18" stroke-width="1.500"/><path d="M0 -86L46 -40l12-6L12 -92Z" fill="#8a5c18"/><path d="M-6 -90L0 -102L6 -90" stroke="#f6d98a" stroke-width="3" fill="none"/>${flag(-60, -20, '#2a63a8')}</g>`,
  palayan: `<g stroke="#6f8f34" stroke-width="1.500"><path d="M-46 -2L0 -16L46 -2L0 14Z" fill="#a8d05a"/><path d="M-34 -16L4 -28L40 -17L0 -6Z" fill="#8fbf48"/><path d="M-22 -28L6 -37L32 -29L4 -20Z" fill="#b9da6c"/></g><path d="M-26 -1l6 -5M-12 3l6 -5M4 6l6 -5M18 1l6 -5M-14 -16l5 -4M4 -13l5 -4M18 -17l5 -4M-4 -28l4 -4M10 -28l4 -4" stroke="#f0d060" stroke-width="2.500" stroke-linecap="round"/>`,
  kahuyan: `${tree(-24, 0, 1.05)}${tree(22, -4, 1.1)}${tree(0, -8, 1.3)}<g stroke="#5a3a1a"><rect x="-22" y="0" width="40" height="8" rx="4" fill="#9a6a3a"/><rect x="-14" y="-7" width="36" height="8" rx="4" fill="#ad7a45"/></g><circle cx="18" cy="4" r="3" fill="#e0b57c"/>`,
  minahan: `<path d="M-46 10L-26 -30L-6 -46L20 -34L46 10Z" fill="#7d7468"/><path d="M-6 -46L20 -34L46 10H20L4 -14Z" fill="#5e574e"/><path d="M-15 10V-10Q0 -26 15 -10V10Z" fill="#1c140e"/><path d="M-16 10V-11H16V10M-19 -11H19" stroke="#8a5c26" stroke-width="4" fill="none"/><path d="M-36 10l5 -9 9 1 4 8ZM22 10l4 -8 9 0 5 8Z" fill="#a9b6cc"/>`,
  pandayan: `${hut(24, '#8a5a3a')}<circle cy="-4" r="9" fill="#ff9a3a" opacity=".75"/><circle cy="-4" r="4.500" fill="#ffe08a"/><g class="smoke" fill="#e8e4dc" opacity=".7"><circle cx="13" cy="-46" r="5"/><circle cx="19" cy="-56" r="7"/></g><path d="M28 12h14l-3 -5h4v-4H27v4h4Z" fill="#59606e"/>`,
  pantalan: `<path d="M-46 4Q0 -12 46 4V20H-46Z" fill="#3b9bb8"/><path d="M-40 -4H12V4H-40Z" fill="#9a6a3a"/><path d="M-36 4V16M-20 4V16M-4 4V16M9 4V16" stroke="#5a3a1a" stroke-width="3"/><g transform="translate(-22 -3) scale(.62)">${hut(20)}</g><g class="boat"><path d="M4 8Q24 22 46 6L40 16Q24 22 10 16Z" fill="#7a4a22"/><path d="M25 12V-34" stroke="#5a3a1a" stroke-width="2.500"/><path d="M27 -32L45 0H27Z" fill="#f3ead2"/><path d="M23 -26L9 0H23Z" fill="#c23a2e"/></g>`,
  kamalig: `<path d="M-20 -8V12M20 -8V12M-7 -8V13M7 -8V13" stroke="#5a3a1a" stroke-width="4"/><path d="M-26 -8H26L20 -34H-20Z" fill="#b98a48"/><path d="M-24 -16H24M-22 -25H22" stroke="#8a5c26" stroke-width="1.500"/><path d="M-30 -31L0 -58L30 -31Z" fill="url(#k-roof)"/><path d="M0 -58L30 -31l8 -4L8 -62Z" fill="#8a5c18"/><rect x="-6" y="-24" width="12" height="16" fill="#2a1a0a"/><path d="M26 12q-2 -14 8 -14t8 14Z" fill="#e0c488"/>`,
  tahanan: `<g transform="translate(-24 -8) scale(.72)">${hut(20)}</g><g transform="translate(24 -10) scale(.72)">${hut(20, '#b98a48')}</g><g transform="translate(0 6) scale(.85)">${hut(22)}</g>`,
  sanayan: `${hut(26)}${flag(-36, 10, '#c23a2e')}<g stroke="#5a3a1a" stroke-width="2.500"><path d="M42 12V-8"/><circle cx="42" cy="-14" r="8" fill="#f3ead2"/><circle cx="42" cy="-14" r="3.500" fill="#c23a2e" stroke="none"/></g>`,
  bulwagan: `<path d="M-38 10V-14M-19 10V-14M0 10V-14M19 10V-14M38 10V-14" stroke="#6b4522" stroke-width="5"/><path d="M-46 14H46V8H-46Z" fill="#a8783a"/><path d="M-54 -12L-26 -42H26L54 -12Z" fill="url(#k-roof)"/><path d="M-26 -42L0 -56L26 -42Z" fill="#f0c65a"/><path d="M-40 -18H40M-32 -28H32" stroke="#8a5c18" stroke-width="1.200"/>`,
};

const BACKDROP = `<defs><linearGradient id="k-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f98d8"/><stop offset="1" stop-color="#f1e3b8"/></linearGradient>
  <linearGradient id="k-land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cae58"/><stop offset="1" stop-color="#3c7a43"/></linearGradient>
  <linearGradient id="k-roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6bd55"/><stop offset="1" stop-color="#a8761f"/></linearGradient></defs>
  <rect width="390" height="600" fill="url(#k-land)"/><rect width="390" height="130" fill="url(#k-sky)"/><circle cx="312" cy="38" r="19" fill="#fff6d0"/>
  <path d="M0 104L62 46L116 92L188 28L262 94L322 58L390 100V136H0Z" fill="#4f8f78"/><path d="M188 28L172 58L192 52L206 72L262 94Z" fill="#35705d"/>
  <path d="M0 116Q100 96 200 112T390 108V140H0Z" fill="#7cae58"/>
  <path d="M390 128Q300 138 268 184Q250 226 300 240Q350 250 390 236Z" fill="#3b9bb8"/><path d="M296 168Q340 150 390 152M288 206Q336 214 390 204" stroke="#c5eef5" stroke-width="2" fill="none" opacity=".7"/>
  <g stroke="#d9bd83" stroke-linecap="round" fill="none" opacity=".9"><path d="M195 170V540" stroke-width="20"/><path d="M195 226Q120 214 76 196M195 226Q250 220 284 208M195 340Q130 340 84 322M195 340Q260 344 312 330M195 460Q130 462 84 448M195 460Q260 464 312 452" stroke-width="12"/></g>
  ${palm(20, 236)}${palm(372, 392, 0.9)}${palm(16, 520, 1.1)}${palm(374, 540, 1.1)}${tree(120, 360, 0.6)}${tree(268, 366, 0.6)}${tree(116, 560, 0.8)}${tree(276, 566, 0.8)}`;

export function kingdomScene(v: KingdomView): string {
  const drawn = v.buildings.map((b) => {
    const [x, y] = PLACE[b.id];
    const art = b.level > 0
      ? `<ellipse cy="12" rx="50" ry="9" fill="#1d3a20" opacity=".28"/>${ART[b.id]}`
      : '<path d="M-40 0L0 -14L40 0L0 16Z" fill="#d9bd83" stroke="#8a6a3a" stroke-width="2" stroke-dasharray="6 5"/>';
    return `<g transform="translate(${x} ${y})"${b.secondsLeft !== null ? ' class="working"' : ''}>${art}</g>`;
  }).join('');
  const hits = v.buildings.map((b) => {
    const [x, y] = PLACE[b.id];
    const [name, gloss] = BLD[b.id];
    const can = b.next && !b.next.refusal;
    const state = b.secondsLeft !== null ? `<em>${clock(b.secondsLeft)}</em>` : b.level > 0 ? `<em>${b.level}</em>` : '<em>+</em>';
    const spoken = b.secondsLeft !== null ? 'being built' : b.level > 0 ? `level ${b.level}` : 'not built';
    return `<button type="button" class="plot${can ? ' can' : ''}${b.secondsLeft !== null ? ' busy' : ''}${b.level === 0 ? ' ghost' : ''}" data-act="building:${b.id}"
      style="left:${(x / 3.9).toFixed(2)}%;top:${((y + 26) / 6).toFixed(2)}%" aria-label="${name}, ${gloss}, ${spoken}${can ? ', ready to improve' : ''}"><span>${name}${state}</span></button>`;
  }).join('');
  return `<div class="scene" data-key="scene"><svg viewBox="0 0 390 600" aria-hidden="true">${BACKDROP}${drawn}</svg>${hits}</div>`;
}
