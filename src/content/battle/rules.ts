import type { BattleRules } from './types';

export const BATTLE_RULES: BattleRules = {
  woundedSharePercent: 75, // SYS §15, Decision 23.3
  minSkillLevel: 1, // SYS §11 (Lv 1–5)
  maxSkillLevel: 5,
  maxLieutenants: 2, // SYS §15 (commander + 2 lieutenants)
  maxRounds: 10, // SYS §16
  damageRollMin: 0.95, // SYS §16 step 4: rand[0.95, 1.05]
  damageRollMax: 1.05,
  counterAdvantage: 1.25, // SYS §15/§16
  counterDisadvantage: 0.8,
  counters: { bantay: 'talim', talim: 'mamamana', mamamana: 'sagwan', sagwan: 'bantay' }, // SYS §15
  commanderCoefficient: 0.0015, // SYS §16
  lieutenantWeight: 0.5,
  starvationMorale: 0.9, // SYS §16 / Decision 14 §13.1 E (same single modifier as economy)
  troopStats: { // SYS §14, Tier 1
    bantay: { atk: 8, def: 14, hp: 120 },
    talim: { atk: 14, def: 8, hp: 90 },
    mamamana: { atk: 12, def: 5, hp: 70 },
    sagwan: { atk: 11, def: 9, hp: 100 },
  },
  formations: { // SYS §15
    hanay: { atk: 0, def: 0 },
    pader: { atk: -0.1, def: 0.15 },
    sibat: { atk: 0.15, def: -0.1 },
  },
  activeRounds: [2, 6], // SYS §11
  skillLevelGrowth: 0.15, // SYS §11: Effect = Base × RarityScale × (1 + 0.15 × (Lv−1))
  lieutenantPassiveWeight: 0.5, // SYS §11
  // PROVISIONAL - NOT CANON: asked for by the user on 2026-12-22 in place of the two lieutenants of SYS §15.
  squads: {
    weight: 1, passive: 0.5, passiveOwn: 1, rounds: { mamamana: 1, bantay: 2, talim: 3, sagwan: 4 }, every: 4,
    strikes: { charge: 0.4, guard: 0.35, break: 0.12, daze: 0.1 }, strikeMax: 0.9,
  },
  activeSkills: { // SYS §11 (Gamot is not supported: its restore semantics are unspecified)
    sugod: { target: 'self', stat: 'atk', base: 0.3, durationRounds: 1 },
    daluyong: { target: 'enemy', stat: 'def', base: 0.2, durationRounds: 1 },
    hasik: { target: 'self', stat: 'def', base: 0.3, durationRounds: 2 },
    tuso: { target: 'enemy', stat: 'atk', base: 0.2, durationRounds: 1 },
  },
  passiveSkills: { // SYS §11
    tapang: { troop: 'talim', stat: 'atk', base: 0.1 },
    bihasa: { troop: 'sagwan', stat: 'hp', base: 0.1 },
    panalangin: { troop: 'all', stat: 'def', base: 0.06 },
    matibay: { troop: 'bantay', stat: 'hp', base: 0.1 },
    mapanuri: { troop: 'mamamana', stat: 'atk', base: 0.1 },
  },
  commandSkills: { // SYS §11
    pangunguna: { kind: 'atk', base: 0.05 },
    hangin: { kind: 'firstRound', base: 0.15 },
    armas: { kind: 'gear', base: 0.1 },
    estratehiya: { kind: 'formation', base: 0.5 },
  },
  stars: { twoStarMinHp: 0.6, threeStarMinHp: 0.6, threeStarMaxRounds: 6 }, // SYS §16
  enemy: { // SYS §18
    baseTroops: 150,
    troopGrowth: 1.1,
    tutorialStage1Factor: 0.5,
    strengthStep: 0.05,
    attributeBase: 12,
    attributeStep: 2.5, // EnemyCmdAttr(s) = 12 + 2.5 × (s − 1)
    bossAttributes: 1.3, // Boss: attributes ×1.3, HP ×1.25
    bossHpBonus: 0.25,
  },
  stages: [ // SYS §18 table, Chapters 1 and 2
    { stage: 1, chapter: 1, kingdomLevel: 1, enemyTroops: 75, strength: 1.0, mix: { bantay: 40, talim: 40, mamamana: 20, sagwan: 0 } },
    { stage: 2, chapter: 1, kingdomLevel: 1, enemyTroops: 165, strength: 1.05, mix: { bantay: 40, talim: 40, mamamana: 20, sagwan: 0 } },
    { stage: 3, chapter: 1, kingdomLevel: 1, enemyTroops: 182, strength: 1.1, mix: { bantay: 40, talim: 40, mamamana: 20, sagwan: 0 } },
    { stage: 4, chapter: 1, kingdomLevel: 1, enemyTroops: 200, strength: 1.15, mix: { bantay: 40, talim: 40, mamamana: 20, sagwan: 0 } },
    // The boss skill is unspecified in SYS §18. PROVISIONAL - NOT CANON: Daluyong, Tuso, Hasik and Sugod, level 1, scale 1.
    { stage: 5, chapter: 1, kingdomLevel: 1, enemyTroops: 220, strength: 1.2, mix: { bantay: 40, talim: 40, mamamana: 20, sagwan: 0 }, boss: { skill: 'daluyong', level: 1, rarityScale: 1 } },
    { stage: 6, chapter: 2, kingdomLevel: 3, enemyTroops: 242, strength: 1.25, mix: { bantay: 15, talim: 35, mamamana: 30, sagwan: 20 } },
    { stage: 7, chapter: 2, kingdomLevel: 3, enemyTroops: 266, strength: 1.3, mix: { bantay: 15, talim: 35, mamamana: 30, sagwan: 20 } },
    { stage: 8, chapter: 2, kingdomLevel: 3, enemyTroops: 292, strength: 1.35, mix: { bantay: 15, talim: 35, mamamana: 30, sagwan: 20 } },
    { stage: 9, chapter: 2, kingdomLevel: 3, enemyTroops: 322, strength: 1.4, mix: { bantay: 15, talim: 35, mamamana: 30, sagwan: 20 } },
    { stage: 10, chapter: 2, kingdomLevel: 3, enemyTroops: 354, strength: 1.45, mix: { bantay: 15, talim: 35, mamamana: 30, sagwan: 20 }, boss: { skill: 'tuso', level: 1, rarityScale: 1 } },
    { stage: 11, chapter: 3, kingdomLevel: 5, enemyTroops: 389, strength: 1.5, mix: { bantay: 25, talim: 25, mamamana: 25, sagwan: 25 } },
    { stage: 12, chapter: 3, kingdomLevel: 5, enemyTroops: 428, strength: 1.55, mix: { bantay: 25, talim: 25, mamamana: 25, sagwan: 25 } },
    { stage: 13, chapter: 3, kingdomLevel: 5, enemyTroops: 471, strength: 1.6, mix: { bantay: 25, talim: 25, mamamana: 25, sagwan: 25 } },
    { stage: 14, chapter: 3, kingdomLevel: 5, enemyTroops: 518, strength: 1.65, mix: { bantay: 25, talim: 25, mamamana: 25, sagwan: 25 } },
    { stage: 15, chapter: 3, kingdomLevel: 5, enemyTroops: 570, strength: 1.7, mix: { bantay: 25, talim: 25, mamamana: 25, sagwan: 25 }, boss: { skill: 'hasik', level: 1, rarityScale: 1 } },
    { stage: 16, chapter: 4, kingdomLevel: 7, enemyTroops: 627, strength: 1.75, mix: { bantay: 20, talim: 30, mamamana: 20, sagwan: 30 } },
    { stage: 17, chapter: 4, kingdomLevel: 7, enemyTroops: 689, strength: 1.8, mix: { bantay: 20, talim: 30, mamamana: 20, sagwan: 30 } },
    { stage: 18, chapter: 4, kingdomLevel: 7, enemyTroops: 758, strength: 1.85, mix: { bantay: 20, talim: 30, mamamana: 20, sagwan: 30 } },
    { stage: 19, chapter: 4, kingdomLevel: 7, enemyTroops: 834, strength: 1.9, mix: { bantay: 20, talim: 30, mamamana: 20, sagwan: 30 } },
    { stage: 20, chapter: 4, kingdomLevel: 7, enemyTroops: 917, strength: 1.95, mix: { bantay: 20, talim: 30, mamamana: 20, sagwan: 30 }, boss: { skill: 'sugod', level: 1, rarityScale: 1 } },
    // PROVISIONAL - NOT CANON: Chapter 5. From Stage 20 on, troops grow by 4% and strength by 0.02 for each stage, less than the formula of SYS §18: no army without the best equipment could win by that one.
    { stage: 21, chapter: 5, kingdomLevel: 9, enemyTroops: 954, strength: 1.97, mix: { bantay: 15, talim: 25, mamamana: 25, sagwan: 35 }, weather: { mamamana: 0.7 } },
    { stage: 22, chapter: 5, kingdomLevel: 9, enemyTroops: 992, strength: 1.99, mix: { bantay: 15, talim: 25, mamamana: 25, sagwan: 35 }, weather: { sagwan: 1.25, bantay: 0.8 } },
    { stage: 23, chapter: 5, kingdomLevel: 9, enemyTroops: 1032, strength: 2.01, mix: { bantay: 15, talim: 25, mamamana: 25, sagwan: 35 }, weather: { talim: 0.75 } },
    { stage: 24, chapter: 5, kingdomLevel: 9, enemyTroops: 1073, strength: 2.03, mix: { bantay: 15, talim: 25, mamamana: 25, sagwan: 35 }, weather: { mamamana: 1.25 } },
    { stage: 25, chapter: 5, kingdomLevel: 9, enemyTroops: 1116, strength: 2.05, mix: { bantay: 15, talim: 25, mamamana: 25, sagwan: 35 }, weather: { mamamana: 0.6, talim: 0.8 }, boss: { skill: 'daluyong', level: 1, rarityScale: 1 } },
    // PROVISIONAL - NOT CANON: Chapter 6 grows like Chapter 5. The last battle asks for shields and a shield wall.
    { stage: 26, chapter: 6, kingdomLevel: 10, enemyTroops: 1160, strength: 2.07, mix: { bantay: 35, talim: 35, mamamana: 15, sagwan: 15 }, weather: { mamamana: 0.7 } },
    { stage: 27, chapter: 6, kingdomLevel: 10, enemyTroops: 1207, strength: 2.09, mix: { bantay: 35, talim: 35, mamamana: 15, sagwan: 15 }, weather: { sagwan: 0.7, bantay: 1.2 } },
    { stage: 28, chapter: 6, kingdomLevel: 10, enemyTroops: 1255, strength: 2.11, mix: { bantay: 35, talim: 35, mamamana: 15, sagwan: 15 }, weather: { talim: 0.85 }, fire: { rounds: [3, 6, 9], loss: 0.05 } },
    { stage: 29, chapter: 6, kingdomLevel: 10, enemyTroops: 1305, strength: 2.13, mix: { bantay: 25, talim: 45, mamamana: 15, sagwan: 15 }, weather: { mamamana: 0.6, bantay: 1.15 }, fire: { rounds: [3, 6, 9], loss: 0.1 } },
    { stage: 30, chapter: 6, kingdomLevel: 10, enemyTroops: 1357, strength: 2.15, mix: { bantay: 20, talim: 50, mamamana: 15, sagwan: 15 }, weather: { mamamana: 0.7, bantay: 1.3 }, fire: { rounds: [2, 4, 6, 8, 10], loss: 0.18 }, boss: { skill: 'hasik', level: 1, rarityScale: 1 } },
    // PROVISIONAL - NOT CANON: Chapter 7 grows like Chapters 5 and 6. The forest people know the way in the fog, and the visitors do not. Nobody can aim an arrow far.
    { stage: 31, chapter: 7, kingdomLevel: 10, enemyTroops: 1412, strength: 2.17, mix: { bantay: 20, talim: 20, mamamana: 55, sagwan: 5 }, weather: { mamamana: 0.6, talim: 1.1 }, fog: { rounds: [1, 2], hit: 0.6 } },
    { stage: 32, chapter: 7, kingdomLevel: 10, enemyTroops: 1468, strength: 2.19, mix: { bantay: 20, talim: 20, mamamana: 55, sagwan: 5 }, weather: { mamamana: 0.55, talim: 1.1 }, fog: { rounds: [1, 2, 3], hit: 0.6 } },
    { stage: 33, chapter: 7, kingdomLevel: 10, enemyTroops: 1527, strength: 2.21, mix: { bantay: 20, talim: 20, mamamana: 55, sagwan: 5 }, weather: { mamamana: 0.45, talim: 1.15 }, fog: { rounds: [1, 2, 3], hit: 0.5 } },
    { stage: 34, chapter: 7, kingdomLevel: 10, enemyTroops: 1588, strength: 2.23, mix: { bantay: 15, talim: 20, mamamana: 60, sagwan: 5 }, weather: { mamamana: 0.4, talim: 1.2 }, fog: { rounds: [1, 2, 3, 4], hit: 0.5 } },
    { stage: 35, chapter: 7, kingdomLevel: 10, enemyTroops: 1651, strength: 2.25, mix: { bantay: 10, talim: 15, mamamana: 70, sagwan: 5 }, weather: { mamamana: 0.25, talim: 1.35 }, fog: { rounds: [1, 2, 3, 4, 5], hit: 0.4 }, boss: { skill: 'tuso', level: 1, rarityScale: 1 } },
  ],
  fogSight: { hanay: 0.2 }, // PROVISIONAL - NOT CANON: in a line, everybody holds on to the next one.
  fireShelter: { pader: 0.5 }, // PROVISIONAL - NOT CANON: a wall of shields catches half of the burning stones.
  provisional: { // PROVISIONAL — NOT CANON
    prng: 'mulberry32',
  },
};
