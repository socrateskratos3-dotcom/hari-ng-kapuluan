import { GameSession } from '../../application/game-session';
import { createNewSaveDocument, parseSaveDocument, SAVE_SCHEMA_VERSION, type SaveDocument } from '../../application/save-document';
import type { BlobStore } from '../../application/ports';
import { GAME_RULES } from '../../content/game/rules';
import { BAGWIS_ACTIVE, BAGWIS_ATTRIBUTES } from '../../content/heroes/bagwis';
import type { TroopCounts } from '../../content/battle/types';
import { migrateV1ToV2 } from '../../infrastructure/migrations/v1-to-v2';
import { migrateV2ToV3 } from '../../infrastructure/migrations/v2-to-v3';
import { migrateV3ToV4 } from '../../infrastructure/migrations/v3-to-v4';
import { migrateV4ToV5 } from '../../infrastructure/migrations/v4-to-v5';
import { MemoryBlobStore } from '../../infrastructure/persistence/memory-blob-store';
import { SaveGenerationStore } from '../../infrastructure/persistence/save-generations';
import { WebCryptoHasher } from '../../infrastructure/persistence/sha256-hasher';

export const G = GAME_RULES;
export const T0 = 1_800_000_000_000;
export const commander = { attributes: BAGWIS_ATTRIBUTES, active: BAGWIS_ACTIVE };
export const army = (bantay = 0, talim = 0, mamamana = 0, sagwan = 0): TroopCounts => ({ bantay, talim, mamamana, sagwan });
export const fresh = (over: Partial<SaveDocument> = {}): SaveDocument => ({ ...createNewSaveDocument(T0, G, 42), ...over });
export const withTroops = (d: SaveDocument, a: TroopCounts): SaveDocument => ({
  ...d, army: { available: a, wounded: [] }, economy: { ...d.economy, troops: a.bantay + a.talim + a.mamamana + a.sagwan },
});
export const rich = (d: SaveDocument): SaveDocument => ({
  ...d, economy: { ...d.economy, resources: { palay: 1500, kahoy: 1500, bakal: 1500, ginto: 1500, dangal: 100 } },
});
export const levels = (d: SaveDocument, b: Partial<SaveDocument['economy']['buildings']>, sanayan = d.facilities.sanayan): SaveDocument => ({
  ...d, facilities: { ...d.facilities, sanayan }, economy: { ...d.economy, buildings: { ...d.economy.buildings, ...b } },
});

export function repo(store: BlobStore = new MemoryBlobStore()): SaveGenerationStore<SaveDocument> {
  return new SaveGenerationStore<SaveDocument>({
    store, hasher: new WebCryptoHasher(), currentSchemaVersion: SAVE_SCHEMA_VERSION,
    migrations: { 1: migrateV1ToV2(G), 2: migrateV2ToV3, 3: migrateV3ToV4, 4: migrateV4ToV5 }, validate: (r) => parseSaveDocument(r, G),
  });
}
export function harness(store: BlobStore = new MemoryBlobStore()) {
  const time = { wall: T0, mono: 0, pass(ms: number) { this.wall += ms; this.mono += ms; } };
  const make = (): GameSession => new GameSession({
    rules: G, commander, saves: repo(store), seeds: { nextSeed: () => 42 },
    clock: { nowUtcMs: () => time.wall, monotonicMs: () => time.mono },
  });
  return { time, store, make };
}
