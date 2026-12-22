// Data definitions only (no logic). Values: SYSTEMS_SPECIFICATION §4, §5, §6, §7 and Decision 14 §13.
export type ResourceId = 'palay' | 'kahoy' | 'bakal' | 'ginto' | 'dangal';
export type BuildingId =
  | 'bahayHari' | 'palayan' | 'kahuyan' | 'minahan'
  | 'pantalan' | 'bulwagan' | 'tahanan' | 'kamalig';

export interface EconomyRules {
  readonly stepMs: number;
  readonly baseProductionPerHour: Readonly<Record<ResourceId, number>>;
  readonly levelGrowth: number;
  readonly maxBonus: number;
  readonly tahananTaxPerPop: number;
  readonly storageBase: number;
  readonly kamaligBonusBase: number;
  readonly kamaligGrowth: number;
  readonly dangalCapBase: number;
  readonly dangalCapPerBulwaganLevel: number;
  readonly offlineCapBaseHours: number;
  readonly offlineCapHoursPerKamaligLevel: number;
  readonly hariHousingBase: number;
  readonly hariHousingPerLevel: number;
  readonly tahananHousingBase: number;
  readonly tahananHousingGrowth: number;
  readonly foodPerPopPerHour: number;
  readonly foodPerTroopPerHour: number;
  readonly growthRatePerHour: number;
  readonly growthMinPerHour: number;
  readonly starvationDeclinePerHour: number;
  readonly populationFloor: number;
  readonly starvationCombatModifier: number;
  readonly epsilon: number;
  readonly start: {
    readonly resources: Readonly<Record<ResourceId, number>>;
    readonly population: number;
    readonly buildings: Readonly<Record<BuildingId, number>>;
  };
}
