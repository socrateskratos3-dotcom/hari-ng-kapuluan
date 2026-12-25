import { FEAT_RULES } from './feats';
import { SHOP_RULES } from './shop';
import { STORE_RULES } from './store';
import { RULER_RULES } from './ruler';
import { FINALE } from './finale';
import { BATTLE_RULES } from '../battle/rules';
import { CONSORT_RULES } from '../court/consorts';
import { MAIL_RULES } from '../court/mail';
import { ISLE_RULES } from './isles';
import { COMPANION_RULES } from './companions';
import { OUTFIT_RULES } from '../heroes/outfits';
import { WEAPON_RULES } from '../heroes/weapons';
import { VISIT_RULES } from '../court/visits';
import { FAMILY_RULES } from '../court/family';
import { HEIR_RULES } from '../court/heirs';
import { SAMAHAN_RULES } from './samahan';
import { WAR_RULES } from './war';
import { CONTEST_RULES } from './contest';
import { TRADITION_RULES } from './tradition';
import { HABAGAT_RULES } from './habagat';
import { MARRIAGE_RULES } from '../court/marriage';
import { HEIR_DEEDS } from '../court/heir-deeds';
import { COURT_RULES } from '../court/petitions';
import { ECONOMY_RULES } from '../economy/rules';
import { HERO_RULES } from '../heroes/roster';
import { CHALLENGE_RULES } from './challenges';
import { FESTIVAL_RULES } from './festival';
import { GEAR_RULES } from './gear';
import { MISSION_RULES } from './missions';
import { SEA_RULES } from './sea';
import { STORY_CHOICES } from './story';
import { DIPLOMACY_RULES, TRADE_RULES } from './diplomacy';
import type { GameRules } from './types';

const b = (unlockKL: number, palay: number, kahoy: number, bakal: number, ginto: number) =>
  ({ unlockKL, baseCostL2: { palay, kahoy, bakal, ginto }, costGrowth: 1.45, t0Minutes: 2 });

export const GAME_RULES: GameRules = {
  economy: ECONOMY_RULES,
  battle: BATTLE_RULES,
  court: COURT_RULES,
  heroes: HERO_RULES,
  consorts: CONSORT_RULES,
  family: FAMILY_RULES, visits: VISIT_RULES, mail: MAIL_RULES, weapons: WEAPON_RULES, outfits: OUTFIT_RULES, companions: COMPANION_RULES, isles: ISLE_RULES,
  heirs: HEIR_RULES, deeds: HEIR_DEEDS, marriage: MARRIAGE_RULES, samahan: SAMAHAN_RULES, war: WAR_RULES, contest: CONTEST_RULES, tradition: TRADITION_RULES, habagat: HABAGAT_RULES,
  buildings: { // SYS §5; Bahay-Hari SYS §2
    bahayHari: { unlockKL: 1, baseCostL2: { kahoy: 150, bakal: 30, ginto: 100 }, costGrowth: 1.6, t0Minutes: 5 },
    palayan: b(1, 0, 100, 0, 40),
    kahuyan: b(1, 80, 50, 0, 40),
    minahan: b(2, 0, 120, 0, 60),
    pandayan: b(2, 0, 120, 40, 80),
    pantalan: b(3, 0, 160, 20, 100),
    kamalig: b(1, 0, 100, 0, 40),
    tahanan: b(1, 120, 100, 0, 40),
    sanayan: b(1, 0, 120, 30, 60),
    bulwagan: b(2, 0, 100, 0, 150),
  },
  maxBuildingLevel: 10,
  buildCostFactorL1: 0.6,
  buildTimeFactorL1: 0.5,
  timeGrowth: 1.9,
  cancelRefund: 0.8,
  hariUpgradeOtherBuildings: 2, // SYS §2: ≥ 2 other buildings at level ≥ L−1
  founderSalvageBakal: 150, // SYS §4
  firstMuster: { bantay: 40, talim: 40 }, // SYS §5, UI §22 step 5
  troops: { // SYS §14, Tier 1
    bantay: { cost: { palay: 6, kahoy: 3, bakal: 2 }, secondsPerUnit: 6, requires: { building: 'sanayan', level: 1 } },
    talim: { cost: { palay: 6, bakal: 3, ginto: 1 }, secondsPerUnit: 8, requires: { building: 'sanayan', level: 1 } },
    mamamana: { cost: { palay: 5, kahoy: 4, bakal: 1 }, secondsPerUnit: 7, requires: { building: 'sanayan', level: 1 } },
    sagwan: { cost: { palay: 6, kahoy: 5, bakal: 1, ginto: 2 }, secondsPerUnit: 10, requires: { building: 'pantalan', level: 1 } },
  },
  ranks: { 1: { stats: 1, cost: 1, time: 1, sanayan: 1 }, 2: { stats: 1.6, cost: 2, time: 1.5, sanayan: 4 }, 3: { stats: 2.5, cost: 3.5, time: 2, sanayan: 7 } }, // SYS §14
  trainingSpeedPerLevel: 0.04,
  armyCap: { base: 150, perPamumuno: 5, perSanayanLevel: 50 }, // SYS §15
  squadsKL: [1, 1, 3, 5], // PROVISIONAL - NOT CANON
  formationUnlockKL: { hanay: 1, pader: 1, sibat: 2 },
  woundedRecoveryMs: 20 * 60 * 1000,
  rewards: { // SYS §17 first clear
    ginto: [80, 30], palayKahoy: [60, 25], aralBase: 2, aralStageDivisor: 3, panawagan: 1, bossPanawagan: 10, panawaganCap: 999,
  },
  heroXp: { curve: [40, 1.5], maxLevel: 50, levelsPerKL: 5, aralSmall: 100, aralMedium: 500, aralLarge: 2500, firstClear: [50, 20] }, // SYS §10
  repeat: { perDay: 10, bankMax: 20, resetHour: 4, resources: 0.4, heroXp: 0.25 }, // SYS §17, §27
  startPanawagan: 3, // SYS §4
  heroStars: { cost: [10, 20, 40, 80], bonus: 0.1 }, // SYS §9, §10
  missions: MISSION_RULES,
  ruler: RULER_RULES, feats: FEAT_RULES, shop: SHOP_RULES, store: STORE_RULES,
  challenges: CHALLENGE_RULES,
  festival: FESTIVAL_RULES,
  gear: GEAR_RULES,
  sea: SEA_RULES,
  story: STORY_CHOICES,
  finale: FINALE,
  diplomacy: DIPLOMACY_RULES,
  trade: TRADE_RULES,
  summon: { rates: { karaniwan: 0.6, bihira: 0.28, dakila: 0.1, alamat: 0.02 }, dakilaPity: 20, alamatPity: 80, choiceAfter: 120, duplicateFragments: 10, maxAtOnce: 10 }, // SYS §8
};
