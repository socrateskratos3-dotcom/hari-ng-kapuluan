// The application's public surface: the UI imports only from here.
export * from './game-session';
export * from './view';
export type { Clock } from './ports';
export type { SaveDocument } from './save-document';
export type { Attributes, FormationId, TroopCounts, TroopType } from '../content/battle/types';
export type { ResourceId } from '../content/economy/types';
export type { JudgmentOption } from '../content/court/types';
export type { PetitionId } from '../content/court/petitions';
export type { ConsortId, Scene } from '../content/court/consorts';
export type { Aptitude, HeirRole, HeirStage } from '../content/court/heirs';
export type { ActiveSkillId, CommandSkillId, PassiveSkillId } from '../content/battle/types';
export type { AralSize, Called, GearItem, Granted, Landing } from '../core/index';
export type { GearRarity, GearSlot } from '../content/game/gear';
export type { DestinationId, ShipKind } from '../content/game/sea';
export type { ItemId, MissionId } from '../content/game/missions';
export type { HeroClass, HeroId, HeroRarity, PostBonus, SkillSlot } from '../content/heroes/roster';
export type { Cost, GameBuildingId } from '../content/game/types';
export type { Parting, Verdict, BattleEvent, BattleReport, BattleResult, Refusal, StageReward } from '../core/index';
