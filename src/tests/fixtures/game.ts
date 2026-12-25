import { NO_RANKS } from '../../core/index';
import { GameSession } from '../../application/game-session';
import { createNewSaveDocument, parseSaveDocument, SAVE_SCHEMA_VERSION, type SaveDocument } from '../../application/save-document';
import type { BlobStore } from '../../application/ports';
import { GAME_RULES } from '../../content/game/rules';
import type { TroopCounts } from '../../content/battle/types';
import { migrationsFor } from '../../infrastructure/migrations/all';
import { migrateDocument } from '../../infrastructure/migrations/migrate';
import { MemoryBlobStore } from '../../infrastructure/persistence/memory-blob-store';
import { SaveGenerationStore } from '../../infrastructure/persistence/save-generations';
import { WebCryptoHasher } from '../../infrastructure/persistence/sha256-hasher';

export const G = GAME_RULES;
export const T0 = 1_800_000_000_000;
/** UTC+8 */
export const TZ = -480;
export const army = (bantay = 0, talim = 0, mamamana = 0, sagwan = 0): TroopCounts => ({ bantay, talim, mamamana, sagwan });
export const fresh = (over: Partial<SaveDocument> = {}): SaveDocument => ({ ...createNewSaveDocument(T0, G, 42, TZ), ...over });
export const withTroops = (d: SaveDocument, a: TroopCounts): SaveDocument => ({
  ...d, army: { available: a, ranks: NO_RANKS, wounded: [] }, economy: { ...d.economy, troops: a.bantay + a.talim + a.mamamana + a.sagwan },
});
export const rich = (d: SaveDocument): SaveDocument => ({
  ...d, economy: { ...d.economy, resources: { palay: 1500, kahoy: 1500, bakal: 1500, ginto: 1500, dangal: 100 } },
});
export const levels = (d: SaveDocument, b: Partial<SaveDocument['economy']['buildings']>, sanayan = d.facilities.sanayan): SaveDocument => ({
  ...d, facilities: { ...d.facilities, sanayan }, economy: { ...d.economy, buildings: { ...d.economy.buildings, ...b } },
});

/** Best stars of every stage, given those of the first few. */
export const won = (...stars: number[]): number[] => G.battle.stages.map((_, i) => stars[i] ?? 0);

/** What a new ruler already adds to all production. */
export const NEW_RULER_BONUS = G.ruler.perLevel;
/** The same kingdom with the Ruler XP that an upgrade from before v40 gives it. */
export const seasoned = (d: SaveDocument): SaveDocument => ({ ...migrationsFor(G, TZ)[40]!(migrationsFor(G, TZ)[39]!(d)) as SaveDocument, schemaVersion: SAVE_SCHEMA_VERSION });

/** Upgrades a raw document written by an older version. */
export function upgrade(raw: object, from: number): unknown {
  const { stageStars } = raw as { stageStars?: readonly number[] };
  // Stage 5 came with v12, Stages 6-10 with v13, Stages 11-15 with v21, Stages 16-20 with v23, Stages 21-25 with v37, Stages 26-30 with v38, Stages 31-35 with v42.
  const { choices, challenge } = raw as Partial<SaveDocument>;
  const old = from < 42 && stageStars ? {
    ...raw, stageStars: stageStars.slice(0, from < 12 ? 4 : from < 13 ? 5 : from < 21 ? 10 : from < 23 ? 15 : from < 37 ? 20 : from < 38 ? 25 : 30),
    ...(choices ? { choices: { rations: choices.rations, aid: choices.aid, ...(from < 37 ? {} : { rafts: choices.rafts, shore: choices.shore }), ...(from < 38 ? {} : { forge: choices.forge, gong: choices.gong }) } } : {}),
    ...(challenge ? { challenge: { ...challenge, hard: challenge.hard.slice(0, from < 37 ? 20 : from < 38 ? 25 : 30), power: challenge.power.slice(0, from < 37 ? 4 : from < 38 ? 5 : 6), beaten: challenge.beaten.slice(0, from < 37 ? 4 : from < 38 ? 5 : 6) } } : {}),
  } : raw;
  return migrateDocument({ ...old, schemaVersion: from }, from, SAVE_SCHEMA_VERSION, migrationsFor(G, TZ));
}

export function repo(store: BlobStore = new MemoryBlobStore()): SaveGenerationStore<SaveDocument> {
  return new SaveGenerationStore<SaveDocument>({
    store, hasher: new WebCryptoHasher(), currentSchemaVersion: SAVE_SCHEMA_VERSION,
    migrations: migrationsFor(G, TZ), validate: (r) => parseSaveDocument(r, G),
  });
}
export function harness(store: BlobStore = new MemoryBlobStore()) {
  const time = { wall: T0, mono: 0, pass(ms: number) { this.wall += ms; this.mono += ms; } };
  const make = (): GameSession => new GameSession({
    rules: G, saves: repo(store), seeds: { nextSeed: () => 42 },
    clock: { nowUtcMs: () => time.wall, monotonicMs: () => time.mono, utcOffsetMin: () => TZ },
  });
  return { time, store, make };
}
