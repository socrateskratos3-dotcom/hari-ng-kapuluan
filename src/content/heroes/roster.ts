// Data definitions only (no logic).
import type { ActiveSkillId, Attributes, CommandSkillId, PassiveSkillId, StrikeKind } from '../battle/types';
import type { GameBuildingId } from '../game/types';

export type HeroId = 'bagwis' | 'lapuLapu' | 'marikit' | 'habagat' | 'alon' | 'lagud' | 'sulayman' | 'lakandula' | 'gabriela' | 'kudarat' | 'salihah' | 'agum' | 'humabon' | 'diego' | 'lamang' | 'humadapnon' | 'labaw' | 'bernardo' | 'dagohoy' | 'urduja' | 'aliguyon' | 'nurjana' | 'taray' | 'anwar' | 'sumuroy' | 'salamat' | 'bantugan' | 'handyong' | 'tambuli' | 'naimas' | 'sikatuna' | 'kalangitan' | 'palaris' | 'tuwaang' | 'agyu' | 'kuyag';
/** What only this hero does. army, saved, might: while leading. voyage: as captain. trade, build: as long as they are with you. */
export type SignatureKind = 'army' | 'saved' | 'might' | 'voyage' | 'trade' | 'build';
export type HeroRarity = 'karaniwan' | 'bihira' | 'dakila' | 'alamat';
export type HeroClass = 'mandirigma' | 'mandaragat' | 'babaylan' | 'panday' | 'pantas';
export interface HeroDef {
  readonly heroClass: HeroClass;
  readonly rarity: HeroRarity;
  /** Joins on the first win of this stage; 0 = from the start; null = only by summoning. */
  readonly joinsAfterStage: number | null;
  /** The special skill in front of one kind of troops. Its level is the active skill's. PROVISIONAL - NOT CANON. */
  readonly strike: StrikeKind;
  /** A share; heroes who can be called have one. */
  readonly signature?: { readonly kind: SignatureKind; readonly value: number };
}
export type SkillSlot = 'active' | 'passive' | 'command';
export type PostBonus = 'palay' | 'kahoy' | 'bakal' | 'ginto' | 'dangal' | 'tahananTax' | 'trainingTime' | 'craftCost';
export interface HeroRules {
  readonly roster: Readonly<Record<HeroId, HeroDef>>;
  /** Leads the army in a new game. */
  readonly firstLeader: HeroId;
  /** Attribute [base, growth per level] for a class's two main attributes and for the other three. */
  readonly attributes: Readonly<Record<HeroDef['rarity'], { readonly primary: readonly [number, number]; readonly secondary: readonly [number, number]; readonly skillScale: number }>>;
  readonly primary: Readonly<Record<HeroClass, readonly (keyof Attributes)[]>>;
  /** Gamot (Babaylan) is missing: the battle rules do not support it yet. */
  readonly active: Readonly<Partial<Record<HeroClass, ActiveSkillId>>>;
  readonly passive: Readonly<Record<HeroClass, PassiveSkillId>>;
  /** Hero level that opens the passive skill. */
  readonly passiveLevel: number;
  /** Only for the leader. Pagpapala waits for a Babaylan hero. */
  readonly command: Readonly<Partial<Record<HeroClass, CommandSkillId>>>;
  readonly commandLevel: number;
  /** Husay Tokens to skill levels 2 to 5. */
  readonly skillCost: readonly number[];
  /** Kingdom Level that opens each seat. */
  readonly seatsKL: readonly number[];
  readonly posts: Readonly<Partial<Record<GameBuildingId, { readonly affinity: HeroClass; readonly bonus: PostBonus }>>>;
  readonly rarityBase: Readonly<Record<HeroDef['rarity'], number>>;
  readonly perLevel: number;
  readonly affinityMult: number;
  readonly otherMult: number;
  readonly maxBonus: number;
  readonly freeMoveEveryMs: number;
  readonly moveDangal: number;
}

