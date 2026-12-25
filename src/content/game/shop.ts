// Data definitions only (no logic). Names and words are in ui/shop-text.ts.
/** A frame for the ruler's picture, a banner for the throne room, something for the town, or a flag for every ship. */
export type LookKind = 'frame' | 'banner' | 'decor' | 'flag';
export type LookId =
  | 'frameKabibe' | 'frameSampaguita' | 'frameAlon' | 'frameAlab' | 'frameAraw'
  | 'bannerDagat' | 'bannerBulaklak' | 'bannerBundok' | 'bannerAgila'
  | 'decorHardin' | 'decorSulo' | 'decorBangka' | 'decorArko'
  | 'flagTala' | 'flagPawikan' | 'flagLimbas' | 'flagHabagat' | 'flagAraw';
export interface ShopRules { readonly all: Readonly<Record<LookId, { readonly kind: LookKind; /** Perlas; null = not for Perlas: see `from`. */ readonly price: number | null; /** Where it comes from when it has no price in Perlas. */ readonly from?: 'habagat' | 'araw' }>> }

/**
 * SYS §4: Perlas are for cosmetics. PROVISIONAL - NOT CANON: the goods and the prices. All of them together cost 2,570 Perlas.
 * Nothing here gives strength, time or resources. The two `araw` looks come only with the supporter set (store.ts).
 */
export const SHOP_RULES: ShopRules = {
  all: {
    frameKabibe: { kind: 'frame', price: 120 }, frameSampaguita: { kind: 'frame', price: 150 }, frameAlon: { kind: 'frame', price: 180 }, frameAlab: { kind: 'frame', price: 250 }, frameAraw: { kind: 'frame', price: null, from: 'araw' },
    bannerDagat: { kind: 'banner', price: 100 }, bannerBulaklak: { kind: 'banner', price: 120 }, bannerBundok: { kind: 'banner', price: 150 }, bannerAgila: { kind: 'banner', price: 200 },
    decorHardin: { kind: 'decor', price: 150 }, decorSulo: { kind: 'decor', price: 180 }, decorBangka: { kind: 'decor', price: 250 }, decorArko: { kind: 'decor', price: 300 },
    flagTala: { kind: 'flag', price: 100 }, flagPawikan: { kind: 'flag', price: 140 }, flagLimbas: { kind: 'flag', price: 180 }, flagHabagat: { kind: 'flag', price: null, from: 'habagat' }, flagAraw: { kind: 'flag', price: null, from: 'araw' },
  },
};
