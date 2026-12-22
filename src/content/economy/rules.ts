import type { EconomyRules } from './types';

export const ECONOMY_RULES: EconomyRules = {
  stepMs: 5 * 60 * 1000, // Decision 14 §13.1 A
  baseProductionPerHour: { palay: 90, kahoy: 70, bakal: 40, ginto: 30, dangal: 2 }, // SYS §6
  levelGrowth: 1.18, // SYS §6
  maxBonus: 1.0, // SYS §6: bonuses additive, total capped at +100%
  tahananTaxPerPop: 0.08, // SYS §6/§7
  storageBase: 1500, // SYS §4
  kamaligBonusBase: 1000,
  kamaligGrowth: 1.35,
  dangalCapBase: 300,
  dangalCapPerBulwaganLevel: 50,
  offlineCapBaseHours: 8, // SYS §4 / Decision 12 §13.1
  offlineCapHoursPerKamaligLevel: 0.5,
  hariHousingBase: 40, // SYS §7
  hariHousingPerLevel: 10,
  tahananHousingBase: 80,
  tahananHousingGrowth: 1.22,
  foodPerPopPerHour: 0.2,
  foodPerTroopPerHour: 0.25,
  growthRatePerHour: 0.03,
  growthMinPerHour: 1,
  starvationDeclinePerHour: 0.95, // Decision 14 §13.1 C
  populationFloor: 50,
  starvationCombatModifier: 0.9, // Decision 14 §13.1 E (single modifier)
  epsilon: 1e-6, // Decision 14A §6 recommendation (float-flicker guard)
  start: {
    resources: { palay: 500, kahoy: 300, bakal: 100, ginto: 200, dangal: 20 }, // SYS §4
    population: 100,
    // SYS §5 starting state; all other buildings unbuilt (level 0)
    buildings: {
      bahayHari: 1, palayan: 1, kahuyan: 1, tahanan: 1,
      minahan: 0, pantalan: 0, bulwagan: 0, kamalig: 0,
    },
  },
};
