import sheet from '../assets/live/icons.webp';

const NAMES = ['judge', 'army', 'chest', 'trade', 'boat', 'sash', 'gear', 'horn', 'palay', 'kahoy', 'bakal', 'ginto', 'dangal', '', 'house', '', 'court', 'hero', 'flower', 'map', 'gong', 'swords', 'cup', 'star', 'lock'] as const;
export type GameIcon = Exclude<(typeof NAMES)[number], ''>;
/** A painted icon from the sheet of 5 x 5. Decorative: a name is always written or spoken beside it. */
export const gameIcon = (id: GameIcon, size: number, cls = ''): string => {
  const i = NAMES.indexOf(id);
  return `<i class="gi ${cls}" aria-hidden="true" style="width:${size}px;height:${size}px;background-image:url('${sheet}');background-position:${(i % 5) * 25}% ${Math.floor(i / 5) * 25}%"></i>`;
};
