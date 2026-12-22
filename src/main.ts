import './ui/styles/main.css';
import { GameSession } from './application/game-session';
import { SAVE_SCHEMA_VERSION, parseSaveDocument, type SaveDocument } from './application/save-document';
import { GAME_RULES } from './content/game/rules';
import { BAGWIS_ACTIVE, BAGWIS_ATTRIBUTES } from './content/heroes/bagwis';
import { SystemClock } from './infrastructure/clock/system-clock';
import { migrateV1ToV2 } from './infrastructure/migrations/v1-to-v2';
import { migrateV2ToV3 } from './infrastructure/migrations/v2-to-v3';
import { migrateV3ToV4 } from './infrastructure/migrations/v3-to-v4';
import { migrateV4ToV5 } from './infrastructure/migrations/v4-to-v5';
import { SaveGenerationStore } from './infrastructure/persistence/save-generations';
import { WebCryptoHasher } from './infrastructure/persistence/sha256-hasher';
import { CryptoSeedSource } from './platform/web/crypto-seed';
import { IndexedDbBlobStore } from './platform/web/indexeddb-blob-store';
import { requestPersistentStorage, watchVisibility } from './platform/web/lifecycle';
import { claimSingleTab } from './platform/web/single-tab';
import { App, showProblem } from './ui/app';

async function main(root: HTMLElement): Promise<void> {
  if (!(await claimSingleTab())) {
    showProblem(root, 'Already open', 'Hari ng Kapuluan is open in another tab. Close that tab, then try again here.');
    return;
  }
  const game = new GameSession({
    rules: GAME_RULES,
    commander: { attributes: BAGWIS_ATTRIBUTES, active: BAGWIS_ACTIVE },
    clock: new SystemClock(),
    seeds: new CryptoSeedSource(),
    saves: new SaveGenerationStore<SaveDocument>({
      store: new IndexedDbBlobStore(), hasher: new WebCryptoHasher(), currentSchemaVersion: SAVE_SCHEMA_VERSION,
      migrations: { 1: migrateV1ToV2(GAME_RULES), 2: migrateV2ToV3, 3: migrateV3ToV4, 4: migrateV4ToV5 }, validate: (raw) => parseSaveDocument(raw, GAME_RULES),
    }),
  });
  const play = (): void => {
    const app = new App(root, game);
    app.start();
    watchVisibility({ hide: () => void game.suspend(), show: () => app.resume() });
    requestPersistentStorage();
  };
  const { status } = await game.start();
  if (status === 'ready') play();
  else if (status === 'unsupported_version') {
    showProblem(root, 'This save is newer', 'Your kingdom was saved by a newer version of the game. Update the game to continue. Your save has not been changed.');
  } else {
    showProblem(root, 'Your save could not be read', 'Neither the latest save nor its backups can be opened. They are still on this device and have not been changed.',
      () => void game.newGame().then(play));
  }
}

const root = document.getElementById('app');
if (!root) throw new Error('Missing #app root element');
main(root).catch(() => showProblem(root, 'The game could not start', 'This browser did not allow the game to open its saved data. Private browsing or full storage can cause this.'));
