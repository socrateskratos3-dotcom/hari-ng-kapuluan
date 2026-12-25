// Data definitions only (no logic).
import type { HeroClass } from '../heroes/roster';
import type { ConsortId } from './consorts';

export type Aptitude = 'pamamahala' | 'digma' | 'kalakalan';
export type HeirStage = 'infant' | 'child' | 'youth' | 'adult';
export type HeirRole = 'regent' | 'marshal' | 'envoy';
export interface HeirRules {
  /** Kingdom Levels at which an heir arrives. */
  readonly birthKL: readonly number[];
  readonly rulerAptitude: number;
  readonly noConsortAptitude: number;
  readonly consortAptitude: Readonly<Record<ConsortId, Readonly<Record<Aptitude, number>>>>;
  readonly spread: number;
  /** Age in milliseconds at which each stage begins. */
  readonly stageAtMs: Readonly<Record<HeirStage, number>>;
  readonly tutors: Readonly<Partial<Record<HeroClass, Aptitude>>>;
  readonly lessonMs: number;
  readonly maxTaught: number;
  readonly roles: Readonly<Record<HeirRole, Aptitude>>;
  readonly roleBase: number;
  readonly rolePerPoint: number;
  readonly roleMax: number;
  readonly names: readonly string[];
}
const DAY = 24 * 3_600_000;

export const HEIR_RULES: HeirRules = { // SYS §23 unless marked
  birthKL: [4, 7, 9],
  rulerAptitude: 50, noConsortAptitude: 50,
  consortAptitude: { hiyas: { pamamahala: 55, digma: 40, kalakalan: 70 }, ligaya: { pamamahala: 70, digma: 45, kalakalan: 50 }, mayumi: { pamamahala: 45, digma: 65, kalakalan: 55 }, sinag: { pamamahala: 60, digma: 35, kalakalan: 70 }, himig: { pamamahala: 60, digma: 45, kalakalan: 60 }, sidlak: { pamamahala: 45, digma: 75, kalakalan: 45 }, marilag: { pamamahala: 55, digma: 35, kalakalan: 75 }, luningning: { pamamahala: 60, digma: 55, kalakalan: 50 } }, // PROVISIONAL - NOT CANON
  spread: 10,
  stageAtMs: { infant: 0, child: 3 * DAY, youth: 7 * DAY, adult: 14 * DAY },
  tutors: { pantas: 'pamamahala', mandirigma: 'digma', mandaragat: 'kalakalan' },
  lessonMs: DAY, maxTaught: 20,
  roles: { regent: 'pamamahala', marshal: 'digma', envoy: 'kalakalan' },
  roleBase: 50, rolePerPoint: 0.001, roleMax: 0.05,
  names: ['Likha', 'Bituin', 'Dayaw', 'Silay', 'Mayumi', 'Magiting'], // PROVISIONAL - NOT CANON
};
