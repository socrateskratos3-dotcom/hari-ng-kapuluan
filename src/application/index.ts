// The application's public surface: the UI imports only from here.
export * from './game-session';
export * from './view';
export type { Clock } from './ports';
export type { SaveDocument } from './save-document';
export type { FormationId, TroopCounts, TroopType } from '../content/battle/types';
export type { ResourceId } from '../content/economy/types';
export type { Cost, GameBuildingId } from '../content/game/types';
export type { BattleEvent, BattleReport, BattleResult, Refusal, StageReward } from '../core/index';