export const HERO_RULES: HeroRules = {
  roster: {
    bagwis: { heroClass: 'mandirigma', rarity: 'karaniwan', strike: 'charge', joinsAfterStage: 0 }, // Bible §14 H01
    // PROVISIONAL - NOT CANON: class, rarity and joining.
    lapuLapu: { heroClass: 'mandirigma', rarity: 'bihira', strike: 'guard', joinsAfterStage: 1 },
    marikit: { heroClass: 'pantas', rarity: 'bihira', strike: 'daze', joinsAfterStage: 1 }, // Bible §14 H02, SYS §8
    // Bible §14 H06. PROVISIONAL - NOT CANON: joins after Stage 3 (SYS §8: summons or a Guest Hero, not built yet).
    habagat: { heroClass: 'mandaragat', rarity: 'bihira', strike: 'break', joinsAfterStage: 3 },
    // PROVISIONAL - NOT CANON: every signature.
    alon: { heroClass: 'mandaragat', rarity: 'karaniwan', strike: 'daze', joinsAfterStage: null, signature: { kind: 'voyage', value: 0.05 } }, // Bible §14 H05
    lagud: { heroClass: 'panday', rarity: 'karaniwan', strike: 'guard', joinsAfterStage: null, signature: { kind: 'build', value: 0.02 } }, // Bible §14 H09
    salihah: { heroClass: 'pantas', rarity: 'karaniwan', strike: 'break', joinsAfterStage: null, signature: { kind: 'army', value: 0.03 } }, // Bible §14 H14
    agum: { heroClass: 'mandaragat', rarity: 'karaniwan', strike: 'guard', joinsAfterStage: null, signature: { kind: 'trade', value: 0.02 } }, // Bible §14 H17
    // Decision 24 §2 heroes, approved by the user. PROVISIONAL - NOT CANON: their classes and rarities.
    sulayman: { heroClass: 'mandirigma', rarity: 'bihira', strike: 'guard', joinsAfterStage: null, signature: { kind: 'army', value: 0.05 } },
    lakandula: { heroClass: 'pantas', rarity: 'dakila', strike: 'daze', joinsAfterStage: null, signature: { kind: 'trade', value: 0.04 } },
    gabriela: { heroClass: 'mandirigma', rarity: 'dakila', strike: 'charge', joinsAfterStage: null, signature: { kind: 'might', value: 0.04 } },
    kudarat: { heroClass: 'pantas', rarity: 'alamat', strike: 'break', joinsAfterStage: null, signature: { kind: 'saved', value: 0.25 } },
    humabon: { heroClass: 'pantas', rarity: 'bihira', strike: 'daze', joinsAfterStage: null, signature: { kind: 'trade', value: 0.03 } },
    diego: { heroClass: 'mandirigma', rarity: 'dakila', strike: 'break', joinsAfterStage: null, signature: { kind: 'army', value: 0.08 } },
    lamang: { heroClass: 'mandirigma', rarity: 'bihira', strike: 'charge', joinsAfterStage: null, signature: { kind: 'saved', value: 0.2 } },
    humadapnon: { heroClass: 'mandaragat', rarity: 'dakila', strike: 'charge', joinsAfterStage: null, signature: { kind: 'voyage', value: 0.15 } },
    labaw: { heroClass: 'mandirigma', rarity: 'alamat', strike: 'charge', joinsAfterStage: null, signature: { kind: 'might', value: 0.06 } },
    bernardo: { heroClass: 'panday', rarity: 'dakila', strike: 'guard', joinsAfterStage: null, signature: { kind: 'build', value: 0.06 } },
    // Three more names people know. PROVISIONAL - NOT CANON: their classes and rarities.
    dagohoy: { heroClass: 'mandirigma', rarity: 'dakila', strike: 'guard', joinsAfterStage: null, signature: { kind: 'saved', value: 0.22 } },
    urduja: { heroClass: 'mandaragat', rarity: 'dakila', strike: 'daze', joinsAfterStage: null, signature: { kind: 'might', value: 0.05 } },
    aliguyon: { heroClass: 'mandirigma', rarity: 'bihira', strike: 'charge', joinsAfterStage: null, signature: { kind: 'might', value: 0.03 } },
    nurjana: { heroClass: 'panday', rarity: 'alamat', strike: 'guard', joinsAfterStage: null, signature: { kind: 'build', value: 0.08 } }, // Bible §14 H16
    taray: { heroClass: 'panday', rarity: 'bihira', strike: 'break', joinsAfterStage: null, signature: { kind: 'build', value: 0.04 } }, // Bible §14 H18
    anwar: { heroClass: 'mandaragat', rarity: 'karaniwan', strike: 'charge', joinsAfterStage: null, signature: { kind: 'voyage', value: 0.06 } }, // Bible §14 H15
    // Save v36
    sumuroy: { heroClass: 'mandaragat', rarity: 'dakila', strike: 'break', joinsAfterStage: null, signature: { kind: 'voyage', value: 0.12 } },
    salamat: { heroClass: 'pantas', rarity: 'bihira', strike: 'daze', joinsAfterStage: null, signature: { kind: 'army', value: 0.05 } },
    bantugan: { heroClass: 'mandirigma', rarity: 'alamat', strike: 'charge', joinsAfterStage: null, signature: { kind: 'saved', value: 0.3 } },
    handyong: { heroClass: 'panday', rarity: 'dakila', strike: 'guard', joinsAfterStage: null, signature: { kind: 'army', value: 0.07 } },
    tambuli: { heroClass: 'mandirigma', rarity: 'dakila', strike: 'charge', joinsAfterStage: null, signature: { kind: 'might', value: 0.045 } }, // Bible §14 H07
    naimas: { heroClass: 'pantas', rarity: 'bihira', strike: 'break', joinsAfterStage: null, signature: { kind: 'trade', value: 0.03 } }, // Bible §14 H19
    // Save v39
    sikatuna: { heroClass: 'mandaragat', rarity: 'bihira', strike: 'guard', joinsAfterStage: null, signature: { kind: 'trade', value: 0.03 } },
    kalangitan: { heroClass: 'pantas', rarity: 'dakila', strike: 'daze', joinsAfterStage: null, signature: { kind: 'trade', value: 0.045 } },
    palaris: { heroClass: 'mandirigma', rarity: 'dakila', strike: 'charge', joinsAfterStage: null, signature: { kind: 'army', value: 0.08 } },
    tuwaang: { heroClass: 'mandaragat', rarity: 'alamat', strike: 'break', joinsAfterStage: null, signature: { kind: 'might', value: 0.065 } },
    agyu: { heroClass: 'panday', rarity: 'dakila', strike: 'guard', joinsAfterStage: null, signature: { kind: 'saved', value: 0.25 } },
    kuyag: { heroClass: 'mandirigma', rarity: 'karaniwan', strike: 'guard', joinsAfterStage: null, signature: { kind: 'saved', value: 0.1 } }, // Bible §14 H11
  },
  firstLeader: 'bagwis',
  attributes: { // SYS §9
    karaniwan: { primary: [12, 1], secondary: [8, 0.6], skillScale: 1 },
    bihira: { primary: [16, 1.3], secondary: [10, 0.8], skillScale: 1.1 },
    dakila: { primary: [20, 1.6], secondary: [12, 1], skillScale: 1.2 },
    alamat: { primary: [26, 2], secondary: [15, 1.2], skillScale: 1.35 },
  },
  primary: { // SYS §9
    mandirigma: ['lakas', 'liksi'], mandaragat: ['liksi', 'pamumuno'], babaylan: ['talino', 'tatag'], panday: ['lakas', 'tatag'], pantas: ['talino', 'pamumuno'],
  },
  active: { mandirigma: 'sugod', mandaragat: 'daluyong', panday: 'hasik', pantas: 'tuso' }, // SYS §11
  passive: { mandirigma: 'tapang', mandaragat: 'bihasa', babaylan: 'panalangin', panday: 'matibay', pantas: 'mapanuri' }, passiveLevel: 10, // SYS §11
  command: { mandirigma: 'pangunguna', mandaragat: 'hangin', panday: 'armas', pantas: 'estratehiya' }, commandLevel: 20, skillCost: [5, 10, 20, 40], // SYS §11
  seatsKL: [2, 5, 8], // SYS §13
  // SYS §13. Left out: Kamalig (storage bonus). Tahanan improves the tax only.
  posts: {
    palayan: { affinity: 'babaylan', bonus: 'palay' },
    tahanan: { affinity: 'babaylan', bonus: 'tahananTax' },
    kahuyan: { affinity: 'mandaragat', bonus: 'kahoy' },
    pantalan: { affinity: 'mandaragat', bonus: 'ginto' },
    minahan: { affinity: 'panday', bonus: 'bakal' },
    pandayan: { affinity: 'panday', bonus: 'craftCost' },
    sanayan: { affinity: 'mandirigma', bonus: 'trainingTime' },
    bulwagan: { affinity: 'pantas', bonus: 'dangal' },
  },
  rarityBase: { karaniwan: 0.03, bihira: 0.05, dakila: 0.08, alamat: 0.12 }, // SYS §9
  perLevel: 0.0005, affinityMult: 1.5, otherMult: 0.5, maxBonus: 0.3, // SYS §13
  freeMoveEveryMs: 24 * 3_600_000, moveDangal: 20, // SYS §13
};
